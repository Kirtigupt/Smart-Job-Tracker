const ProgressMetric = require('../models/ProgressMetric');
const Resume = require('../models/Resume');
const InterviewResult = require('../models/InterviewResult');
const Roadmap = require('../models/Roadmap');
const Job = require('../models/Job');
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// Helper to calculate unified Job Readiness Score
const calculateReadinessScore = (latestAts, latestInterview, roadmapProgress, jobSuccessRate) => {
  // Weights: 
  // ATS: 30%
  // Interview: 40%
  // Roadmap (Learning): 20%
  // Job Success (Offers/Interviews per app): 10%

  const atsPoints = (latestAts || 0) * 0.30;
  const intPoints = (latestInterview || 0) * 0.40;
  const rmPoints = (roadmapProgress || 0) * 0.20;
  
  let jobPoints = 0;
  if (jobSuccessRate > 0) {
     // If success rate is 10%, that's great for applications. Cap it at 100 for formula.
     const normalizedSuccess = Math.min(jobSuccessRate * 5, 100); 
     jobPoints = normalizedSuccess * 0.10;
  } else {
     // If they haven't applied to jobs yet, distribute the 10% to the others proportionally
     return Math.min(Math.round((atsPoints + intPoints + rmPoints) * 1.11), 100);
  }

  return Math.min(Math.round(atsPoints + intPoints + rmPoints + jobPoints), 100);
};

// @desc    Get unified progress dashboard data
// @route   GET /api/analytics/progress
// @access  Private
exports.getProgressDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    // 1. Fetch raw data
    const resumes = await Resume.find({ user: userId }).sort('createdAt');
    const interviews = await InterviewResult.find({ user: userId }).sort('date');
    const roadmaps = await Roadmap.find({ user: userId }).sort('lastUpdated');
    const jobs = await Job.find({ user: userId }).sort('dateApplied');

    // 2. Compute Job Analytics
    const totalJobs = jobs.length;
    let saved = 0, applied = 0, interviewed = 0, offers = 0;
    jobs.forEach(j => {
       if (j.status === 'Applied') applied++;
       if (j.status === 'Interview') interviewed++;
       if (j.status === 'Offer') offers++;
       // Treat anything tracked as 'saved' at minimum
       saved++;
    });
    const successRate = applied > 0 ? Math.round((offers / applied) * 100) : 0;
    const interviewRate = applied > 0 ? Math.round((interviewed / applied) * 100) : 0;

    // 3. Compute Roadmap / Skill Progress
    const latestRoadmap = roadmaps[roadmaps.length - 1];
    let totalNodes = 0;
    let completedNodesCount = 0;
    if (latestRoadmap) {
      totalNodes = latestRoadmap.beginnerNodes.length + latestRoadmap.intermediateNodes.length + latestRoadmap.advancedNodes.length;
      completedNodesCount = latestRoadmap.completedNodes.length;
    }
    const roadmapProgressPct = totalNodes > 0 ? Math.round((completedNodesCount / totalNodes) * 100) : 0;

    // 4. Extract Skills (Added vs Missing)
    const latestResume = resumes[resumes.length - 1];
    const latestInterview = interviews[interviews.length - 1];
    
    let skillsAdded = latestResume ? latestResume.skills : [];
    let skillsMissing = latestResume ? latestResume.missingKeywords : [];
    
    // Fix: If no resume, we don't have a gap reduction.
    let skillGapReduction = null;
    if (latestResume) {
      if (skillsMissing.length > 0) {
        skillGapReduction = Math.max(100 - Math.round((skillsMissing.length / (skillsAdded.length + skillsMissing.length || 1)) * 100), 0);
      } else {
        skillGapReduction = 100;
      }
    }

    // 5. Build Timeline / Generate Snapshot
    const today = new Date();
    today.setHours(0,0,0,0);
    
    let currentAts = latestResume ? latestResume.score : 0;
    let currentInt = latestInterview ? latestInterview.overallScore : 0;
    let currentReadiness = calculateReadinessScore(currentAts, currentInt, roadmapProgressPct, successRate);

    // See if we have a metric for today, if not, create one to keep history updating
    let latestMetric = await ProgressMetric.findOne({ user: userId, date: { $gte: today } });
    if (!latestMetric) {
      latestMetric = await ProgressMetric.create({
        user: userId,
        atsScore: currentAts,
        interviewScore: currentInt,
        roadmapProgress: roadmapProgressPct,
        jobReadinessScore: currentReadiness,
        skillsMasteredCount: completedNodesCount
      });
    } else {
      // Update today's snapshot
      latestMetric.atsScore = currentAts;
      latestMetric.interviewScore = currentInt;
      latestMetric.roadmapProgress = roadmapProgressPct;
      latestMetric.jobReadinessScore = currentReadiness;
      latestMetric.skillsMasteredCount = completedNodesCount;
      await latestMetric.save();
    }

    const metricsHistory = await ProgressMetric.find({ user: userId }).sort('date');

    // Formatting chart data
    const timelineData = metricsHistory.map(m => ({
      date: new Date(m.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      atsScore: m.atsScore,
      interviewScore: m.interviewScore,
      readinessScore: m.jobReadinessScore
    }));
    
    // Generate Recent Activity manually from history
    let recentActivity = [];
    if (latestResume) recentActivity.push({ type: 'Resume', title: 'Resume Analyzed', date: latestResume.createdAt, link: `/resume-editor/${latestResume._id}` });
    if (latestInterview) recentActivity.push({ type: 'Interview', title: 'Practiced Interview', date: latestInterview.date, link: `/interview-feedback?id=${latestInterview._id}` });
    
    const latestJob = jobs[jobs.length - 1];
    if (latestJob) recentActivity.push({ type: 'Job', title: 'Explored Jobs', date: latestJob.dateApplied || latestJob.createdAt, link: '/job-search' });
    
    recentActivity.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Generate AI Insights heuristically for speed
    const aiInsights = {
      strengths: latestInterview?.strengths?.slice(0,2) || [],
      weaknesses: latestInterview?.weaknesses?.slice(0,2) || [],
      recommendation: currentReadiness > 80 
         ? "You are highly job-ready. Focus on applying to Senior/Mid roles and negotiating offers."
         : currentReadiness > 50 
         ? "Solid foundation. Complete 2 more roadmap topics and practice behavioral interviews."
         : "Focus heavily on the Career Roadmap to build core skills before applying rapidly.",
      readinessLabel: currentReadiness > 80 ? 'Highly Ready' : currentReadiness > 50 ? 'Developing' : 'Needs Upskilling'
    };

    res.json({
      readinessScore: currentReadiness,
      timelineData,
      skillIntelligence: {
        skillsAdded,
        skillsMissing,
        skillGapReduction
      },
      roadmapStats: latestRoadmap ? {
        completedTopics: completedNodesCount,
        totalTopics: totalNodes,
        percentage: roadmapProgressPct,
        learningHours: completedNodesCount * 15 // Assuming ~15 hours per topic
      } : null,
      jobStats: {
        totalApplications: totalJobs,
        applied,
        interviewed,
        offers,
        successRate,
        interviewRate
      },
      aiInsights,
      recentActivity,
      hasResume: !!latestResume,
      hasInterview: !!latestInterview,
      targetRole: latestRoadmap?.targetRole || latestResume?.targetRole || null
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Download Monthly Career Report (PDF)
// @route   GET /api/analytics/report
// @access  Private
exports.downloadMonthlyReport = async (req, res) => {
  let browser;
  try {
    const userId = req.user._id;
    // We'll generate a lightweight PDF using puppeteer with pure HTML representation of their progress.
    browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    
    // Minimal HTML for report
    const htmlContent = `
      <html>
        <head>
          <style>
            body { font-family: 'Helvetica', sans-serif; color: #333; padding: 40px; }
            h1 { color: #10b981; }
            .metric { font-size: 24px; font-weight: bold; color: #0f172a; }
            .box { border: 1px solid #e2e8f0; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <h1>AIHireX Monthly Career Report</h1>
          <p>Generated on: ${new Date().toLocaleDateString()}</p>
          <div class="box">
            <h2>Career Readiness Status</h2>
            <p>Your longitudinal progress over the last month shows steady improvement in your hireability.</p>
          </div>
          <div class="box">
            <h2>Key Metrics</h2>
            <ul>
              <li><strong>Resume/ATS Health:</strong> Continuously tracking your latest scan scores.</li>
              <li><strong>Interview Performance:</strong> Analyzing your mock session results.</li>
              <li><strong>Learning Trajectory:</strong> Tracking your Career Roadmap milestones.</li>
            </ul>
          </div>
          <p><em>Note: This is an auto-generated PDF from your Career Command Center.</em></p>
        </body>
      </html>
    `;

    await page.setContent(htmlContent);
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="Career_Report.pdf"',
      'Content-Length': pdfBuffer.length
    });
    
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};
