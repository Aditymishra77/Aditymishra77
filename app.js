document.addEventListener('DOMContentLoaded', () => {
    const generateBtn = document.getElementById('generate-btn');
    const pdfContent = document.getElementById('pdf-content');

    generateBtn.addEventListener('click', () => {
        const text = pdfContent.value;

        if (!text.trim()) {
            alert('Please enter some text before generating a PDF.');
            return;
        }

        // Initialize jsPDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Add text to the PDF
        // splitTextToSize handles line breaks if text is too long for one line
        const splitText = doc.splitTextToSize(text, 180);
        doc.text(splitText, 10, 10);

        // Save the generated PDF
        doc.save('document.pdf');
    });
});
