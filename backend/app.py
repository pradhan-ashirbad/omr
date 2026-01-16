from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
import os
from werkzeug.utils import secure_filename
import base64

app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 10 * 1024 * 1024  # 10MB max file size

# Create upload folder if it doesn't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def preprocess_image(image_path):
    """Preprocess the image for OMR detection"""
    # Read image
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError("Could not read image")

    # Convert to grayscale
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # Apply Gaussian blur
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)

    # Apply adaptive thresholding
    thresh = cv2.adaptiveThreshold(
        blurred, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY_INV, 11, 2
    )

    return img, gray, thresh

def find_bubbles(thresh_image):
    """Detect circular bubbles in the image"""
    # Find contours
    contours, _ = cv2.findContours(
        thresh_image, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
    )

    bubbles = []

    for contour in contours:
        # Get bounding rectangle
        x, y, w, h = cv2.boundingRect(contour)
        aspect_ratio = w / float(h)

        # Filter bubbles based on aspect ratio and size
        if 0.7 <= aspect_ratio <= 1.3 and 10 <= w <= 50 and 10 <= h <= 50:
            area = cv2.contourArea(contour)
            if area > 100:  # Minimum area threshold
                bubbles.append({
                    'x': x,
                    'y': y,
                    'w': w,
                    'h': h,
                    'area': area,
                    'contour': contour
                })

    return bubbles

def group_bubbles_by_row(bubbles, tolerance=30):
    """Group bubbles by rows (questions)"""
    if not bubbles:
        return []

    # Sort bubbles by y-coordinate
    sorted_bubbles = sorted(bubbles, key=lambda b: b['y'])

    rows = []
    current_row = [sorted_bubbles[0]]

    for bubble in sorted_bubbles[1:]:
        if abs(bubble['y'] - current_row[-1]['y']) < tolerance:
            current_row.append(bubble)
        else:
            rows.append(current_row)
            current_row = [bubble]

    rows.append(current_row)

    return rows

def detect_marked_answer(row, thresh_image):
    """Detect which bubble is marked in a row"""
    # Sort bubbles by x-coordinate (left to right)
    sorted_row = sorted(row, key=lambda b: b['x'])

    max_filled = 0
    marked_index = -1

    options = ['A', 'B', 'C', 'D', 'E']

    for idx, bubble in enumerate(sorted_row):
        # Extract bubble region
        x, y, w, h = bubble['x'], bubble['y'], bubble['w'], bubble['h']
        roi = thresh_image[y:y+h, x:x+w]

        # Calculate fill percentage
        total_pixels = roi.size
        filled_pixels = cv2.countNonZero(roi)
        fill_percentage = (filled_pixels / total_pixels) * 100

        # If fill percentage is above threshold, mark as filled
        if fill_percentage > max_filled:
            max_filled = fill_percentage
            marked_index = idx

    # Threshold for considering a bubble as marked (40%)
    if max_filled > 40 and marked_index < len(options):
        return options[marked_index]
    else:
        return '-'  # Unanswered

def detect_omr_answers(image_path):
    """Main function to detect OMR answers"""
    try:
        # Preprocess image
        original, gray, thresh = preprocess_image(image_path)

        # Find bubbles
        bubbles = find_bubbles(thresh)

        if not bubbles:
            return {
                'success': False,
                'error': 'No bubbles detected. Please ensure the image is clear and properly aligned.'
            }

        # Group bubbles by rows
        rows = group_bubbles_by_row(bubbles)

        # Detect answers
        answers = ''
        for row in rows:
            if len(row) >= 4:  # At least 4 options (A, B, C, D)
                answer = detect_marked_answer(row, thresh)
                answers += answer

        return {
            'success': True,
            'answers': answers,
            'total_questions': len(rows),
            'bubbles_detected': len(bubbles)
        }

    except Exception as e:
        return {
            'success': False,
            'error': str(e)
        }

@app.route('/api/detect', methods=['POST'])
def detect_omr():
    """API endpoint to detect OMR answers"""
    if 'image' not in request.files:
        return jsonify({'error': 'No image file provided'}), 400

    file = request.files['image']

    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if not allowed_file(file.filename):
        return jsonify({'error': 'Invalid file type. Please upload JPG or PNG'}), 400

    try:
        # Save file
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)

        # Detect answers
        result = detect_omr_answers(filepath)

        # Clean up uploaded file
        if os.path.exists(filepath):
            os.remove(filepath)

        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify(result), 400

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/grade', methods=['POST'])
def grade_omr():
    """API endpoint to grade OMR sheet"""
    data = request.get_json()

    if not data or 'answers' not in data or 'answer_key' not in data:
        return jsonify({'error': 'Missing answers or answer_key'}), 400

    student_answers = data['answers'].upper()
    answer_key = data['answer_key'].upper()

    if len(student_answers) != len(answer_key):
        return jsonify({'error': 'Length mismatch between answers and answer key'}), 400

    # Grade the answers
    correct = 0
    incorrect = 0
    unanswered = 0
    details = []

    for i, (student, correct_ans) in enumerate(zip(student_answers, answer_key)):
        question_num = i + 1

        if student == '-' or student == '':
            unanswered += 1
            details.append({
                'question': question_num,
                'student_answer': None,
                'correct_answer': correct_ans,
                'status': 'unanswered'
            })
        elif student == correct_ans:
            correct += 1
            details.append({
                'question': question_num,
                'student_answer': student,
                'correct_answer': correct_ans,
                'status': 'correct'
            })
        else:
            incorrect += 1
            details.append({
                'question': question_num,
                'student_answer': student,
                'correct_answer': correct_ans,
                'status': 'incorrect'
            })

    total = len(answer_key)
    percentage = (correct / total) * 100 if total > 0 else 0

    return jsonify({
        'total_questions': total,
        'correct': correct,
        'incorrect': incorrect,
        'unanswered': unanswered,
        'percentage': round(percentage, 2),
        'details': details
    }), 200

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'message': 'OMR Backend is running'}), 200

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
