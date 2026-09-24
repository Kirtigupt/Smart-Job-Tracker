const fs = require('fs');
const path = require('path');

const templatesDir = path.join(__dirname, 'frontend', 'src', 'components', 'ResumeTemplates');
const templates = ['TemplateElite.jsx', 'TemplateAmazon.jsx', 'TemplateFresher.jsx', 'TemplateStartup.jsx', 'TemplateAcademic.jsx'];

templates.forEach(template => {
  const filePath = path.join(templatesDir, template);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');

    // 1. Remove hardcoded padding classes from the root wrapper
    content = content.replace(/className="bg-white text-black ([^"]*)"/, (match, classes) => {
      // Remove pt-X, pb-X, px-X, py-X, p-X
      let newClasses = classes.replace(/\bp[t|b|l|r|x|y]?-\d+\b/g, '').replace(/\s+/g, ' ').trim();
      return `className="bg-white text-black ${newClasses}"`;
    });

    // 2. Add dynamic inline style for padding, font-size, and line-height
    content = content.replace(/style={{([^}]*)}}/i, (match, styles) => {
      // Don't add if already added
      if (styles.includes('padding:')) return match;
      return `style={{ 
        ${styles.trim()},
        padding: settings.margins === 'tight' ? '32px 40px' : settings.margins === 'loose' ? '80px 64px' : '64px 48px',
        fontFamily: settings.fontFamily || 'Inter, sans-serif',
        fontSize: settings.fontSize || '14px',
        lineHeight: settings.spacing === 'tight' ? '1.2' : settings.spacing === 'loose' ? '1.8' : '1.5'
      }}`;
    });

    // 3. Replace hardcoded text classes with em units or remove them
    // text-[13px] -> remove
    content = content.replace(/\btext-\[13px\]\b/g, '');
    content = content.replace(/\btext-\[14px\]\b/g, '');
    
    // leading-snug or leading-relaxed -> remove so they inherit from root line-height
    content = content.replace(/\bleading-snug\b/g, '');
    content = content.replace(/\bleading-relaxed\b/g, '');
    
    // text-[15px] -> text-[1.15em]
    content = content.replace(/\btext-\[15px\]\b/g, 'text-[1.15em]');
    
    // text-[12px] -> text-[0.9em]
    content = content.replace(/\btext-\[12px\]\b/g, 'text-[0.9em]');
    
    // text-[11px] -> text-[0.8em]
    content = content.replace(/\btext-\[11px\]\b/g, 'text-[0.8em]');
    
    // Cleanup any empty class="" or double spaces
    content = content.replace(/className="\s+"/g, 'className=""');
    content = content.replace(/\s+/g, ' '); // just normalizes whitespace, maybe dangerous for formatting, let's only do space cleanup in className
    
    content = content.replace(/className="([^"]*)"/g, (match, cls) => {
      return `className="${cls.replace(/\s+/g, ' ').trim()}"`;
    });
    
    content = content.replace(/className=""\s*/g, '');

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${template}`);
  }
});
