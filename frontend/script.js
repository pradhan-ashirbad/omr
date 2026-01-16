/**
 * Optimized OMR Sheet Generator & Grader
 * Performance improvements and better UX
 */

// Configuration
const CONFIG = {
    // API_BASE_URL can be overridden by setting window.API_BASE_URL in index.html
    // For split deployment: Set to your Railway/Render backend URL
    // For local/same-origin: Uses window.location.origin
    API_BASE_URL: window.API_BASE_URL || window.location.origin,
    MAX_FILE_SIZE: 16 * 1024 * 1024, // 16MB
    TOAST_DURATION: 3000,
    HEALTH_CHECK_INTERVAL: 30000 // 30 seconds
};

// State management
const state = {
    currentFile: null,
    detectedAnswers: [],
    isProcessing: false
};

// ============= UTILITY FUNCTIONS =============

function showLoading(message = 'Processing...') {
    const overlay = document.getElementById('loadingOverlay');
    const text = document.getElementById('loadingText');
    text.textContent = message;
    overlay.classList.remove('hidden');
    state.isProcessing = true;
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    overlay.classList.add('hidden');
    state.isProcessing = false;
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove('hidden');

    setTimeout(() => {
        toast.classList.add('hidden');
    }, CONFIG.TOAST_DURATION);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ============= SERVER HEALTH CHECK =============

async function checkServerHealth() {
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/health`, {
            method: 'GET',
            headers: { 'Accept': 'application/json' }
        });

        const statusElement = document.getElementById('serverStatus');
        if (response.ok) {
            statusElement.textContent = 'Online';
            statusElement.style.color = '#28a745';
            return true;
        } else {
            statusElement.textContent = 'Offline';
            statusElement.style.color = '#dc3545';
            return false;
        }
    } catch (error) {
        const statusElement = document.getElementById('serverStatus');
        statusElement.textContent = 'Offline';
        statusElement.style.color = '#dc3545';
        return false;
    }
}

// Periodic health check
setInterval(checkServerHealth, CONFIG.HEALTH_CHECK_INTERVAL);
checkServerHealth(); // Initial check

// ============= TAB NAVIGATION =============

function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');

            // Update button states
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // Update pane visibility
            tabPanes.forEach(pane => {
                pane.classList.remove('active');
                if (pane.id === `${targetTab}-tab`) {
                    pane.classList.add('active');
                }
            });
        });
    });
}

// ============= OMR SHEET GENERATION =============

function generateOMRSheet() {
    if (state.isProcessing) {
        showToast('Please wait for current operation to complete', 'warning');
        return;
    }

    const numQuestions = parseInt(document.getElementById('numQuestions').value);
    const optionsPerQuestion = parseInt(document.getElementById('optionsPerQuestion').value);
    const sheetTitle = document.getElementById('sheetTitle').value || 'OMR Answer Sheet';

    // Validation
    if (numQuestions < 1 || numQuestions > 200) {
        showToast('Number of questions must be between 1 and 200', 'error');
        return;
    }

    showLoading('Generating OMR sheet...');

    // Use requestAnimationFrame for smooth rendering
    requestAnimationFrame(() => {
        try {
            const preview = document.getElementById('omrPreview');
            preview.innerHTML = ''; // Clear previous content

            // Create sheet header
            const header = document.createElement('div');
            header.className = 'omr-header';
            header.innerHTML = `
                <h2>${sheetTitle}</h2>
                <div class="omr-info">
                    <p><strong>Name:</strong> _________________________</p>
                    <p><strong>Roll No:</strong> _________________________</p>
                    <p><strong>Date:</strong> _________________________</p>
                </div>
            `;
            preview.appendChild(header);

            // Create questions grid
            const grid = document.createElement('div');
            grid.className = 'omr-grid';

            const options = 'ABCDEFGHIJ'.substring(0, optionsPerQuestion);

            // Batch DOM operations
            const fragment = document.createDocumentFragment();

            for (let i = 1; i <= numQuestions; i++) {
                const questionItem = document.createElement('div');
                questionItem.className = 'question-item';

                let bubbles = '';
                for (let j = 0; j < optionsPerQuestion; j++) {
                    bubbles += `
                        <div class="bubble-container">
                            <div class="bubble"></div>
                            <span class="option-label">${options[j]}</span>
                        </div>
                    `;
                }

                questionItem.innerHTML = `
                    <span class="question-number">${i}.</span>
                    <div class="bubbles">
                        ${bubbles}
                    </div>
                `;

                fragment.appendChild(questionItem);
            }

            grid.appendChild(fragment);
            preview.appendChild(grid);

            // Show preview and download button
            preview.classList.remove('hidden');
            document.getElementById('downloadPdfBtn').classList.remove('hidden');

            hideLoading();
            showToast('OMR sheet generated successfully!', 'success');
        } catch (error) {
            console.error('Error generating sheet:', error);
            hideLoading();
            showToast('Failed to generate OMR sheet', 'error');
        }
    });
}

// ============= PDF DOWNLOAD =============

async function downloadPDF() {
    if (state.isProcessing) {
        showToast('Please wait for current operation to complete', 'warning');
        return;
    }

    const preview = document.getElementById('omrPreview');
    if (!preview || preview.classList.contains('hidden')) {
        showToast('Please generate a sheet first', 'warning');
        return;
    }

    showLoading('Generating PDF...');

    try {
        // Use html2canvas with optimized settings
        const canvas = await html2canvas(preview, {
            scale: 2,
            backgroundColor: '#ffffff',
            logging: false,
            useCORS: true
        });

        const imgData = canvas.toDataURL('image/png');

        // Create PDF using jsPDF
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();

        const imgWidth = pdfWidth - 20; // 10mm margin on each side
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        let heightLeft = imgHeight;
        let position = 10;

        // Add first page
        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight - 20;

        // Add additional pages if needed
        while (heightLeft > 0) {
            position = heightLeft - imgHeight + 10;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
            heightLeft -= pdfHeight - 20;
        }

        // Download
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
        pdf.save(`OMR_Sheet_${timestamp}.pdf`);

        hideLoading();
        showToast('PDF downloaded successfully!', 'success');
    } catch (error) {
        console.error('Error generating PDF:', error);
        hideLoading();
        showToast('Failed to generate PDF', 'error');
    }
}

// ============= FILE UPLOAD =============

function initFileUpload() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('answerSheetUpload');
    const gradeBtn = document.getElementById('gradeBtn');

    // Click to upload
    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });

    // File selection
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            handleFileUpload(file);
        }
    });

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');

        const file = e.dataTransfer.files[0];
        if (file) {
            handleFileUpload(file);
        }
    });
}

function handleFileUpload(file) {
    // Validate file type
    if (!file.type.startsWith('image/')) {
        showToast('Please upload an image file', 'error');
        return;
    }

    // Validate file size
    if (file.size > CONFIG.MAX_FILE_SIZE) {
        showToast(`File size must be less than ${CONFIG.MAX_FILE_SIZE / (1024 * 1024)}MB`, 'error');
        return;
    }

    state.currentFile = file;

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
        const preview = document.getElementById('imagePreview');
        preview.innerHTML = `
            <img src="${e.target.result}" alt="Answer sheet preview" class="uploaded-image">
            <p class="file-name">${file.name}</p>
        `;
        preview.classList.remove('hidden');
    };
    reader.readAsDataURL(file);

    // Enable grade button
    document.getElementById('gradeBtn').disabled = false;
    showToast('Image uploaded successfully!', 'success');
}

// ============= OMR DETECTION & GRADING =============

async function gradeAnswerSheet() {
    if (state.isProcessing) {
        showToast('Please wait for current operation to complete', 'warning');
        return;
    }

    if (!state.currentFile) {
        showToast('Please upload an answer sheet first', 'warning');
        return;
    }

    const answerKeyInput = document.getElementById('answerKey').value.trim();
    if (!answerKeyInput) {
        showToast('Please enter the answer key', 'warning');
        return;
    }

    showLoading('Detecting answers from image...');

    try {
        // Step 1: Detect answers from image
        const formData = new FormData();
        formData.append('image', state.currentFile);
        formData.append('numQuestions', document.getElementById('numQuestions').value);
        formData.append('optionsPerQuestion', document.getElementById('optionsPerQuestion').value);

        const detectResponse = await fetch(`${CONFIG.API_BASE_URL}/api/detect`, {
            method: 'POST',
            body: formData
        });

        if (!detectResponse.ok) {
            const error = await detectResponse.json();
            throw new Error(error.error || 'Detection failed');
        }

        const detectData = await detectResponse.json();
        state.detectedAnswers = detectData.answers;

        showLoading('Grading answers...');

        // Step 2: Grade the answers
        const answerKeyArray = answerKeyInput.split(',').map(s => s.trim().toUpperCase());
        const answerKey = {};
        answerKeyArray.forEach((answer, index) => {
            answerKey[(index + 1).toString()] = answer;
        });

        const gradeResponse = await fetch(`${CONFIG.API_BASE_URL}/api/grade`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                answers: state.detectedAnswers,
                answer_key: answerKey
            })
        });

        if (!gradeResponse.ok) {
            const error = await gradeResponse.json();
            throw new Error(error.error || 'Grading failed');
        }

        const gradeData = await gradeResponse.json();
        displayResults(gradeData.results);

        hideLoading();
        showToast('Grading completed successfully!', 'success');

    } catch (error) {
        console.error('Error grading:', error);
        hideLoading();
        showToast(error.message || 'Failed to grade answer sheet', 'error');
    }
}

function displayResults(results) {
    // Update score card
    document.getElementById('scoreValue').textContent =
        `${results.correct}/${results.correct + results.incorrect + results.unanswered}`;
    document.getElementById('percentageValue').textContent = `${results.percentage}%`;
    document.getElementById('correctValue').textContent = results.correct;
    document.getElementById('incorrectValue').textContent = results.incorrect;
    document.getElementById('unansweredValue').textContent = results.unanswered;

    // Display detailed results
    const detailedResults = document.getElementById('detailedResults');
    detailedResults.innerHTML = '<h3>Question-by-Question Analysis</h3>';

    const table = document.createElement('table');
    table.className = 'results-table';
    table.innerHTML = `
        <thead>
            <tr>
                <th>Q#</th>
                <th>Your Answer</th>
                <th>Correct Answer</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
            ${results.details.map(detail => `
                <tr class="${detail.status}">
                    <td>${detail.question}</td>
                    <td>${detail.student_answer || '-'}</td>
                    <td>${detail.correct_answer}</td>
                    <td>
                        <span class="status-badge ${detail.status}">
                            ${detail.status.charAt(0).toUpperCase() + detail.status.slice(1)}
                        </span>
                    </td>
                </tr>
            `).join('')}
        </tbody>
    `;

    detailedResults.appendChild(table);

    // Show results section
    document.getElementById('resultsSection').classList.remove('hidden');

    // Scroll to results
    document.getElementById('resultsSection').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// ============= EVENT LISTENERS =============

document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initFileUpload();

    // Generate OMR sheet
    document.getElementById('generateBtn').addEventListener('click', generateOMRSheet);

    // Download PDF
    document.getElementById('downloadPdfBtn').addEventListener('click', downloadPDF);

    // Grade answer sheet
    document.getElementById('gradeBtn').addEventListener('click', gradeAnswerSheet);

    // Prevent accidental navigation while processing
    window.addEventListener('beforeunload', (e) => {
        if (state.isProcessing) {
            e.preventDefault();
            e.returnValue = '';
        }
    });
});
