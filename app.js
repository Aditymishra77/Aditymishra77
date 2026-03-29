document.addEventListener('DOMContentLoaded', () => {
    const generateBtn = document.getElementById('generate-btn');
    const pdfContent = document.getElementById('pdf-content');
    const messageContainer = document.getElementById('message-container');

    const showMessage = (message, isError = false) => {
        messageContainer.innerHTML = `<div class="message ${isError ? 'error' : ''}">${message}</div>`;
    };

    const clearMessage = () => {
        messageContainer.innerHTML = '';
    };

    pdfContent.addEventListener('input', clearMessage);

    generateBtn.addEventListener('click', () => {
        const text = pdfContent.value;

        if (!text.trim()) {
            showMessage('Please enter some text before generating a PDF.', true);
            return;
        }

        clearMessage();

        // Initialize jsPDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Add text to the PDF
        // splitTextToSize handles line breaks if text is too long for one line
        const splitText = doc.splitTextToSize(text, 180);
        doc.text(splitText, 10, 10);

        // Save the generated PDF
        doc.save('document.pdf');

        showMessage('PDF generated successfully!');
    });
});
