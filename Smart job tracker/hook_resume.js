const fs = require('fs');

let controllerJs = fs.readFileSync('backend/controllers/resumeController.js', 'utf8');

if (!controllerJs.includes("const ProgressMetric = require('../models/ProgressMetric');")) {
  controllerJs = controllerJs.replace(
    "const Resume = require('../models/Resume');",
    "const Resume = require('../models/Resume');\nconst ProgressMetric = require('../models/ProgressMetric');"
  );
  
  // Right after "await newResume.save();" in parseResume
  controllerJs = controllerJs.replace(
    "await newResume.save();",
    "await newResume.save();\n\n    // Create/Update ProgressMetric\n    const today = new Date();\n    today.setHours(0,0,0,0);\n    let metric = await ProgressMetric.findOne({ user: req.user._id, date: { $gte: today } });\n    if (metric) {\n      metric.atsScore = newResume.score;\n      await metric.save();\n    } else {\n      await ProgressMetric.create({ user: req.user._id, atsScore: newResume.score });\n    }\n"
  );

  fs.writeFileSync('backend/controllers/resumeController.js', controllerJs, 'utf8');
  console.log('Hooked Resume into ProgressMetric');
} else {
  console.log('Already hooked');
}
