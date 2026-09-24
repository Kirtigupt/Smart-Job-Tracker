const fs = require('fs');
const path = require('path');

const templatesDir = path.join(__dirname, 'frontend', 'src', 'components', 'ResumeTemplates');
const templates = ['TemplateFresher.jsx', 'TemplateStartup.jsx', 'TemplateAcademic.jsx'];

templates.forEach(template => {
  const filePath = path.join(templatesDir, template);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');

    // If the file is all on one line, we need to convert // comments to /* */ or remove them
    // But since it's just a string, replacing // with nothing might be dangerous if it's in a URL like https://
    // So we replace // followed by a space with nothing, or just find known comments.
    
    // Quick regex to find // not preceded by : (to avoid https://)
    content = content.replace(/(?<!:)\/\/(.*?)\s*return \(/g, ' return (');
    content = content.replace(/(?<!:)\/\/([^\<]*)/g, '/* $1 */');

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Fixed comments in ${template}`);
  }
});
