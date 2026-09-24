const Job = require('../models/Job');

// @desc    Get all jobs for logged in user
// @route   GET /api/jobs
// @access  Private
exports.getJobs = async (req, res) => {
  try {
    const { status, company, sort, isBookmarked } = req.query;
    
    // Build query object
    const query = { user: req.user.id };
    if (status) query.status = status;
    if (company) query.company = { $regex: company, $options: 'i' }; // Case-insensitive search
    if (isBookmarked === 'true') query.isBookmarked = true;
    
    // Sort logic
    let sortObj = { dateApplied: -1 }; // Default sort by date desc
    if (sort === 'oldest') sortObj = { dateApplied: 1 };
    
    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const jobs = await Job.find(query).sort(sortObj).skip(skip).limit(limit);
    const total = await Job.countDocuments(query);

    res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: jobs
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Private
exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Make sure user owns job
    if (job.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.status(200).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add job
// @route   POST /api/jobs
// @access  Private
exports.addJob = async (req, res) => {
  try {
    req.body.user = req.user.id;
    const job = await Job.create(req.body);
    res.status(201).json(job);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Private
exports.updateJob = async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Make sure user owns job
    if (job.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Sync job status from JobSearch cards (Upsert or Delete)
// @route   POST /api/jobs/sync
// @access  Private
exports.syncJobStatus = async (req, res) => {
  try {
    const { jobListingId, status, company, role, location, workMode, jobLink } = req.body;
    
    if (!jobListingId) {
      return res.status(400).json({ message: 'jobListingId is required' });
    }

    if (status === 'No Status') {
      await Job.findOneAndDelete({ user: req.user.id, jobListingId });
      return res.status(200).json({ message: 'Job removed from Application Tracker', status: null });
    }

    let job = await Job.findOne({ user: req.user.id, jobListingId });

    if (job) {
      // Update existing
      job.status = status;
      await job.save();
    } else {
      // Create new
      job = await Job.create({
        user: req.user.id,
        jobListingId,
        company: company || 'Unknown Company',
        role: role || 'Unknown Role',
        status,
        location: location || '',
        workMode: workMode || '',
        jobLink: jobLink || ''
      });
    }

    res.status(200).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Make sure user owns job
    if (job.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await job.deleteOne();

    res.status(200).json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get job analytics
// @route   GET /api/jobs/analytics
// @access  Private
exports.getJobAnalytics = async (req, res) => {
  try {
    const jobs = await Job.find({ user: req.user.id });

    const totalApplications = jobs.length;
    let applied = 0;
    let interviews = 0;
    let offers = 0;
    let rejections = 0;

    // Monthly trends data structure
    const monthlyTrends = {};

    jobs.forEach(job => {
      // Status counts
      if (job.status === 'Applied') applied++;
      if (job.status === 'Interview') interviews++;
      if (job.status === 'Offer') offers++;
      if (job.status === 'Rejected') rejections++;

      // Monthly trends
      const date = new Date(job.dateApplied);
      const monthYear = `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
      
      if (!monthlyTrends[monthYear]) {
        monthlyTrends[monthYear] = { month: monthYear, total: 0, interviews: 0, offers: 0 };
      }
      monthlyTrends[monthYear].total++;
      if (job.status === 'Interview') monthlyTrends[monthYear].interviews++;
      if (job.status === 'Offer') monthlyTrends[monthYear].offers++;
    });

    const interviewRate = totalApplications === 0 ? 0 : Math.round((interviews / totalApplications) * 100);
    const successRate = totalApplications === 0 ? 0 : Math.round((offers / totalApplications) * 100);

    // Calculate appliedThisWeek (jobs applied in the last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const appliedThisWeek = jobs.filter(job => new Date(job.dateApplied) >= sevenDaysAgo).length;

    // Convert monthlyTrends object to array and sort chronologically
    const trendsArray = Object.values(monthlyTrends).sort((a, b) => {
      return new Date(a.month) - new Date(b.month);
    });

    // Generate insights
    const insights = [];
    if (totalApplications > 10 && interviewRate < 10) {
      insights.push("You're applying to many jobs but getting few interviews. Consider updating your resume and tailoring it to each role.");
    } else if (interviews > 0 && offers === 0) {
      insights.push("You are landing interviews! Focus on practicing your interview skills and follow up with companies.");
    } else if (offers > 0) {
      insights.push("Great job! You have received offers. Don't forget to negotiate and choose the best fit.");
    } else if (totalApplications < 5) {
      insights.push("Start actively applying! Consistency is key in a job search.");
    }

    const upcomingInterviews = jobs
      .filter(job => job.status === 'Interview' && job.interviewDate && new Date(job.interviewDate) >= new Date())
      .map(job => ({
        _id: job._id,
        company: job.company,
        role: job.role,
        interviewDate: job.interviewDate
      }))
      .sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate));

    res.status(200).json({
      totalApplications,
      statusCounts: { applied, interviews, offers, rejections },
      interviewRate,
      successRate,
      appliedThisWeek,
      weeklyGoal: req.user.weeklyGoal || 20,
      trends: trendsArray,
      insights,
      upcomingInterviews
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get job reminders/notifications
// @route   GET /api/jobs/reminders
// @access  Private
exports.getJobReminders = async (req, res) => {
  try {
    const jobs = await Job.find({ user: req.user.id });
    const reminders = [];
    const now = new Date();
    // Start of today for date comparison logic
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    jobs.forEach(job => {
      // 1. Check for Upcoming Interviews
      if (job.status === 'Interview' && job.interviewDate) {
        const interviewDate = new Date(job.interviewDate);
        const intDayStart = new Date(interviewDate.getFullYear(), interviewDate.getMonth(), interviewDate.getDate());
        
        const diffDays = Math.round((intDayStart - todayStart) / (1000 * 60 * 60 * 24));
        
        // Show upcoming interviews within the next 14 days, or today/yesterday
        if (diffDays >= -1 && diffDays <= 14) {
          let timeStr = "";
          if (diffDays === 1) timeStr = "Tomorrow";
          else if (diffDays === 0) timeStr = "Today";
          else if (diffDays === -1) timeStr = "Yesterday";
          else timeStr = `in ${diffDays} days`;

          const timeFormatted = interviewDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          reminders.push({
            id: job._id.toString() + '_int',
            jobId: job._id,
            type: 'interview',
            company: job.company,
            role: job.role,
            message: `Interview ${timeStr} at ${timeFormatted}`,
            date: job.interviewDate,
            priority: diffDays <= 2 && diffDays >= 0 ? 'high' : 'normal'
          });
        }
      }

      // 2. Check for Explicit followUpDate or Pending Follow-ups
      if (job.followUpDate) {
        const followDate = new Date(job.followUpDate);
        const folDayStart = new Date(followDate.getFullYear(), followDate.getMonth(), followDate.getDate());
        const diffDays = Math.round((folDayStart - todayStart) / (1000 * 60 * 60 * 24));

        // Let's show follow-ups due within 7 days or overdue
        if (diffDays <= 7 && diffDays >= -30) {
          let str = diffDays < 0 ? `Overdue by ${Math.abs(diffDays)} days` : diffDays === 0 ? 'Due Today' : `Due in ${diffDays} days`;
          reminders.push({
            id: job._id.toString() + '_fol',
            jobId: job._id,
            type: 'followup',
            company: job.company,
            role: job.role,
            message: `Follow-up Pending for ${job.company} Application (${str})`,
            date: job.followUpDate,
            priority: diffDays <= 1 ? 'high' : 'normal'
          });
        }
      } else if (job.status === 'Applied') {
        // Intelligent follow-up suggestion: Applied over 5 days ago but less than 25 days ago
        const appliedDate = new Date(job.dateApplied);
        const appDayStart = new Date(appliedDate.getFullYear(), appliedDate.getMonth(), appliedDate.getDate());
        const diffDays = Math.round((todayStart - appDayStart) / (1000 * 60 * 60 * 24));
        
        if (diffDays >= 5 && diffDays <= 25) {
          reminders.push({
            id: job._id.toString() + '_smart_fol',
            jobId: job._id,
            type: 'followup',
            company: job.company,
            role: job.role,
            message: `Follow-up Pending for ${job.company} Application (${diffDays} days since applying)`,
            date: new Date(appliedDate.getTime() + 5 * 24 * 60 * 60 * 1000),
            priority: diffDays >= 10 ? 'high' : 'normal'
          });
        }
      }
    });

    // Sort closest to current date or highest priority first
    reminders.sort((a, b) => new Date(a.date) - new Date(b.date));

    res.status(200).json(reminders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

