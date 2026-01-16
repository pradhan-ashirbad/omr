# OMR Sheet Generator & Automatic Grader

A comprehensive web-based application for generating custom OMR (Optical Mark Recognition) sheets and automatically grading them using AI-powered image recognition.

## Features

### 📝 OMR Sheet Generation
- **Customizable Templates**: Create OMR sheets with custom number of questions (10-100)
- **Flexible Options**: Support for 4 or 5 options per question (A, B, C, D, E)
- **Institution Branding**: Add your institution name to the sheet
- **Student Information Sections**: Pre-defined fields for:
  - Student Name
  - Roll Number
  - Department
  - Date
- **Clear Instructions**: Display up to 4 standard instructions including:
  - No negative marking
  - Fill bubbles completely
  - Use only black or blue pen
  - No stray marks
- **PDF Export**: Download generated sheets as high-quality PDF files
- **Answer Key Generation**: Automatically generate random answer keys for testing

### 🤖 Automatic Grading System
- **Image Upload**: Upload photos or scanned images of filled OMR sheets
- **AI-Powered Detection**: Uses OpenCV for accurate bubble detection
- **Instant Results**: Get immediate grading results
- **Performance Analysis**: Detailed breakdown including:
  - Overall percentage score
  - Number of correct answers
  - Number of incorrect answers
  - Number of unanswered questions
- **Visual Analytics**: Interactive charts and graphs
- **Question-wise Review**: See which questions were answered correctly/incorrectly

## Technology Stack

### Frontend
- **HTML5**: Structure and layout
- **CSS3**: Modern, responsive styling with gradients and animations
- **JavaScript (ES6+)**: Interactive functionality
- **jsPDF**: PDF generation
- **html2canvas**: Canvas rendering for PDF export

### Backend
- **Python 3.8+**: Server-side logic
- **Flask**: Web framework
- **OpenCV**: Image processing and OMR detection
- **NumPy**: Numerical computations
- **Flask-CORS**: Cross-origin resource sharing

## Installation

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
```

3. Activate the virtual environment:

**Windows:**
```bash
venv\Scripts\activate
```

**macOS/Linux:**
```bash
source venv/bin/activate
```

4. Install required packages:
```bash
pip install -r requirements.txt
```

5. Run the Flask server:
```bash
python app.py
```

The backend server will start on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Open `index.html` in your web browser:

**Option 1: Direct Open**
- Simply double-click `index.html`

**Option 2: Using Python HTTP Server**
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`

**Option 3: Using Node.js http-server**
```bash
npx http-server -p 8000
```
Then visit `http://localhost:8000`

## Usage Guide

### Generating OMR Sheets

1. **Open the Application**: Launch `index.html` in your browser
2. **Customize Settings**:
   - Enter your institution name
   - Set number of questions (10-100)
   - Choose options per question (4 or 5)
   - Edit instructions as needed
3. **Generate Preview**: Click "Preview OMR Sheet" to see the design
4. **Download PDF**: Click "Download as PDF" to save the sheet
5. **Generate Answer Key**: Click "Generate Answer Key" for testing purposes

### Grading OMR Sheets

1. **Switch to Grade Tab**: Click the "Grade OMR Sheet" tab
2. **Upload Image**:
   - Click the upload area or drag & drop an image
   - Supported formats: JPG, PNG (max 10MB)
3. **Process Image**: Click "Process & Grade" to detect answers
4. **Enter Answer Key**: Input the correct answers
5. **View Results**: See detailed performance analysis

### Best Practices for Scanning

For accurate detection:
- Use good lighting when photographing sheets
- Ensure the image is clear and not blurry
- Keep the sheet flat and properly aligned
- Avoid shadows on the sheet
- Use black or blue pen as instructed
- Fill bubbles completely

## API Endpoints

### Detect OMR Answers
```
POST /api/detect
Content-Type: multipart/form-data

Body: image file

Response:
{
  "success": true,
  "answers": "ABCDABCD...",
  "total_questions": 50,
  "bubbles_detected": 200
}
```

### Grade OMR Sheet
```
POST /api/grade
Content-Type: application/json

Body:
{
  "answers": "ABCDABCD...",
  "answer_key": "ABCDABCD..."
}

Response:
{
  "total_questions": 50,
  "correct": 40,
  "incorrect": 8,
  "unanswered": 2,
  "percentage": 80.0,
  "details": [...]
}
```

### Health Check
```
GET /health

Response:
{
  "status": "healthy",
  "message": "OMR Backend is running"
}
```

## Project Structure

```
omr/
├── frontend/
│   ├── index.html          # Main HTML file
│   ├── style.css           # Styling
│   └── script.js           # JavaScript logic
├── backend/
│   ├── app.py              # Flask application
│   ├── requirements.txt    # Python dependencies
│   ├── uploads/            # Temporary upload folder
│   ├── static/             # Static files (if needed)
│   └── templates/          # HTML templates (if needed)
└── README.md               # This file
```

## Features in Detail

### OMR Sheet Generation Algorithm
- Dynamic HTML generation based on user preferences
- Responsive grid layout for questions
- Professional formatting with borders and spacing
- Canvas-to-PDF conversion for high-quality output

### OMR Detection Algorithm
The detection process follows these steps:
1. **Preprocessing**: Convert image to grayscale and apply Gaussian blur
2. **Thresholding**: Adaptive thresholding to isolate bubbles
3. **Contour Detection**: Find circular contours matching bubble characteristics
4. **Grouping**: Group bubbles by rows (questions)
5. **Fill Detection**: Calculate fill percentage for each bubble
6. **Answer Extraction**: Identify marked answers based on fill threshold

### Grading System
- Compares student answers with answer key
- Calculates correct, incorrect, and unanswered questions
- Computes percentage score
- Provides question-wise analysis
- Visual representation with charts

## Troubleshooting

### Backend Not Starting
- Ensure Python 3.8+ is installed: `python --version`
- Check if port 5000 is available
- Verify all dependencies are installed: `pip list`

### Image Not Processing
- Check backend server is running
- Verify image format (JPG/PNG only)
- Ensure image size is under 10MB
- Try a clearer, well-lit photo

### Bubbles Not Detected
- Ensure bubbles are clearly marked
- Use black or blue ink only
- Make sure image is not blurry
- Try adjusting lighting when photographing

### PDF Not Downloading
- Check browser allows downloads
- Ensure popup blocker is disabled
- Try a different browser
- Check console for JavaScript errors

## Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome  | 90+     | ✅ Fully Supported |
| Firefox | 88+     | ✅ Fully Supported |
| Safari  | 14+     | ✅ Fully Supported |
| Edge    | 90+     | ✅ Fully Supported |

## Performance

- **OMR Sheet Generation**: Instant (<1 second)
- **PDF Download**: 2-3 seconds for 50 questions
- **Image Processing**: 3-5 seconds depending on image size
- **Grading**: Instant (<1 second)

## Security Considerations

- File upload size limited to 10MB
- Only image files (JPG, PNG) accepted
- Uploaded files are automatically deleted after processing
- No data is permanently stored
- All processing happens locally

## Future Enhancements

Potential features for future versions:
- Multi-page OMR sheet support
- Batch processing of multiple sheets
- Database integration for storing results
- Student management system
- Historical performance tracking
- Advanced analytics and reporting
- Mobile app version
- QR code integration for sheet identification
- Machine learning for improved detection accuracy

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Contact: support@omrgrader.com

## Acknowledgments

- OpenCV community for image processing capabilities
- Flask framework for backend simplicity
- jsPDF for PDF generation
- All contributors and testers

## Version History

### v1.0.0 (2026-01-16)
- Initial release
- Basic OMR sheet generation
- Automatic grading with OpenCV
- PDF export functionality
- Performance analysis dashboard

---

**Made with ❤️ for educators and students**
