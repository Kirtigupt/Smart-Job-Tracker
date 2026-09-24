const fs = require('fs');

let lines = fs.readFileSync('backend/controllers/resumeController.js', 'utf8').split('\n');

// We want to delete lines 46 (index 45) to 149 (index 148)
// Let's verify line 45 is '  const allTechs = Object.values(techDomains).flat();'
if (lines[45].includes('const allTechs = Object.values')) {
  lines.splice(45, 104); // delete 104 lines
  fs.writeFileSync('backend/controllers/resumeController.js', lines.join('\n'), 'utf8');
  console.log('Fixed syntax error!');
} else {
  console.log('Could not find the expected line. Found:', lines[45]);
}
