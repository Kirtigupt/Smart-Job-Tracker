const fs = require('fs');

let content = fs.readFileSync('frontend/src/pages/ResumeEditor.jsx', 'utf8');

// 1. Remove react-to-print imports and hooks
content = content.replace(/import \{ useReactToPrint \} from "react-to-print";\n/g, '');

const printHookRegex = /const handlePrint = useReactToPrint\(\{[\s\S]*?\}\);/;
content = content.replace(printHookRegex, '');

// 2. Add loading state for PDF export
const stateInsertRegex = /const \[atsJobDescription, setAtsJobDescription\] = useState\(""\);/;
const pdfState = `const [atsJobDescription, setAtsJobDescription] = useState("");
  const [isExporting, setIsExporting] = useState(false);`;
content = content.replace(stateInsertRegex, pdfState);

// 3. Create the new handleExportPDF function
const exportFunc = `
  const handleExportPDF = async () => {
    if (!printRef.current) return;
    try {
      setIsExporting(true);
      
      // Get the raw HTML of the current template
      const htmlContent = printRef.current.innerHTML;

      // Send to backend Puppeteer engine
      const response = await api.post('/export/pdf', {
        htmlContent,
        template: data.template
      }, {
        responseType: 'blob' // Important: Expect a binary blob
      });

      // Create a blob link to trigger standard browser download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = \`\${data.personalInfo?.fullName?.replace(/\\s+/g, '_') || 'AIHireX'}_Resume.pdf\`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (err) {
      console.error("PDF Export failed:", err);
      alert("Failed to export PDF. Please ensure the backend is running and Puppeteer is installed.");
    } finally {
      setIsExporting(false);
    }
  };
`;

// Insert it where handlePrint used to be
content = content.replace(/const handlePrint =[\s\S]*?;/, exportFunc);
if(!content.includes('handleExportPDF')) {
  // If useReactToPrint was already removed or didn't match, just insert it before useEffect
  content = content.replace('useEffect(() => {', exportFunc + '\n  useEffect(() => {');
}

// 4. Update the Download Button UI
const oldButtonRegex = /<Button\s*onClick=\{handlePrint\}\s*className="bg-blue-600 hover:bg-blue-700 text-white gap-2"\s*>[\s\S]*?<\/Button>/;

const newButton = `<Button 
              onClick={handleExportPDF} 
              disabled={isExporting}
              className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
            >
              {isExporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Generating ATS PDF...
                </>
              ) : (
                <>
                  <Download size={18} />
                  Download PDF
                </>
              )}
            </Button>`;

content = content.replace(oldButtonRegex, newButton);

fs.writeFileSync('frontend/src/pages/ResumeEditor.jsx', content, 'utf8');
console.log('Successfully updated frontend PDF export logic');
