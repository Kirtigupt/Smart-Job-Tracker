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
