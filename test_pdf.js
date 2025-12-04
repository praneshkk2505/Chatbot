const fs = require('fs');
const pdf = require('pdf-parse');

async function test() {
    try {
        // Create a minimal valid PDF buffer
        const pdfBuffer = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length 12 >>\nstream\nHello World\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000202 00000 n \ntrailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n264\n%%EOF');

        console.log("Parsing PDF buffer...");
        const data = await pdf(pdfBuffer);
        console.log("Parsed text:", data.text);
    } catch (error) {
        console.error("Error parsing PDF:", error);
    }
}

test();
