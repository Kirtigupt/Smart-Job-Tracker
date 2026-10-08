import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Search, MapPin, Briefcase, Filter, ChevronRight, DollarSign, Bookmark, BookmarkCheck, ExternalLink, Wand2, FileText, CheckCircle2, XCircle, Clock, Heart, MoreVertical, Building2, X } from 'lucide-react';
import { Button } from '../components/ui/Button';

const STATUS_COLORS = {
  'Saved': 'bg-gray-400',
  'Interested': 'bg-blue-400',
  'Applied': 'bg-purple-400',
  'Interview Scheduled': 'bg-yellow-400',
  'Interview Completed': 'bg-orange-400',
  'Offer Received': 'bg-emerald-400',
  'Accepted': 'bg-emerald-600',
  'Rejected': 'bg-red-500',
};

const STATUS_OPTIONS = [
  'No Status',
  'Interested', 
  'Applied', 
  'Interview Scheduled', 
  'Interview Completed', 
  'Offer Received', 
  'Accepted', 
  'Rejected'
];

const getRelativeTime = (dateString) => {
  if (!dateString) return 'Just now';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Just now';
  
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  
  if (diffInSeconds < 60) return 'Just now';
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 4) return `${diffInWeeks}w ago`;
  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) return `${diffInMonths}mo ago`;
  const diffInYears = Math.floor(diffInDays / 365);
  return `${diffInYears}y ago`;
};

const JobSearch = () => {
  // Search & Filter State
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [jobType, setJobType] = useState('');
  const [isInternalOnly, setIsInternalOnly] = useState(false);
  const [location, setLocation] = useState('');
  const [skills, setSkills] = useState('');

  // Filter Drawer State
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [tempCategory, setTempCategory] = useState('');
  const [tempWorkMode, setTempWorkMode] = useState('');
  const [tempExperienceLevel, setTempExperienceLevel] = useState('');
  const [tempJobType, setTempJobType] = useState('');
  const [tempIsInternalOnly, setTempIsInternalOnly] = useState(false);
  const [tempLocation, setTempLocation] = useState('');
  const [tempSkills, setTempSkills] = useState([]);
  const [tempSkillInput, setTempSkillInput] = useState('');
  
  // Autocomplete State
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isAutocompleteLoading, setIsAutocompleteLoading] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  
  // List State
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [isFallback, setIsFallback] = useState(false);
  
  const observerTarget = useRef(null);

  // Card UI State
  const [openMenuId, setOpenMenuId] = useState(null);

  // Selected Job State
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // AI & Action State
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [matchResult, setMatchResult] = useState(null);
  const [generatingLetter, setGeneratingLetter] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Click Outside Listener for Card Dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.status-dropdown-container')) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Intersection Observer for Infinite Scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasNextPage && !loading && !loadingMore) {
          setPage(prev => prev + 1);
        }
      },
      { threshold: 0.1 }
    );
    
    const target = observerTarget.current;
    if (target) {
      observer.observe(target);
    }
    
    return () => {
      if (target) {
        observer.unobserve(target);
      }
    };
  }, [hasNextPage, loading, loadingMore]);

  // Filter Drawer Handlers
  const openFilterDrawer = () => {
    setTempCategory(category);
    setTempWorkMode(workMode);
    setTempExperienceLevel(experienceLevel);
    setTempJobType(jobType);
    setTempIsInternalOnly(isInternalOnly);
    setTempLocation(location);
    setTempSkills(skills ? skills.split(',').map(s => s.trim()).filter(Boolean) : []);
    setTempSkillInput('');
    setIsFilterDrawerOpen(true);
  };

  const applyFilters = () => {
    setCategory(tempCategory);
    setWorkMode(tempWorkMode);
    setExperienceLevel(tempExperienceLevel);
    setJobType(tempJobType);
    setIsInternalOnly(tempIsInternalOnly);
    setLocation(tempLocation);
    setSkills(tempSkills.join(','));
    setIsFilterDrawerOpen(false);
    setPage(1);
    setJobs([]); // Clear existing jobs when filters change
  };

  const clearFilters = () => {
    setTempCategory('');
    setTempWorkMode('');
    setTempExperienceLevel('');
    setTempJobType('');
    setTempIsInternalOnly(false);
    setTempLocation('');
    setTempSkills([]);
    setTempSkillInput('');
  };

  const handleAddTempSkill = (e) => {
    if (e.key === 'Enter' && tempSkillInput.trim()) {
      e.preventDefault();
      if (!tempSkills.includes(tempSkillInput.trim())) {
        setTempSkills([...tempSkills, tempSkillInput.trim()]);
      }
      setTempSkillInput('');
    }
  };

  const removeTempSkill = (skillToRemove) => {
    setTempSkills(tempSkills.filter(s => s !== skillToRemove));
  };

  // Fetch Jobs List
  const fetchJobs = async (searchQuery = query, searchCat = category, pageNum = page, mode = workMode, exp = experienceLevel, type = jobType, internal = isInternalOnly, loc = location, skls = skills) => {
    try {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError('');
      setIsFallback(false);
      
      const res = await api.get('/job-search', {
        params: { query: searchQuery, category: searchCat, page: pageNum, limit: 20, workMode: mode, experienceLevel: exp, jobType: type, isInternal: internal, location: loc, skills: skls }
      });
      
      const fetchedJobs = res.data.jobs || [];
      const paginationInfo = res.data.pagination || {};
      
      if (pageNum === 1) {
        setJobs(fetchedJobs);
      } else {
        setJobs(prev => {
          const existingIds = new Set(prev.map(j => j._id || j.externalId));
          const newUniqueJobs = fetchedJobs.filter(j => !existingIds.has(j._id || j.externalId));
          return [...prev, ...newUniqueJobs];
        });
      }
      
      setHasNextPage(paginationInfo.hasNextPage ?? false);
      setIsFallback(res.data.isFallback || false);
      
      // Auto-select first job if none selected and on desktop
      if (pageNum === 1 && fetchedJobs.length > 0 && !selectedJobId && window.innerWidth >= 1024) {
        handleSelectJob(fetchedJobs[0]._id);
      }
    } catch (err) {
      setError(pageNum === 1 ? 'Failed to fetch jobs. Please try again.' : 'Failed to load more jobs.');
      console.error(err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Initial Fetch & Resumes Fetch
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchJobs();
    fetchResumes();
    // eslint-disable-next-line
  }, [page, category, workMode, experienceLevel, jobType, isInternalOnly, location, skills]);

  // Autocomplete Debounce Effect
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!query || query.length < 2) {
        setSuggestions([]);
        return;
      }
      try {
        setIsAutocompleteLoading(true);
        console.log('Fetching autocomplete for:', query);
        const res = await api.get('/job-search/autocomplete', { params: { q: query } });
        console.log('Autocomplete response:', res.data);
        setSuggestions(res.data.data || []);
      } catch (err) {
        console.error('Failed to fetch suggestions', err);
      } finally {
        setIsAutocompleteLoading(false);
      }
    };

    const debounceTimer = setTimeout(() => {
      fetchSuggestions();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [query]);

  // Handle Suggestion Click and escaping Regex in highlight
  const escapeRegex = (text) => text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');

  async function fetchResumes() {
    try {
      const res = await api.get('/resume/history');
      if (res.data.data && res.data.data.length > 0) {
        setResumes(res.data.data);
        setSelectedResume(res.data.data[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Fetch specific job details when clicked
  async function handleSelectJob(id) {
    setSelectedJobId(id);
    setMatchResult(null);
    setCoverLetter('');
    try {
      setLoadingDetails(true);
      const res = await api.get(`/job-search/${id}`);
      setSelectedJob(res.data.data);
      setIsSaved(res.data.isSaved);
    } catch (err) {
      console.error("Failed to load job details", err);
    } finally {
      setLoadingDetails(false);
    }
  }

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setShowSuggestions(false);
    setPage(1);
    setJobs([]);
    fetchJobs(query, category, 1, workMode, experienceLevel, jobType, isInternalOnly);
  };

  const handleSuggestionClick = (suggestionText) => {
    setQuery(suggestionText);
    setShowSuggestions(false);
    setPage(1);
    setJobs([]);
    fetchJobs(suggestionText, category, 1, workMode, experienceLevel, jobType, isInternalOnly);
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;
    
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter') {
      if (highlightedIndex >= 0 && highlightedIndex < suggestions.length) {
        e.preventDefault();
        handleSuggestionClick(suggestions[highlightedIndex].title);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  // Helper to highlight matching text
  const highlightText = (text, highlight) => {
    if (!highlight.trim()) return text;
    const regex = new RegExp(`(${escapeRegex(highlight)})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) => 
      part.toLowerCase() === highlight.toLowerCase() ? <strong key={i} className="text-blue-400">{part}</strong> : part
    );
  };

  // Card UI Actions
  const handleToggleSaveList = async (e, job) => {
    e.stopPropagation();
    try {
      const res = await api.post(`/job-search/${job._id}/save`, {});
      setJobs(jobs.map(j => j._id === job._id ? { ...j, isSaved: res.data.isSaved } : j));
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusSyncList = async (e, job, status) => {
    e.stopPropagation();
    try {
      setOpenMenuId(null);
      const res = await api.post('/jobs/sync', {
        jobListingId: job._id,
        status: status,
        company: job.companyName,
        role: job.title,
        location: job.location,
        workMode: job.workMode,
        jobLink: job.sourceUrl || `/job-search/${job._id}`
      });
      setJobs(jobs.map(j => j._id === job._id ? { ...j, trackedStatus: res.data.status } : j));
    } catch (err) {
      console.error(err);
    }
  };

  // AI & Actions for selected job
  const toggleSave = async () => {
    if (!selectedJob) return;
    try {
      const res = await api.post(`/job-search/${selectedJob._id}/save`, {});
      setIsSaved(res.data.isSaved);
    } catch (err) {
      console.error(err);
    }
  };

  const analyzeMatch = async () => {
    if (!selectedResume || !selectedJob) return alert('Please select a resume first.');
    try {
      setAnalyzing(true);
      const res = await api.post('/job-match/analyze', {
        resumeId: selectedResume,
        jobListingId: selectedJob._id
      });
      setMatchResult(res.data);
    } catch (err) {
      console.error(err);
      alert('Failed to analyze match');
    } finally {
      setAnalyzing(false);
    }
  };

  const generateCoverLetter = async () => {
    if (!selectedResume || !selectedJob) return alert('Please select a resume first.');
    try {
      setGeneratingLetter(true);
      const res = await api.post('/job-match/cover-letter', {
        resumeId: selectedResume,
        jobListingId: selectedJob._id
      });
      setCoverLetter(res.data.coverLetter);
    } catch (err) {
      console.error(err);
      alert('Failed to generate cover letter.');
    } finally {
      setGeneratingLetter(false);
    }
  };

  const applyInternal = async () => {
    if (!selectedResume || !selectedJob) return alert('Please select a resume first to apply.');
    try {
      await api.post(`/job-search/${selectedJob._id}/apply`, {
        resumeId: selectedResume,
        coverLetterText: coverLetter,
        matchScore: matchResult ? matchResult.matchPercentage : 0
      });
      alert('Application submitted successfully! Track it in your Dashboard.');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit application');
    }
  };

  const trackApplication = async () => {
    if (!selectedJob) return;
    try {
      await api.post('/jobs', {
        company: selectedJob.companyName,
        role: selectedJob.title,
        status: 'Interested',
        jobListingId: selectedJob._id,
        location: selectedJob.location,
        workMode: selectedJob.workMode,
        jobLink: selectedJob.sourceUrl || `/job-search/${selectedJob._id}`
      });
      alert('Job added to your Application Tracker!');
    } catch (err) {
      alert('Failed to track application');
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-88px)] -mt-6 -mx-6 bg-[#0a0a0a]">
      {/* Top Search Bar */}
      <div className="bg-[#171717] border-b border-[#262626] p-4 lg:px-8 shrink-0 z-10 sticky top-0">
        <div className="flex justify-between items-center mb-4 max-w-7xl mx-auto">
          <div>
            <h1 className="text-2xl font-bold text-white">Job Search</h1>
          </div>
          <Link to="/job-search/saved">
            <Button variant="outline" className="flex items-center gap-2 border-[#262626] hover:bg-[#262626] h-9">
              <Bookmark size={16} className="text-blue-400" />
              <span className="hidden sm:inline">Saved Jobs</span>
            </Button>
          </Link>
        </div>

        <form onSubmit={handleSearch} className="flex flex-wrap md:flex-nowrap gap-3 max-w-7xl mx-auto">
          <div className="flex-1 relative min-w-[200px]">
            <Search className="absolute left-3 top-2.5 text-[#525252]" size={18} />
            <input 
              type="text" 
              placeholder="Search title, skills (e.g. React), or company..." 
              value={query}
              onChange={(e) => { 
                setQuery(e.target.value); 
                setShowSuggestions(true); 
                setHighlightedIndex(-1);
              }}
              onKeyDown={handleKeyDown}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              className="w-full bg-[#0a0a0a] border border-[#262626] rounded-lg py-2 pl-9 pr-4 text-white focus:outline-none focus:border-blue-500 text-sm h-10 transition-colors"
            />
            {/* Autocomplete Dropdown */}
            {showSuggestions && (query.length >= 2) && (
              <div className="absolute top-full mt-2 w-full bg-[#1f1f1f] border border-[#404040] rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] overflow-hidden z-[100] max-h-80 flex flex-col">
                {isAutocompleteLoading ? (
                  <div className="p-4 text-center text-sm text-[#a3a3a3] animate-pulse flex items-center justify-center gap-2">
                    <span className="w-4 h-4 rounded-full border-2 border-t-transparent border-blue-500 animate-spin"></span>
                    Loading suggestions...
                  </div>
                ) : suggestions.length > 0 ? (
                  <ul className="overflow-y-auto custom-scrollbar flex-1 py-2">
                    {suggestions.map((suggestion, idx) => (
                      <li 
                        key={suggestion.id || idx}
                        onMouseDown={(e) => { e.preventDefault(); handleSuggestionClick(suggestion.title); }}
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        className={`px-4 py-3 text-sm cursor-pointer transition-colors flex flex-col gap-1 ${highlightedIndex === idx ? 'bg-[#2a2a35] text-white border-l-2 border-blue-500' : 'text-[#d4d4d4] hover:bg-[#2a2a35] hover:text-white border-l-2 border-transparent'}`}
                      >
                        <div className="font-semibold text-[15px]">{highlightText(suggestion.title, query)}</div>
                        {suggestion.companyName && (
                          <div className="text-xs text-[#a3a3a3] flex items-center gap-1.5">
                            <Briefcase size={12} className="text-[#525252]" /> {suggestion.companyName}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-4 text-center text-sm text-[#a3a3a3]">
                    No suggestions found.
                  </div>
                )}
              </div>
            )}
          </div>
          <Button type="button" onClick={openFilterDrawer} variant="outline" className="h-10 px-4 border-[#262626] bg-[#0a0a0a] text-white hover:bg-[#171717] flex items-center gap-2 shrink-0">
            <Filter size={18} className="text-[#a3a3a3]" />
            <span className="hidden sm:inline">Filters</span>
            {(category || workMode || experienceLevel || jobType || isInternalOnly || location || skills) && (
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-600 text-[10px] font-bold text-white ml-1">
                {[category, workMode, experienceLevel, jobType, isInternalOnly, location, skills].filter(Boolean).length}
              </span>
            )}
          </Button>

          <Button type="submit" variant="primary" className="bg-blue-600 hover:bg-blue-700 h-10 px-6 font-medium shrink-0">
            Search
          </Button>
        </form>
      </div>

      {/* Main Split Layout */}
      <div className="flex-1 flex overflow-hidden max-w-[1600px] w-full mx-auto">
        
        {/* Left Pane: Job List */}
        <div className={`w-full lg:w-[400px] xl:w-[450px] shrink-0 flex flex-col border-r border-[#262626] bg-[#0a0a0a] ${selectedJobId ? 'hidden lg:flex' : 'flex'}`}>
          <div className="overflow-y-auto flex-1 custom-scrollbar p-4">
            
            {isFallback && (
              <div className="bg-amber-500/10 border border-amber-500/50 text-amber-400 p-4 rounded-lg mb-4 text-sm flex flex-col gap-1">
                <div className="flex items-center gap-2 font-semibold">
                  <Briefcase size={16} className="shrink-0" />
                  <span>No exact matches found. Showing similar roles.</span>
                </div>
                <div className="opacity-80 ml-6">
                  Try clearing some filters if you don't see what you are looking for.
                </div>
              </div>
            )}
            
            {error && <div className="text-red-400 p-4 text-sm bg-red-500/10 rounded-lg mb-4">{error}</div>}

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="bg-[#171717] border border-[#262626] rounded-xl p-4 animate-pulse h-32"></div>
                ))}
              </div>
            ) : jobs.length > 0 ? (
              <div className="space-y-3">
                {jobs.map((job) => (
                  <div 
                    key={job._id} 
                    onClick={() => handleSelectJob(job._id)}
                    className={`bg-[#171717] border rounded-xl p-4 cursor-pointer transition-all ${selectedJobId === job._id ? 'border-blue-500 bg-[#1f1f2e]' : 'border-[#262626] hover:border-[#404040] hover:bg-[#1f1f1f]'}`}
                  >
                    <div className="flex gap-3">
                      <div className="w-10 h-10 bg-[#1f1f1f] rounded-lg flex items-center justify-center shrink-0 border border-[#262626]">
                        <Building2 size={20} className="text-[#a3a3a3]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <div className="min-w-0 pr-2">
                            <h3 className="text-base font-semibold text-white truncate">{job.title}</h3>
                            <div className="text-sm text-[#a3a3a3] truncate">{job.companyName}</div>
                          </div>
                          
                          {/* Controls */}
                          <div className="flex items-center gap-1 shrink-0">
                            <button 
                              onClick={(e) => handleToggleSaveList(e, job)}
                              className={`p-1.5 rounded hover:bg-[#262626] transition-colors ${job.isSaved ? 'text-blue-500' : 'text-[#a3a3a3] hover:text-white'}`}
                            >
                              <Heart size={16} fill={job.isSaved ? "currentColor" : "none"} />
                            </button>
                            
                            <div className="relative status-dropdown-container">
                              <button 
                                onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === job._id ? null : job._id); }}
                                className={`p-1.5 rounded transition-colors ${openMenuId === job._id ? 'bg-[#262626] text-white' : 'text-[#a3a3a3] hover:bg-[#262626] hover:text-white'}`}
                              >
                                <MoreVertical size={16} />
                              </button>
                              
                              {openMenuId === job._id && (
                                <div className="absolute right-0 top-full mt-1 w-48 bg-[#1f1f1f] border border-[#404040] rounded-lg shadow-[0_10px_40px_rgba(0,0,0,0.8)] z-50 py-1 flex flex-col">
                                  {STATUS_OPTIONS.map(opt => (
                                    <button 
                                      key={opt}
                                      onClick={(e) => handleStatusSyncList(e, job, opt)}
                                      className="px-3 py-2 text-sm text-left text-[#d4d4d4] hover:bg-[#2a2a35] hover:text-white flex items-center gap-2"
                                    >
                                      {opt !== 'No Status' ? (
                                        <span className={`w-2 h-2 rounded-full ${STATUS_COLORS[opt]}`}></span>
                                      ) : (
                                        <span className="w-2 h-2"></span>
                                      )}
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Status Badge */}
                        {job.trackedStatus && (
                          <div className="mt-2">
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#262626] text-[#d4d4d4] rounded text-xs border border-[#404040]">
                              <span className={`w-1.5 h-1.5 rounded-full ${STATUS_COLORS[job.trackedStatus]}`}></span>
                              {job.trackedStatus}
                            </span>
                          </div>
                        )}
                        
                        <div className="text-xs text-[#525252] mt-1 flex items-center gap-1.5 flex-wrap">
                          <span className="flex items-center gap-1"><MapPin size={10} /> {job.location}</span>
                          {job.workMode && <span className="flex items-center gap-1"> • <Briefcase size={10} /> {job.workMode}</span>}
                          {job.jobType && <span className="flex items-center gap-1 text-[#a3a3a3]"> • {job.jobType}</span>}
                          {job.salaryRange && <span className="flex items-center gap-1 text-emerald-400/80"> • <DollarSign size={10} /> {job.salaryRange}</span>}
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {job.isInternal ? (
                            <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 rounded text-[10px] font-bold border border-blue-500/20">Easy Apply</span>
                          ) : (
                            <span className="px-2 py-0.5 bg-slate-500/10 text-slate-300 rounded text-[10px] border border-slate-500/20">Via {job.sourceApi || 'External'}</span>
                          )}
                          <span className="px-2 py-0.5 bg-[#262626] text-[#a3a3a3] rounded text-[10px]">{getRelativeTime(job.postedDate)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Infinite Scroll UI */}
                {loadingMore && (
                  <div className="py-4 text-center">
                    <div className="w-5 h-5 border-2 border-[#525252] border-t-[#a3a3a3] rounded-full animate-spin mx-auto"></div>
                  </div>
                )}
                
                {!hasNextPage && jobs.length > 0 && (
                  <div className="py-6 text-center text-sm text-[#525252]">
                    You've reached the end of the results.
                  </div>
                )}
                
                {/* Intersection Observer Target */}
                <div ref={observerTarget} className="h-4 w-full"></div>
              </div>
            ) : (
              <div className="text-center py-10">
                <Briefcase size={32} className="mx-auto text-[#525252] mb-3" />
                <p className="text-[#a3a3a3] text-sm mb-4">No jobs match your exact criteria.</p>
                <Button onClick={() => {setQuery(''); setCategory(''); setWorkMode(''); setExperienceLevel(''); setJobType(''); setIsInternalOnly(false);}} variant="outline" className="border-[#262626] text-sm">Clear Filters</Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: Job Details */}
        <div className={`flex-1 flex flex-col bg-[#0a0a0a] ${!selectedJobId ? 'hidden lg:flex' : 'flex'}`}>
          {loadingDetails ? (
             <div className="flex-1 flex items-center justify-center text-[#525252]">Loading details...</div>
          ) : selectedJob ? (
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              
              {/* Mobile Back Button */}
              <div className="lg:hidden p-4 border-b border-[#262626] bg-[#171717] sticky top-0 z-20">
                <button onClick={() => setSelectedJobId(null)} className="flex items-center gap-2 text-blue-400 text-sm font-medium">
                  <ChevronRight size={16} className="rotate-180" /> Back to Jobs
                </button>
              </div>

              {/* Details Header */}
              <div className="p-6 md:p-8 bg-[#171717] border-b border-[#262626]">
                <div className="flex flex-col sm:flex-row sm:justify-between items-start gap-4">
                  <div className="flex items-start gap-5">
                    <div className="w-16 h-16 bg-[#1f1f1f] rounded-xl border border-[#262626] flex items-center justify-center p-1 shrink-0">
                      <Building2 size={32} className="text-[#a3a3a3]" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-1 leading-tight">{selectedJob.title}</h2>
                      <div className="text-lg text-blue-400 mb-3 font-medium">{selectedJob.companyName}</div>
                      <div className="flex flex-wrap gap-4 text-sm text-[#a3a3a3]">
                        <span className="flex items-center gap-1.5"><MapPin size={14} /> {selectedJob.location}</span>
                        {selectedJob.workMode && <span className="flex items-center gap-1.5"><Briefcase size={14} /> {selectedJob.workMode}</span>}
                        {selectedJob.salaryRange && <span className="flex items-center gap-1.5"><DollarSign size={14} /> {selectedJob.salaryRange}</span>}
                        <span className="flex items-center gap-1.5"><Clock size={14} /> {getRelativeTime(selectedJob.postedDate)}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto mt-4 sm:mt-0">
                    <Button onClick={toggleSave} variant="outline" className={`h-10 px-4 border-[#262626] ${isSaved ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' : 'bg-[#0a0a0a] text-white hover:bg-[#262626]'}`}>
                       {isSaved ? <BookmarkCheck size={16} className="mr-2" /> : <Bookmark size={16} className="mr-2" />}
                       {isSaved ? 'Saved' : 'Save'}
                    </Button>

                    {selectedJob.isInternal ? (
                      <Button onClick={applyInternal} variant="primary" className="h-10 px-6 bg-blue-600 hover:bg-blue-700 font-medium">
                        Easy Apply
                      </Button>
                    ) : selectedJob.sourceUrl ? (
                      <a href={selectedJob.sourceUrl} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
                        <Button onClick={trackApplication} variant="primary" className="h-10 px-6 bg-blue-600 hover:bg-blue-700 font-medium w-full">
                          Apply on {selectedJob.sourceApi || 'External'} <ExternalLink size={14} className="ml-2" />
                        </Button>
                      </a>
                    ) : (
                      <Button onClick={trackApplication} variant="primary" className="h-10 px-6 bg-blue-600 hover:bg-blue-700 font-medium w-full">
                         Track Applied
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* Details Body */}
              <div className="p-6 md:p-8 flex flex-col xl:flex-row gap-8">
                
                {/* Main Content */}
                <div className="flex-1 space-y-8 min-w-0">
                  <div>
                    <h3 className="text-lg font-bold text-white mb-4">About the Job</h3>
                    <div className="prose prose-invert max-w-none text-sm text-[#d4d4d4] leading-relaxed" dangerouslySetInnerHTML={{ __html: selectedJob.description }} />
                  </div>
                </div>

                {/* AI Tools Sidebar */}
                <div className="w-full xl:w-[320px] shrink-0 space-y-6">
                  
                  <div className="bg-[#171717] border border-[#262626] rounded-xl p-5">
                    <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                      <Wand2 size={16} className="text-purple-400" /> AI Resume Match
                    </h3>
                    
                    {resumes.length === 0 ? (
                      <p className="text-xs text-[#a3a3a3]">Upload a resume in the builder to analyze match.</p>
                    ) : (
                      <>
                        <select value={selectedResume} onChange={e => setSelectedResume(e.target.value)} className="w-full bg-[#0a0a0a] border border-[#262626] rounded text-xs text-white p-2 mb-3 outline-none focus:border-purple-500">
                          {resumes.map(r => <option key={r._id} value={r._id}>{r.fileName}</option>)}
                        </select>

                        {!matchResult ? (
                          <Button onClick={analyzeMatch} disabled={analyzing} className="w-full bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/30 text-xs h-8">
                            {analyzing ? 'Analyzing...' : 'Analyze Match'}
                          </Button>
                        ) : (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-[#0a0a0a] rounded border border-[#262626]">
                              <span className="text-xs text-[#a3a3a3]">Match Score</span>
                              <span className={`text-lg font-bold ${matchResult.matchPercentage >= 75 ? 'text-emerald-400' : matchResult.matchPercentage >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                                {matchResult.matchPercentage}%
                              </span>
                            </div>
                            
                            {matchResult.missingKeywords?.length > 0 && (
                              <div>
                                <span className="text-xs text-[#a3a3a3] flex items-center gap-1 mb-1.5">
                                  <XCircle size={12} className="text-red-400" /> Missing Skills
                                </span>
                                <div className="flex flex-wrap gap-1">
                                  {matchResult.missingKeywords.slice(0, 4).map((kw, i) => (
                                    <span key={i} className="text-[10px] px-1.5 py-0.5 bg-red-500/10 text-red-400 rounded border border-red-500/20">{kw}</span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  <div className="bg-[#171717] border border-[#262626] rounded-xl p-5">
                    <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                      <FileText size={16} className="text-emerald-400" /> AI Cover Letter
                    </h3>
                    
                    <Button onClick={generateCoverLetter} disabled={generatingLetter || resumes.length === 0} className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs h-8 mb-3">
                       {generatingLetter ? 'Generating...' : 'Generate Letter'}
                    </Button>

                    {coverLetter && (
                      <div className="mt-2 text-[11px] text-[#a3a3a3] max-h-48 overflow-y-auto custom-scrollbar p-2 bg-[#0a0a0a] rounded border border-[#262626] whitespace-pre-wrap">
                        {coverLetter}
                      </div>
                    )}
                  </div>

                  {selectedJob.tags && selectedJob.tags.length > 0 && (
                    <div className="bg-[#171717] border border-[#262626] rounded-xl p-5">
                      <h3 className="text-xs font-bold text-[#a3a3a3] mb-3 uppercase tracking-wider">Required Skills</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedJob.tags.map((tag, idx) => (
                          <span key={idx} className="text-[10px] px-2 py-1 bg-[#0a0a0a] text-[#d4d4d4] rounded border border-[#262626]">{tag}</span>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-[#525252] p-8 text-center">
              <Briefcase size={64} className="mb-4 opacity-50" />
              <h2 className="text-xl font-semibold text-[#a3a3a3] mb-2">Select a job to view details</h2>
              <p className="text-sm">Click on any job card from the list to see the full description, AI match score, and apply.</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Filter Drawer Modal Overlay */}
      {isFilterDrawerOpen && (
        <div className="fixed inset-0 z-[200] flex justify-end">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            onClick={() => setIsFilterDrawerOpen(false)}
          ></div>
          
          {/* Drawer */}
          <div className="relative w-full max-w-[400px] h-full bg-[#121212] border-l border-[#262626] shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-[#262626]">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Filter size={18} />
                Filters
              </h2>
              <button 
                onClick={() => setIsFilterDrawerOpen(false)}
                className="text-[#a3a3a3] hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            {/* Scrollable Form */}
            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-6 custom-scrollbar">
              
              <div>
                <label className="block text-sm font-medium text-[#d4d4d4] mb-2">Category</label>
                <select 
                  value={tempCategory} 
                  onChange={e => setTempCategory(e.target.value)} 
                  className="w-full bg-[#1f1f1f] border border-[#333] rounded-lg text-sm text-white px-3 py-2.5 focus:border-blue-500 outline-none"
                >
                  <option value="">All Categories</option>
                  <option value="software-dev">Software Dev</option>
                  <option value="design">Design</option>
                  <option value="data">Data Science</option>
                  <option value="qa">QA</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#d4d4d4] mb-2">Location</label>
                <input 
                  type="text" 
                  value={tempLocation}
                  onChange={e => setTempLocation(e.target.value)}
                  placeholder="e.g. New York, Remote"
                  className="w-full bg-[#1f1f1f] border border-[#333] rounded-lg text-sm text-white px-3 py-2.5 focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#d4d4d4] mb-2">Work Mode</label>
                <select 
                  value={tempWorkMode} 
                  onChange={e => setTempWorkMode(e.target.value)} 
                  className="w-full bg-[#1f1f1f] border border-[#333] rounded-lg text-sm text-white px-3 py-2.5 focus:border-blue-500 outline-none"
                >
                  <option value="">Any Work Mode</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Onsite">On-site</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#d4d4d4] mb-2">Experience Level</label>
                <select 
                  value={tempExperienceLevel} 
                  onChange={e => setTempExperienceLevel(e.target.value)} 
                  className="w-full bg-[#1f1f1f] border border-[#333] rounded-lg text-sm text-white px-3 py-2.5 focus:border-blue-500 outline-none"
                >
                  <option value="">Any Experience</option>
                  <option value="Internship">Internship</option>
                  <option value="Entry Level">Entry Level</option>
                  <option value="Mid Level">Mid Level</option>
                  <option value="Senior">Senior</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#d4d4d4] mb-2">Job Type</label>
                <select 
                  value={tempJobType} 
                  onChange={e => setTempJobType(e.target.value)} 
                  className="w-full bg-[#1f1f1f] border border-[#333] rounded-lg text-sm text-white px-3 py-2.5 focus:border-blue-500 outline-none"
                >
                  <option value="">Any Job Type</option>
                  <option value="full-time">Full-Time</option>
                  <option value="part-time">Part-Time</option>
                  <option value="contract">Contract</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#d4d4d4] mb-2">Skills / Tags (Press Enter)</label>
                <div className="bg-[#1f1f1f] border border-[#333] rounded-lg p-2 flex flex-wrap gap-2 focus-within:border-blue-500 transition-colors">
                  {tempSkills.map((skill, idx) => (
                    <span key={idx} className="bg-[#2a2a35] text-white text-xs px-2.5 py-1.5 rounded flex items-center gap-1.5">
                      {skill}
                      <X size={12} className="cursor-pointer text-[#a3a3a3] hover:text-red-400" onClick={() => removeTempSkill(skill)} />
                    </span>
                  ))}
                  <input 
                    type="text" 
                    value={tempSkillInput}
                    onChange={e => setTempSkillInput(e.target.value)}
                    onKeyDown={handleAddTempSkill}
                    placeholder="e.g. React, Python"
                    className="flex-1 min-w-[120px] bg-transparent text-sm text-white focus:outline-none py-1 px-1"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-3 text-sm font-medium text-white cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={tempIsInternalOnly} 
                    onChange={e => setTempIsInternalOnly(e.target.checked)} 
                    className="w-5 h-5 rounded border-[#404040] bg-[#1f1f1f] text-blue-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                  />
                  Only show Easy Apply jobs
                </label>
              </div>
              
            </div>
            
            {/* Footer */}
            <div className="p-5 border-t border-[#262626] bg-[#0a0a0a] flex gap-3">
              <Button onClick={clearFilters} variant="outline" className="flex-1 border-[#333] hover:bg-[#171717]">
                Clear All
              </Button>
              <Button onClick={applyFilters} variant="primary" className="flex-1 bg-blue-600 hover:bg-blue-700">
                Show Results
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobSearch;
