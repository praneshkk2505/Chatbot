const fs = require('fs');
const path = require('path');
const url = require('url');

async function test() {
    try {
        // Polyfill DOMMatrix
        if (!global.DOMMatrix) {
            global.DOMMatrix = class DOMMatrix {
                a = 1; b = 0; c = 0; d = 1; e = 0; f = 0;
                constructor() { }
                toString() { return "matrix(1, 0, 0, 1, 0, 0)"; }
            }
        }

        console.log("Importing pdfjs-dist...");
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

        // Configure worker
        const workerPath = path.join(process.cwd(), "node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = url.pathToFileURL(workerPath).href;

        // Read dummy file
        const pdfPath = path.join(process.cwd(), "test/data/valid.pdf");
        const buffer = fs.readFileSync(pdfPath);

        console.log("Loading document...");
        const loadingTask = pdfjs.getDocument({
            data: new Uint8Array(buffer),
            useSystemFonts: true,
            disableFontFace: true,
        });

        const pdfDocument = await loadingTask.promise;
        console.log(`PDF loaded. Pages: ${pdfDocument.numPages}`);

        let fullText = "";
        for (let i = 1; i <= pdfDocument.numPages; i++) {
            const page = await pdfDocument.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item) => item.str).join(" ");
            fullText += pageText + "\n";
        }

        console.log("Extracted text:", fullText);

        if (!fullText.trim()) {
            console.error("FAIL: No text extracted");
        } else {
            console.log("SUCCESS: Text extracted");
        }

    } catch (error) {
        console.error("Error:", error);
    }
}

test();
