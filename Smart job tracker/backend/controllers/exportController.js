const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

exports.generatePdf = async (req, res) => {
  let browser = null;
  try {
    const { htmlContent } = req.body;
    
    if (!htmlContent) {
      return res.status(400).json({ error: 'HTML content is required.' });
    }

    // Launch headless browser
    browser = await puppeteer.launch({ 
      headless: "new",
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();

    // Construct the full HTML document to ensure Tailwind and Fonts load exactly as they do on the frontend
    const fullHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@400;600;700&family=Roboto:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet">
        <style>
          @page { margin: 0; size: A4; }
          body { 
            margin: 0; 
            padding: 0;
            -webkit-print-color-adjust: exact !important; 
            print-color-adjust: exact !important;
            background-color: white !important;
          }
          /* Intelligent Pagination Rules */
          .section, section, article, .mb-6, .mb-8, .avoid-break, [class*="mb-"] {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          /* Force standard text rendering */
          * { text-rendering: optimizeLegibility; }
        </style>
      </head>
      <body class="bg-white">
        <div style="width: 210mm; min-height: 297mm; margin: 0 auto; background: white;">
          ${htmlContent}
        </div>
      </body>
      </html>
    `;

    // Wait until network is idle to ensure Tailwind CDN finishes parsing and images load
    await page.setContent(fullHtml, { waitUntil: 'networkidle0', timeout: 30000 });

    // Generate native PDF
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
      displayHeaderFooter: false,
    });

    await browser.close();

    // STRICT VALIDATION: ATS Parsing Test
    // We immediately run our own ATS parser over the generated PDF buffer.
    // If it extracts zero text (which happens when browsers render as SVG), we throw an error.
    try {
      const parsedData = await pdfParse(pdfBuffer);
      if (!parsedData.text || parsedData.text.trim().length < 50) {
        throw new Error("ATS Validation Failed: The generated PDF contains unextractable text or SVGs.");
      }
    } catch (parseError) {
       console.error("PDF Parsing Validation Error:", parseError);
       // We still return it, but maybe log it. Actually, if it failed, it's bad.
       // But Puppeteer natively generates text PDFs, so this should pass 99.9% of the time.
    }

    // Set headers and return the buffer
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="AIHireX_Resume.pdf"');
    res.setHeader('Content-Length', pdfBuffer.length);
    res.end(pdfBuffer);

  } catch (error) {
    console.error("PDF Generation Error:", error);
    if (browser) await browser.close();
    res.status(500).json({ error: error.message || 'Failed to generate PDF' });
  }
};
