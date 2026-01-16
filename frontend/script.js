// Global variables
let currentAnswerKey = '';
let uploadedImage = null;
let detectedAnswers = '';

// Tab switching
function openTab(tabName) {
    const tabContents = document.getElementsByClassName('tab-content');
    const tabButtons = document.getElementsByClassName('tab-button');

    for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].classList.remove('active');
    }

    for (let i = 0; i < tabButtons.length; i++) {
        tabButtons[i].classList.remove('active');
    }

    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
}

// Generate OMR Sheet
function generateOMRSheet() {
    const institutionName = document.getElementById('institutionName').value;
    const numQuestions = parseInt(document.getElementById('numQuestions').value);
    const numOptions = parseInt(document.getElementById('numOptions').value);
    const instructions = document.getElementById('instructions').value.split('\n').filter(line => line.trim());

    let optionLabels = ['A', 'B', 'C', 'D', 'E'].slice(0, numOptions);

    let html = `
        <div class="omr-header">
            <div class="institution-name">${institutionName}</div>
            <div class="omr-title">OPTICAL MARK RECOGNITION ANSWER SHEET</div>
        </div>

        <div class="student-info">
            <div class="info-field">
                <strong>Student Name:</strong>
                <input type="text" placeholder="________________________">
            </div>
            <div class="info-field">
                <strong>Roll Number:</strong>
                <input type="text" placeholder="____________">
            </div>
            <div class="info-field">
                <strong>Department:</strong>
                <input type="text" placeholder="____________">
            </div>
            <div class="info-field">
                <strong>Date:</strong>
                <input type="text" placeholder="____________">
            </div>
        </div>

        <div class="instructions">
            <h3>INSTRUCTIONS:</h3>
            <ul>
    `;

    instructions.forEach(instruction => {
        html += `<li>${instruction}</li>`;
    });

    html += `
            </ul>
        </div>

        <div class="questions-section">
            <div class="questions-grid">
    `;

    for (let i = 1; i <= numQuestions; i++) {
        html += `
            <div class="question-item">
                <span class="question-number">${i}.</span>
                <div class="options">
        `;

        optionLabels.forEach(label => {
            html += `
                <div class="option">
                    <span class="bubble"></span>
                    <span>${label}</span>
                </div>
            `;
        });

        html += `
                </div>
            </div>
        `;
    }

    html += `
            </div>
        </div>
    `;

    document.getElementById('omrSheet').innerHTML = html;
    document.getElementById('omrPreview').style.display = 'block';

    // Scroll to preview
    document.getElementById('omrPreview').scrollIntoView({ behavior: 'smooth' });
}

// Download as PDF
async function downloadPDF() {
    const omrSheet = document.getElementById('omrSheet');

    if (!omrSheet || !omrSheet.innerHTML) {
        alert('Please generate an OMR sheet first!');
        return;
    }

    try {
        const canvas = await html2canvas(omrSheet, {
            scale: 2,
            backgroundColor: '#ffffff'
        });

        const imgData = canvas.toDataURL('image/png');
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
        const imgX = (pdfWidth - imgWidth * ratio) / 2;
        const imgY = 10;

        pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
        pdf.save('OMR_Sheet.pdf');

        alert('OMR Sheet downloaded successfully!');
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('Error generating PDF. Please try again.');
    }
}

// Generate Answer Key
function generateAnswerKey() {
    const numQuestions = parseInt(document.getElementById('numQuestions').value);
    const numOptions = parseInt(document.getElementById('numOptions').value);
    const optionLabels = ['A', 'B', 'C', 'D', 'E'].slice(0, numOptions);

    let answerKey = '';
    for (let i = 0; i < numQuestions; i++) {
        answerKey += optionLabels[Math.floor(Math.random() * numOptions)];
    }

    currentAnswerKey = answerKey;

    let displayHtml = `
        <div style="max-height: 300px; overflow-y: auto;">
            <div style="display: grid; grid-template-columns: repeat(10, 1fr); gap: 10px;">
    `;

    for (let i = 0; i < answerKey.length; i++) {
        displayHtml += `<div style="text-align: center; padding: 8px; background: #f0f0f0; border-radius: 5px;"><strong>${i + 1}.</strong> ${answerKey[i]}</div>`;
    }

    displayHtml += `</div></div>`;

    document.getElementById('answerKeyDisplay').innerHTML = displayHtml;
    document.getElementById('answerKeyModal').style.display = 'block';
}

// Close Answer Key Modal
function closeAnswerKeyModal() {
    document.getElementById('answerKeyModal').style.display = 'none';
}

// Copy Answer Key
function copyAnswerKey() {
    navigator.clipboard.writeText(currentAnswerKey).then(() => {
        alert('Answer key copied to clipboard!');
    }).catch(err => {
        console.error('Failed to copy:', err);
        alert('Failed to copy answer key');
    });
}

// Download Answer Key
function downloadAnswerKey() {
    const blob = new Blob([currentAnswerKey], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'answer_key.txt';
    a.click();
    URL.revokeObjectURL(url);
}

// Handle File Upload
function handleFileUpload(event) {
    const file = event.target.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith('image/')) {
        alert('Please upload an image file (JPG, PNG)');
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds 10MB limit');
        return;
    }

    uploadedImage = file;
    const reader = new FileReader();

    reader.onload = function(e) {
        document.getElementById('imagePreview').src = e.target.result;
        document.getElementById('imagePreviewSection').style.display = 'block';
        document.getElementById('answerKeySection').style.display = 'none';
        document.getElementById('resultsSection').style.display = 'none';
    };

    reader.readAsDataURL(file);
}

// Process OMR (Send to backend for detection)
async function processOMR() {
    if (!uploadedImage) {
        alert('Please upload an OMR sheet first!');
        return;
    }

    const formData = new FormData();
    formData.append('image', uploadedImage);

    try {
        const response = await fetch('http://localhost:5000/api/detect', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error('Failed to process image');
        }

        const data = await response.json();
        detectedAnswers = data.answers;

        alert(`Detected ${detectedAnswers.length} answers. Please enter the answer key to grade.`);
        document.getElementById('answerKeySection').style.display = 'block';

    } catch (error) {
        console.error('Error processing OMR:', error);

        // Fallback: Manual entry mode
        alert('Backend server not available. Please enter detected answers manually or use the simulated mode.');

        // Simulate detection for demo purposes
        const numQuestions = parseInt(prompt('Enter number of questions:', '50'));
        const options = ['A', 'B', 'C', 'D'];
        detectedAnswers = '';
        for (let i = 0; i < numQuestions; i++) {
            detectedAnswers += options[Math.floor(Math.random() * options.length)];
        }

        document.getElementById('answerKeySection').style.display = 'block';
    }
}

// Grade OMR
function gradeOMR() {
    const answerKeyInput = document.getElementById('answerKeyInput').value.trim().toUpperCase();

    if (!answerKeyInput) {
        alert('Please enter the answer key!');
        return;
    }

    if (!detectedAnswers) {
        alert('Please process the OMR sheet first!');
        return;
    }

    if (answerKeyInput.length !== detectedAnswers.length) {
        alert(`Answer key length (${answerKeyInput.length}) must match detected answers (${detectedAnswers.length})!`);
        return;
    }

    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;

    let reviewHtml = '<h4>Question-wise Analysis</h4><div class="answer-list">';

    for (let i = 0; i < answerKeyInput.length; i++) {
        const correctAnswer = answerKeyInput[i];
        const studentAnswer = detectedAnswers[i];

        let className = '';
        let label = '';

        if (studentAnswer === '-' || studentAnswer === '') {
            unanswered++;
            className = 'answer-unanswered';
            label = `Q${i + 1}: -`;
        } else if (studentAnswer === correctAnswer) {
            correct++;
            className = 'answer-correct';
            label = `Q${i + 1}: ✓`;
        } else {
            incorrect++;
            className = 'answer-incorrect';
            label = `Q${i + 1}: ${studentAnswer} (${correctAnswer})`;
        }

        reviewHtml += `<div class="answer-item ${className}">${label}</div>`;
    }

    reviewHtml += '</div>';

    const totalQuestions = answerKeyInput.length;
    const percentage = ((correct / totalQuestions) * 100).toFixed(2);

    document.getElementById('scorePercentage').textContent = `${percentage}%`;
    document.getElementById('correctAnswers').textContent = correct;
    document.getElementById('incorrectAnswers').textContent = incorrect;
    document.getElementById('unanswered').textContent = unanswered;

    // Update chart bars
    const maxHeight = 200;
    document.getElementById('correctBar').style.height = `${(correct / totalQuestions) * maxHeight}px`;
    document.getElementById('incorrectBar').style.height = `${(incorrect / totalQuestions) * maxHeight}px`;
    document.getElementById('unansweredBar').style.height = `${(unanswered / totalQuestions) * maxHeight}px`;

    document.getElementById('answerReview').innerHTML = reviewHtml;
    document.getElementById('resultsSection').style.display = 'block';

    // Scroll to results
    document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('answerKeyModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}

// Initialize drag and drop
const uploadArea = document.getElementById('uploadArea');

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.background = '#f0f4ff';
});

uploadArea.addEventListener('dragleave', (e) => {
    e.preventDefault();
    uploadArea.style.background = '';
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.background = '';

    const file = e.dataTransfer.files[0];
    if (file) {
        const input = document.getElementById('omrImage');
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        input.files = dataTransfer.files;

        handleFileUpload({ target: input });
    }
});
