/**
 * Utility to normalize incoming external API jobs into the strict JobListing schema format.
 */

// Basic Salary Parser to extract min, max, and currency from strings like "$90k - $105k"
function parseSalaryString(salaryStr) {
  if (!salaryStr || typeof salaryStr !== 'string' || salaryStr.trim() === '') {
    return { salaryMin: null, salaryMax: null, currency: null };
  }
  
  let currency = 'USD';
  if (salaryStr.includes('€') || salaryStr.toLowerCase().includes('eur')) currency = 'EUR';
  if (salaryStr.includes('£') || salaryStr.toLowerCase().includes('gbp')) currency = 'GBP';
  if (salaryStr.includes('₹') || salaryStr.toLowerCase().includes('inr')) currency = 'INR';

  // Extract numbers (including those with 'k')
  const numbers = salaryStr.toLowerCase().match(/[\d,.]+(k)?/g);
  let salaryMin = null;
  let salaryMax = null;

  if (numbers && numbers.length > 0) {
    const parseNumber = (str) => {
      let val = parseFloat(str.replace(/,/g, ''));
      if (str.includes('k')) val *= 1000;
      return isNaN(val) ? null : val;
    };
    
    if (numbers.length === 1) {
      salaryMin = parseNumber(numbers[0]);
      salaryMax = parseNumber(numbers[0]);
    } else {
      salaryMin = parseNumber(numbers[0]);
      salaryMax = parseNumber(numbers[1]);
      if (salaryMin > salaryMax) {
        // Swap if min is accidentally larger
        let temp = salaryMin;
        salaryMin = salaryMax;
        salaryMax = temp;
      }
    }
  }

  return { salaryMin, salaryMax, currency };
}

function parseJobType(typeStr) {
  if (!typeStr) return '';
  const normalized = typeStr.toLowerCase().replace(/_|-/g, ' ');
  if (normalized.includes('full time')) return 'Full Time';
  if (normalized.includes('part time')) return 'Part Time';
  if (normalized.includes('contract')) return 'Contract';
  if (normalized.includes('freelance')) return 'Freelance';
  if (normalized.includes('internship') || normalized.includes('intern')) return 'Internship';
  return '';
}

exports.normalizeRemotiveJob = (job) => {
  const { salaryMin, salaryMax, currency } = parseSalaryString(job.salary);
  
  return {
    externalId: `remotive_${job.id}`,
    title: job.title || 'Untitled',
    companyName: job.company_name || 'Unknown Company',
    companyLogo: job.company_logo || job.company_logo_url || '',
    location: job.candidate_required_location || 'Remote',
    workMode: 'Remote', // Remotive is exclusively remote
    salaryRange: job.salary || '',
    salaryMin,
    salaryMax,
    currency,
    description: job.description || '',
    requirements: [],
    sourceUrl: job.url || '',
    postedDate: job.publication_date ? new Date(job.publication_date) : new Date(),
    sourceApi: 'Remotive',
    tags: job.tags || [],
    isInternal: false,
    experienceLevel: '', // Remotive doesn't explicitly provide this consistently
    jobCategory: job.category || '',
    jobType: parseJobType(job.job_type),
    status: 'ACTIVE',
    lastSeenAt: new Date()
  };
};

exports.normalizeArbeitnowJob = (job) => {
  // Arbeitnow doesn't provide salary in the free endpoint
  
  let jobType = '';
  if (job.job_types && Array.isArray(job.job_types) && job.job_types.length > 0) {
    jobType = parseJobType(job.job_types[0]);
  }

  return {
    externalId: `arbeitnow_${job.slug}`,
    title: job.title || 'Untitled',
    companyName: job.company_name || 'Unknown Company',
    companyLogo: '', // Not provided by this endpoint
    location: job.location || 'Remote',
    workMode: job.remote ? 'Remote' : '',
    salaryRange: '',
    salaryMin: null,
    salaryMax: null,
    currency: null,
    description: job.description || '',
    requirements: [],
    sourceUrl: job.url || '',
    postedDate: job.created_at ? new Date(job.created_at * 1000) : new Date(),
    sourceApi: 'Arbeitnow',
    tags: job.tags || [],
    isInternal: false,
    experienceLevel: '',
    jobCategory: '',
    jobType: jobType,
    status: 'ACTIVE',
    lastSeenAt: new Date()
  };
};

exports.normalizeJobvettaJob = (job) => {
  const { salaryMin, salaryMax, currency } = parseSalaryString(job.salary || job.salary_range || '');
  
  // Clean location (don't blindly append India, just use what they give)
  let location = job.location || 'India';
  // Normalize obvious abbreviations safely if needed, but prefer preserving
  if (location.toUpperCase() === 'IN' || location.toUpperCase() === 'IND') {
    location = 'India';
  }

  let workMode = '';
  if (job.work_model) {
    const wm = job.work_model.toLowerCase();
    if (wm.includes('remote')) workMode = 'Remote';
    else if (wm.includes('hybrid')) workMode = 'Hybrid';
    else if (wm.includes('onsite') || wm.includes('on-site')) workMode = 'Onsite';
  }

  let experienceLevel = '';
  if (job.experience_level) {
    const exp = job.experience_level.toLowerCase();
    if (exp.includes('intern')) experienceLevel = 'Internship';
    else if (exp.includes('entry') || exp.includes('junior')) experienceLevel = 'Entry Level';
    else if (exp.includes('mid')) experienceLevel = 'Mid Level';
    else if (exp.includes('senior') || exp.includes('lead')) experienceLevel = 'Senior';
  }

  return {
    externalId: `jobvetta_${job.job_id || job.id}`,
    title: job.title || 'Untitled',
    companyName: job.company || job.company_name || 'Unknown Company',
    companyLogo: job.company_logo || '',
    location: location,
    workMode: workMode,
    salaryRange: job.salary || job.salary_range || '',
    salaryMin,
    salaryMax,
    currency,
    description: job.description || '',
    requirements: Array.isArray(job.requirements) ? job.requirements : [],
    sourceUrl: job.url || job.apply_url || '',
    postedDate: job.created_at || job.posted_at ? new Date(job.created_at || job.posted_at) : new Date(),
    sourceApi: 'Jobvetta',
    tags: Array.isArray(job.skills_required) ? job.skills_required : (job.tags || []),
    isInternal: false,
    experienceLevel: experienceLevel,
    jobCategory: job.category || '',
    jobType: parseJobType(job.employment_type || job.job_type),
    status: 'ACTIVE',
    lastSeenAt: new Date()
  };
};

exports.normalizeAdzunaJob = (job) => {
  // Adzuna provides salary_min and salary_max
  const salaryMin = job.salary_min || null;
  const salaryMax = job.salary_max || null;
  
  // Format salary range string if min/max exist
  let salaryRange = '';
  if (salaryMin && salaryMax) {
    salaryRange = `₹${salaryMin} - ₹${salaryMax}`;
  } else if (salaryMin) {
    salaryRange = `₹${salaryMin}+`;
  }

  // Location handling (Adzuna provides an area array)
  let location = 'India';
  if (job.location && Array.isArray(job.location.area)) {
    // Reverse the array to get specific to broad (e.g., Bangalore, Karnataka, India)
    const areas = [...job.location.area].reverse().filter(a => a !== 'India');
    if (areas.length > 0) {
      location = areas.join(', ');
    }
  }

  // Determine experience level and work mode heuristically from title and description
  let experienceLevel = '';
  let workMode = '';
  const searchStr = `${job.title} ${job.description}`.toLowerCase();
  
  if (searchStr.includes('intern') || searchStr.includes('internship')) experienceLevel = 'Internship';
  else if (searchStr.includes('fresher') || searchStr.includes('entry level') || searchStr.includes('junior')) experienceLevel = 'Entry Level';
  else if (searchStr.includes('senior') || searchStr.includes('lead') || searchStr.includes('principal')) experienceLevel = 'Senior';
  else experienceLevel = 'Mid Level'; // Default to mid if not specified

  if (searchStr.includes('remote') || searchStr.includes('work from home') || searchStr.includes('wfh')) workMode = 'Remote';
  else if (searchStr.includes('hybrid')) workMode = 'Hybrid';
  else workMode = 'Onsite';

  let jobType = 'Full Time';
  if (searchStr.includes('part time')) jobType = 'Part Time';
  if (searchStr.includes('contract')) jobType = 'Contract';

  return {
    externalId: `adzuna_${job.id}`,
    title: job.title || 'Untitled',
    companyName: (job.company && job.company.display_name) ? job.company.display_name : 'Unknown Company',
    companyLogo: '', // Adzuna API typically does not provide logos in free tier
    location: location,
    workMode: workMode,
    salaryRange: salaryRange,
    salaryMin: salaryMin,
    salaryMax: salaryMax,
    currency: 'INR',
    description: job.description || '',
    requirements: [], // Adzuna provides a flat description, no specific requirements array
    sourceUrl: job.redirect_url || '',
    postedDate: job.created ? new Date(job.created) : new Date(),
    sourceApi: 'Adzuna',
    tags: [job.category?.label].filter(Boolean),
    isInternal: false,
    experienceLevel: experienceLevel,
    jobCategory: job.category?.label || '',
    jobType: jobType,
    status: 'ACTIVE',
    lastSeenAt: new Date()
  };
};

exports.normalizeIndianApiJob = (job) => {
  let location = job.location || 'India';

  let workMode = '';
  const searchStr = `${job.location || ''} ${job.job_type || ''} ${job.job_title || ''} ${job.title || ''}`.toLowerCase();
  if (searchStr.includes('remote') || searchStr.includes('wfh') || searchStr.includes('work from home')) {
    workMode = 'Remote';
  } else if (searchStr.includes('hybrid')) {
    workMode = 'Hybrid';
  } else {
    workMode = 'Onsite';
  }

  // Build clean, comprehensive description
  let descriptionParts = [];
  if (job.about_company) {
    descriptionParts.push(`About Company:\n${job.about_company}`);
  }
  if (job.job_description) {
    descriptionParts.push(`Job Description:\n${job.job_description}`);
  }
  if (job.role_and_responsibility) {
    descriptionParts.push(`Roles & Responsibilities:\n${job.role_and_responsibility}`);
  }
  const description = descriptionParts.length > 0 ? descriptionParts.join('\n\n') : (job.description || 'No description provided');

  // Extract structured requirements
  let requirements = [];
  if (job.education_and_skills) {
    if (typeof job.education_and_skills === 'string') {
      requirements = job.education_and_skills
        .split(/[,;\n•·]/)
        .map(s => s.trim())
        .filter(s => s.length > 1);
      if (requirements.length === 0) {
        requirements = [job.education_and_skills.trim()];
      }
    } else if (Array.isArray(job.education_and_skills)) {
      requirements = job.education_and_skills.map(s => String(s).trim()).filter(Boolean);
    }
  }

  // Map experience string into standardized enum: ['Internship', 'Entry Level', 'Mid Level', 'Senior', '']
  let experienceLevel = '';
  const expStr = `${job.experience || ''} ${job.job_title || ''} ${job.title || ''}`.toLowerCase();
  if (expStr.includes('intern')) {
    experienceLevel = 'Internship';
  } else if (expStr.includes('fresher') || expStr.includes('entry') || expStr.includes('0-1') || expStr.includes('0 - 1') || expStr.includes('0-2') || expStr.includes('graduate')) {
    experienceLevel = 'Entry Level';
  } else if (expStr.includes('senior') || expStr.includes('lead') || expStr.includes('principal') || expStr.includes('architect') || expStr.includes('5+') || expStr.includes('6+') || expStr.includes('7+') || expStr.includes('8+')) {
    experienceLevel = 'Senior';
  } else if (expStr.includes('mid') || expStr.includes('2-') || expStr.includes('3-') || expStr.includes('4-') || expStr.includes('2 to') || expStr.includes('3 to')) {
    experienceLevel = 'Mid Level';
  }

  let postedDate = new Date();
  if (job.posted_date) {
    const parsed = new Date(job.posted_date);
    if (!isNaN(parsed.getTime())) {
      postedDate = parsed;
    }
  }

  return {
    externalId: `indianapi_${job.id}`,
    title: job.job_title || job.title || 'Untitled',
    companyName: job.company || 'Unknown Company',
    companyLogo: '',
    location: location,
    workMode: workMode,
    salaryRange: '',
    salaryMin: null,
    salaryMax: null,
    currency: 'INR',
    description: description,
    requirements: requirements,
    sourceUrl: job.apply_link || '',
    postedDate: postedDate,
    sourceApi: 'IndianAPI',
    tags: Array.isArray(requirements) ? requirements.slice(0, 6) : [],
    isInternal: false,
    experienceLevel: experienceLevel,
    jobCategory: '',
    jobType: parseJobType(job.job_type),
    status: 'ACTIVE',
    lastSeenAt: new Date()
  };
};
