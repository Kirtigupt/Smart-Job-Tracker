const fs = require('fs');

let controllerJs = fs.readFileSync('backend/controllers/interviewController.js', 'utf8');

if (!controllerJs.includes("const ProgressMetric = require('../models/ProgressMetric');")) {
  controllerJs = controllerJs.replace(
    "const InterviewResult = require('../models/InterviewResult');",
    "const InterviewResult = require('../models/InterviewResult');\nconst ProgressMetric = require('../models/ProgressMetric');"
  );
  
  // Right after "await interviewResult.save();" in submitInterview
  controllerJs = controllerJs.replace(
    "await interviewResult.save();",
    "await interviewResult.save();\n\n    // Create/Update ProgressMetric\n    const today = new Date();\n    today.setHours(0,0,0,0);\n    let metric = await ProgressMetric.findOne({ user: req.user._id, date: { $gte: today } });\n    if (metric) {\n      metric.interviewScore = overallScore;\n      await metric.save();\n    } else {\n      await ProgressMetric.create({ user: req.user._id, interviewScore: overallScore });\n    }\n"
  );

  fs.writeFileSync('backend/controllers/interviewController.js', controllerJs, 'utf8');
  console.log('Hooked Interview into ProgressMetric');
} else {
  console.log('Already hooked');
}
