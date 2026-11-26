import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { 
  Search, MapPin, Briefcase, Filter, ChevronRight, DollarSign, 
  Bookmark, BookmarkCheck, ExternalLink, Wand2, FileText, CheckCircle2, 
  XCircle, Clock, Heart, MoreVertical, Building2, X, Sparkles, 
  RotateCcw, SlidersHorizontal, CheckSquare, Square, EyeOff, ThumbsDown,
  Copy, Check
} from 'lucide-react';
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

const QUICK_LOCATIONS = [
  { label: 'All (Mixed)', val: '' },
  { label: 'India', val: 'India' },
  { label: 'Bengaluru', val: 'Bangalore' },
  { label: 'Delhi NCR', val: 'Delhi' },
  { label: 'Mumbai', val: 'Mumbai' },
  { label: 'Pune', val: 'Pune' },
  { label: 'Hyderabad', val: 'Hyderabad' },
  { label: 'Remote', val: 'Remote' }
];

const POPULAR_SKILLS = ['React', 'Node.js', 'Python', 'Java', 'TypeScript', 'AWS', 'SQL', 'Docker'];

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
  const [skillsList, setSkillsList] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  
  // Tab State: 'recommended' | 'applied' | 'saved' | 'not_interested'
  const [activeTab, setActiveTab] = useState('recommended');
  const [tabCounts, setTabCounts] = useState({ all: 0, applied: 0, saved: 0 });

  // Details Pane Tab: 'overview' | 'ai_tools'
  const [detailsTab, setDetailsTab] = useState('overview');

  // Sidebar Visibility
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Dismissed Job IDs
  const [dismissedJobIds, setDismissedJobIds] = useState(() => {
    try {
      const stored = localStorage.getItem('aihirex_dismissed_jobs');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Autocomplete State
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isAutocompleteLoading, setIsAutocompleteLoading] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  // Job List State
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [isFallback, setIsFallback] = useState(false);
  const [totalJobsCount, setTotalJobsCount] = useState(0);

  const observerTarget = useRef(null);

  // Card UI Actions State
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
  const [copiedLetter, setCopiedLetter] = useState(false);

  // Persist dismissed jobs
  useEffect(() => {
    try {
      localStorage.setItem('aihirex_dismissed_jobs', JSON.stringify(dismissedJobIds));
    } catch (e) {
      console.error('Failed to save dismissed jobs:', e);
    }
  }, [dismissedJobIds]);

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

  // Infinite Scroll Intersection Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasNextPage && !loading && !loadingMore && activeTab !== 'not_interested') {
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
  }, [hasNextPage, loading, loadingMore, activeTab]);

  // Fetch Jobs function
  const fetchJobs = useCallback(async (pageNum = 1, isNewFilter = false) => {
    try {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError('');
      setIsFallback(false);

      const backendTab = activeTab === 'recommended' ? 'all' : (activeTab === 'not_interested' ? 'all' : activeTab);

      const params = {
        query: query.trim(),
        category: category,
        page: pageNum,
        limit: 20,
        workMode: workMode === 'Any' ? '' : workMode,
        experienceLevel: experienceLevel === 'Any' ? '' : experienceLevel,
        jobType: jobType === 'Any' ? '' : jobType,
        isInternal: isInternalOnly ? 'true' : '',
        location: location.trim(),
        skills: skillsList.join(','),
        tab: backendTab
      };

      const res = await api.get('/job-search', { params });
      let fetchedJobs = res.data.jobs || [];
      const paginationInfo = res.data.pagination || {};

      if (res.data.counts) {
        setTabCounts(prev => ({
          all: res.data.counts.all !== undefined ? res.data.counts.all : prev.all,
          applied: res.data.counts.applied !== undefined ? res.data.counts.applied : prev.applied,
          saved: res.data.counts.saved !== undefined ? res.data.counts.saved : prev.saved,
        }));
      }

      if (activeTab === 'not_interested') {
        const dismissedSet = new Set(dismissedJobIds);
        fetchedJobs = fetchedJobs.filter(j => dismissedSet.has(j._id));
      } else {
        if (dismissedJobIds.length > 0) {
          const dismissedSet = new Set(dismissedJobIds);
          fetchedJobs = fetchedJobs.filter(j => !dismissedSet.has(j._id));
        }
      }

      if (pageNum === 1 || isNewFilter) {
        setJobs(fetchedJobs);
        setTotalJobsCount(paginationInfo.totalJobs || fetchedJobs.length);
      } else {
        setJobs(prev => {
          const existingIds = new Set(prev.map(j => j._id || j.externalId));
          const newUniqueJobs = fetchedJobs.filter(j => !existingIds.has(j._id || j.externalId));
          return [...prev, ...newUniqueJobs];
        });
      }

      setHasNextPage(paginationInfo.hasNextPage ?? false);
      setIsFallback(res.data.isFallback || false);

      if (pageNum === 1 && fetchedJobs.length > 0 && !selectedJobId && window.innerWidth >= 1024) {
        handleSelectJob(fetchedJobs[0]._id);
      }
    } catch (err) {
      setError(pageNum === 1 ? 'Failed to fetch jobs. Please try again.' : 'Failed to load more jobs.');
      console.error('Job fetch error:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [query, category, workMode, experienceLevel, jobType, isInternalOnly, location, skillsList, activeTab, dismissedJobIds, selectedJobId]);

  // Initial Fetch & Resumes Fetch
  useEffect(() => {
    fetchResumes();
  }, []);

  // Re-fetch jobs whenever filters or active tab change
  useEffect(() => {
    setPage(1);
    fetchJobs(1, true);
  }, [category, workMode, experienceLevel, jobType, isInternalOnly, location, skillsList, activeTab]);

  // Pagination page change effect
  useEffect(() => {
    if (page > 1) {
      fetchJobs(page, false);
    }
  }, [page]);

  // Autocomplete Debounce Effect
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!query || query.length < 2) {
        setSuggestions([]);
        return;
      }
      try {
        setIsAutocompleteLoading(true);
        const res = await api.get('/job-search/autocomplete', { params: { q: query } });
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

  const escapeRegex = (text) => text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');

  const highlightText = (text, highlight) => {
    if (!highlight.trim()) return text;
    const regex = new RegExp(`(${escapeRegex(highlight)})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) => 
      part.toLowerCase() === highlight.toLowerCase() ? <strong key={i} className="text-blue-400 font-semibold">{part}</strong> : part
    );
  };

  async function fetchResumes() {
    try {
      const res = await api.get('/resume/history');
      if (res.data.data && res.data.data.length > 0) {
        setResumes(res.data.data);
        setSelectedResume(res.data.data[0]._id);
      }
    } catch (err) {
      console.error('Failed to fetch resumes:', err);
    }
  }

  async function handleSelectJob(id) {
    if (!id) return;
    setSelectedJobId(id);
    setMatchResult(null);
    setCoverLetter('');
    setCopiedLetter(false);
    try {
      setLoadingDetails(true);
      const res = await api.get(`/job-search/${id}`);
      setSelectedJob(res.data.data);
      setIsSaved(res.data.isSaved);
    } catch (err) {
      console.error('Failed to load job details:', err);
    } finally {
      setLoadingDetails(false);
    }
  }

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setShowSuggestions(false);
    setPage(1);
    fetchJobs(1, true);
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

  const handleSuggestionClick = (suggestionTitle) => {
    setQuery(suggestionTitle);
    setShowSuggestions(false);
    setPage(1);
    setTimeout(() => {
      fetchJobs(1, true);
    }, 50);
  };

  const handleToggleSaveList = async (e, job) => {
    e.stopPropagation();
    try {
      const res = await api.post(`/job-search/${job._id}/save`, {});
      const newSavedState = res.data.isSaved;
      setJobs(jobs.map(j => j._id === job._id ? { ...j, isSaved: newSavedState } : j));
      if (selectedJob && selectedJob._id === job._id) {
        setIsSaved(newSavedState);
      }
      setTabCounts(prev => ({
        ...prev,
        saved: newSavedState ? prev.saved + 1 : Math.max(0, prev.saved - 1)
      }));
    } catch (err) {
      console.error('Failed to save job:', err);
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
      
      if (status === 'Applied' && job.trackedStatus !== 'Applied') {
        setTabCounts(prev => ({ ...prev, applied: prev.applied + 1 }));
      }
    } catch (err) {
      console.error('Failed to sync job status:', err);
    }
  };

  const handleDismissJob = (e, jobId) => {
    e.stopPropagation();
    if (!dismissedJobIds.includes(jobId)) {
      setDismissedJobIds(prev => [...prev, jobId]);
      setJobs(prev => prev.filter(j => j._id !== jobId));
      if (selectedJobId === jobId) {
        const remaining = jobs.filter(j => j._id !== jobId);
        if (remaining.length > 0) {
          handleSelectJob(remaining[0]._id);
        } else {
          setSelectedJobId(null);
          setSelectedJob(null);
        }
      }
    }
  };

  const handleRestoreJob = (e, jobId) => {
    e.stopPropagation();
    setDismissedJobIds(prev => prev.filter(id => id !== jobId));
    setJobs(prev => prev.filter(j => j._id !== jobId));
  };

  const toggleSaveSelected = async () => {
    if (!selectedJob) return;
    try {
      const res = await api.post(`/job-search/${selectedJob._id}/save`, {});
      setIsSaved(res.data.isSaved);
      setJobs(jobs.map(j => j._id === selectedJob._id ? { ...j, isSaved: res.data.isSaved } : j));
      setTabCounts(prev => ({
        ...prev,
        saved: res.data.isSaved ? prev.saved + 1 : Math.max(0, prev.saved - 1)
      }));
    } catch (err) {
      console.error('Failed to save selected job:', err);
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
      console.error('Failed to analyze match:', err);
      alert('Failed to analyze resume match');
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
      console.error('Failed to generate cover letter:', err);
      alert('Failed to generate cover letter.');
    } finally {
      setGeneratingLetter(false);
    }
  };

  const handleCopyCoverLetter = () => {
    if (!coverLetter) return;
    navigator.clipboard.writeText(coverLetter);
    setCopiedLetter(true);
    setTimeout(() => setCopiedLetter(false), 2000);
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
      setJobs(jobs.map(j => j._id === selectedJob._id ? { ...j, trackedStatus: 'Applied' } : j));
      setTabCounts(prev => ({ ...prev, applied: prev.applied + 1 }));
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
        status: 'Applied',
        jobListingId: selectedJob._id,
        location: selectedJob.location,
        workMode: selectedJob.workMode,
        jobLink: selectedJob.sourceUrl || `/job-search/${selectedJob._id}`
      });
      setJobs(jobs.map(j => j._id === selectedJob._id ? { ...j, trackedStatus: 'Applied' } : j));
      setTabCounts(prev => ({ ...prev, applied: prev.applied + 1 }));
      alert('Job added to your Application Tracker as Applied!');
    } catch (err) {
      alert('Failed to track application');
    }
  };

  const handleAddSkill = (e) => {
    if (e.key === 'Enter' && skillInput.trim()) {
      e.preventDefault();
      const trimmed = skillInput.trim();
      if (!skillsList.includes(trimmed)) {
        setSkillsList([...skillsList, trimmed]);
      }
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkillsList(skillsList.filter(s => s !== skillToRemove));
  };

  const togglePopularSkill = (skill) => {
    if (skillsList.includes(skill)) {
      setSkillsList(skillsList.filter(s => s !== skill));
    } else {
      setSkillsList([...skillsList, skill]);
    }
  };

  const handleClearFilters = () => {
    setQuery('');
    setCategory('');
    setWorkMode('');
    setExperienceLevel('');
    setJobType('');
    setIsInternalOnly(false);
    setLocation('');
    setSkillsList([]);
    setSkillInput('');
    setActiveTab('recommended');
  };

  const hasActiveFilters = Boolean(
    query || category || workMode || experienceLevel || jobType || 
    isInternalOnly || location || skillsList.length > 0
  );

  const getApplyButtonText = () => {
    if (!selectedJob) return 'Apply';
    if (selectedJob.isInternal) return 'Easy Apply';
    if (!selectedJob.sourceApi || selectedJob.sourceApi === 'External') return 'Apply on Site';
    if (selectedJob.sourceApi === 'AIHireX Curated') return 'Apply on AIHireX';
    return `Apply on ${selectedJob.sourceApi}`;
  };

  // Reusable Filter Sidebar Content
  const FilterSidebarContent = () => (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#262626]">
        <div className="flex items-center gap-2 text-white font-semibold text-xs uppercase tracking-wider">
          <Filter size={14} className="text-blue-400" />
          <span>Advanced Filters</span>
        </div>
        {hasActiveFilters && (
          <button 
            onClick={handleClearFilters}
            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <RotateCcw size={11} />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Work Mode */}
      <div>
        <label className="block text-[11px] font-semibold text-[#888] uppercase tracking-wider mb-2">
          Work Mode
        </label>
        <div className="space-y-1.5">
          {['Any', 'Remote', 'Hybrid', 'On-site'].map(mode => {
            const isSelected = (!workMode && mode === 'Any') || workMode.toLowerCase() === mode.toLowerCase();
            return (
              <label 
                key={mode} 
                onClick={() => setWorkMode(mode === 'Any' ? '' : mode)}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                  isSelected ? 'bg-blue-600/15 text-white font-medium border border-blue-500/30' : 'text-[#a3a3a3] hover:text-white hover:bg-[#1a1a1a]'
                }`}
              >
                <span>{mode}</span>
                <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${isSelected ? 'border-blue-500 bg-blue-500' : 'border-[#404040]'}`}>
                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Experience Level */}
      <div>
        <label className="block text-[11px] font-semibold text-[#888] uppercase tracking-wider mb-2">
          Experience Level
        </label>
        <div className="space-y-1.5">
          {['Any', 'Internship', 'Entry Level', 'Mid Level', 'Senior'].map(lvl => {
            const isSelected = (!experienceLevel && lvl === 'Any') || experienceLevel.toLowerCase() === lvl.toLowerCase();
            return (
              <label 
                key={lvl} 
                onClick={() => setExperienceLevel(lvl === 'Any' ? '' : lvl)}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                  isSelected ? 'bg-blue-600/15 text-white font-medium border border-blue-500/30' : 'text-[#a3a3a3] hover:text-white hover:bg-[#1a1a1a]'
                }`}
              >
                <span>{lvl}</span>
                <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${isSelected ? 'border-blue-500 bg-blue-500' : 'border-[#404040]'}`}>
                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Job Type */}
      <div>
        <label className="block text-[11px] font-semibold text-[#888] uppercase tracking-wider mb-2">
          Job Type
        </label>
        <div className="space-y-1.5">
          {['Any', 'Full-time', 'Part-time', 'Contract', 'Internship'].map(type => {
            const isSelected = (!jobType && type === 'Any') || jobType.toLowerCase() === type.toLowerCase();
            return (
              <label 
                key={type} 
                onClick={() => setJobType(type === 'Any' ? '' : type)}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                  isSelected ? 'bg-blue-600/15 text-white font-medium border border-blue-500/30' : 'text-[#a3a3a3] hover:text-white hover:bg-[#1a1a1a]'
                }`}
              >
                <span>{type}</span>
                <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${isSelected ? 'border-blue-500 bg-blue-500' : 'border-[#404040]'}`}>
                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Location */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-[11px] font-semibold text-[#888] uppercase tracking-wider">
            Location
          </label>
          <span className="text-[10px] text-blue-400 font-medium">
            {location ? location : 'Mixed feed'}
          </span>
        </div>
        <div className="relative mb-2">
          <MapPin size={13} className="absolute left-2.5 top-2.5 text-[#555]" />
          <input 
            type="text" 
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="e.g. Bangalore, India, Remote"
            className="w-full bg-[#111] border border-[#262626] rounded-lg text-xs text-white pl-8 pr-3 py-1.5 focus:border-blue-500 outline-none transition-colors"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {QUICK_LOCATIONS.map(city => (
            <button
              key={city.label}
              type="button"
              onClick={() => setLocation(city.val)}
              className={`px-2 py-0.5 rounded text-[11px] transition-colors cursor-pointer border ${
                (location || '').toLowerCase() === city.val.toLowerCase()
                  ? 'bg-blue-600/20 text-blue-400 border-blue-500/40 font-medium'
                  : 'bg-[#181818] text-[#888] border-[#262626] hover:text-white hover:bg-[#222]'
              }`}
            >
              {city.label}
            </button>
          ))}
        </div>
      </div>

      {/* Skills / Tech */}
      <div>
        <label className="block text-[11px] font-semibold text-[#888] uppercase tracking-wider mb-1.5">
          Skills & Tech
        </label>
        <div className="flex flex-wrap gap-1 mb-2">
          {POPULAR_SKILLS.map(skill => (
            <button
              key={skill}
              type="button"
              onClick={() => togglePopularSkill(skill)}
              className={`px-2 py-0.5 rounded text-[11px] transition-colors cursor-pointer border ${
                skillsList.includes(skill)
                  ? 'bg-purple-600/20 text-purple-400 border-purple-500/40 font-medium'
                  : 'bg-[#181818] text-[#888] border-[#262626] hover:text-white hover:bg-[#222]'
              }`}
            >
              {skillsList.includes(skill) ? `✓ ${skill}` : `+ ${skill}`}
            </button>
          ))}
        </div>

        <div className="bg-[#111] border border-[#262626] rounded-lg p-2 flex flex-wrap gap-1.5 focus-within:border-blue-500 transition-colors">
          {skillsList.map((skill, idx) => (
            <span key={idx} className="bg-[#262626] text-white text-[11px] px-2 py-0.5 rounded flex items-center gap-1">
              {skill}
              <X size={10} className="cursor-pointer text-[#a3a3a3] hover:text-red-400" onClick={() => removeSkill(skill)} />
            </span>
          ))}
          <input 
            type="text" 
            value={skillInput}
            onChange={e => setSkillInput(e.target.value)}
            onKeyDown={handleAddSkill}
            placeholder={skillsList.length === 0 ? "Type skill & hit Enter..." : "Add..."}
            className="flex-1 min-w-[80px] bg-transparent text-xs text-white focus:outline-none py-0.5"
          />
        </div>
      </div>

      {/* Easy Apply */}
      <div className="pt-2 border-t border-[#262626]">
        <label 
          onClick={() => setIsInternalOnly(!isInternalOnly)}
          className="flex items-center gap-2.5 text-xs text-white cursor-pointer select-none"
        >
          <span className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
            isInternalOnly ? 'bg-blue-600 border-blue-500 text-white' : 'border-[#404040] bg-[#111]'
          }`}>
            {isInternalOnly && <CheckSquare size={12} />}
          </span>
          <span>Easy Apply jobs only</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-88px)] -mt-6 -mx-6 bg-[#0a0a0a] text-[#ededed]">
      {/* Top Header & Search Bar */}
      <div className="bg-[#141414] border-b border-[#262626] px-4 lg:px-6 py-3 shrink-0 z-20 sticky top-0 shadow-sm">
        <div className="max-w-[1700px] mx-auto">
          {/* Title Row */}
          <div className="flex justify-between items-center mb-2.5">
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Job Search</span>
              </h1>
              <p className="text-xs text-[#888]">
                Find tech jobs curated across India & worldwide (70% India prioritized)
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <Link to="/job-search/saved">
                <Button variant="outline" className="flex items-center gap-1.5 border-[#262626] bg-[#181818] hover:bg-[#222] h-8 text-xs px-3">
                  <Bookmark size={13} className="text-blue-400" />
                  <span>Saved Jobs</span>
                  {tabCounts.saved > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 rounded-full bg-blue-600/30 text-blue-400 text-[10px] font-bold">
                      {tabCounts.saved}
                    </span>
                  )}
                </Button>
              </Link>
            </div>
          </div>

          {/* Search Form Row */}
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            {/* Search Input with Autocomplete */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-2.5 text-[#555]" size={15} />
              <input 
                type="text" 
                placeholder="Search by job title, skills (e.g. React), or company..." 
                value={query}
                onChange={(e) => { 
                  setQuery(e.target.value); 
                  setShowSuggestions(true); 
                  setHighlightedIndex(-1);
                }}
                onKeyDown={handleKeyDown}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className="w-full bg-[#0d0d0d] border border-[#262626] rounded-lg py-1.5 pl-8 pr-4 text-white focus:outline-none focus:border-blue-500 text-xs sm:text-sm h-9 transition-colors"
              />

              {/* Autocomplete Dropdown */}
              {showSuggestions && (query.length >= 2) && (
                <div className="absolute top-full mt-1.5 w-full bg-[#181818] border border-[#333] rounded-xl shadow-[0_10px_35px_rgba(0,0,0,0.8)] overflow-hidden z-[100] max-h-80 flex flex-col">
                  {isAutocompleteLoading ? (
                    <div className="p-3 text-center text-xs text-[#888] animate-pulse flex items-center justify-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full border-2 border-t-transparent border-blue-500 animate-spin"></span>
                      Loading suggestions...
                    </div>
                  ) : suggestions.length > 0 ? (
                    <ul className="overflow-y-auto custom-scrollbar flex-1 py-1.5">
                      {suggestions.map((suggestion, idx) => (
                        <li 
                          key={suggestion.id || idx}
                          onMouseDown={(e) => { e.preventDefault(); handleSuggestionClick(suggestion.title); }}
                          onMouseEnter={() => setHighlightedIndex(idx)}
                          className={`px-3 py-2 text-xs cursor-pointer transition-colors flex flex-col gap-0.5 ${
                            highlightedIndex === idx ? 'bg-[#222233] text-white border-l-2 border-blue-500' : 'text-[#d4d4d4] hover:bg-[#222233] hover:text-white border-l-2 border-transparent'
                          }`}
                        >
                          <div className="font-semibold text-xs">{highlightText(suggestion.title, query)}</div>
                          {suggestion.companyName && (
                            <div className="text-[11px] text-[#888] flex items-center gap-1">
                              <Briefcase size={10} className="text-[#555]" /> {suggestion.companyName}
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="p-3 text-center text-xs text-[#888]">
                      No matching jobs found.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Category Dropdown */}
            <div className="hidden sm:block relative min-w-[160px]">
              <select 
                value={category} 
                onChange={e => setCategory(e.target.value)}
                className="w-full bg-[#0d0d0d] border border-[#262626] rounded-lg text-xs text-white px-3 py-1.5 h-9 focus:border-blue-500 outline-none cursor-pointer"
              >
                <option value="">All Categories</option>
                <option value="software-dev">Software Dev</option>
                <option value="design">Design & UX</option>
                <option value="data">Data Science & AI</option>
                <option value="qa">QA & Testing</option>
                <option value="devops">DevOps & Cloud</option>
                <option value="product">Product Management</option>
              </select>
            </div>

            {/* Desktop Filter Toggle Button */}
            <Button
              type="button"
              onClick={() => setIsDesktopSidebarOpen(!isDesktopSidebarOpen)}
              variant="outline"
              className="hidden lg:flex items-center gap-1.5 h-9 px-3 text-xs border-[#262626] bg-[#181818] hover:bg-[#222] text-[#ccc] shrink-0"
            >
              <SlidersHorizontal size={13} className="text-blue-400" />
              <span>{isDesktopSidebarOpen ? 'Hide Filters' : 'Show Filters'}</span>
              {hasActiveFilters && (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              )}
            </Button>

            {/* Mobile Filter Toggle Button */}
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-1.5 px-3 h-9 bg-[#181818] border border-[#262626] rounded-lg text-xs text-white hover:bg-[#222] shrink-0"
            >
              <SlidersHorizontal size={13} className="text-blue-400" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              )}
            </button>

            {/* Search Button */}
            <Button 
              type="submit" 
              variant="primary" 
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium h-9 px-4 text-xs shrink-0 rounded-lg shadow-sm"
            >
              Search Jobs
            </Button>
          </form>
        </div>
      </div>

      {/* Main 3-Column Content Layout */}
      <div className="flex-1 flex overflow-hidden max-w-[1700px] w-full mx-auto p-3 lg:p-4 gap-3.5">
        
        {/* Left Column: Fixed Desktop Filter Sidebar */}
        {isDesktopSidebarOpen && (
          <aside className="hidden lg:flex flex-col w-[230px] shrink-0 bg-[#141414] border border-[#262626] rounded-xl overflow-hidden p-3.5 custom-scrollbar overflow-y-auto">
            <FilterSidebarContent />
          </aside>
        )}

        {/* Center Column: Job Tabs & Job Cards List */}
        <div className={`w-full lg:w-[350px] xl:w-[380px] shrink-0 flex flex-col bg-[#141414] border border-[#262626] rounded-xl overflow-hidden ${
          selectedJobId ? 'hidden lg:flex' : 'flex'
        }`}>
          {/* Job Categories Tabs Bar */}
          <div className="flex items-center border-b border-[#262626] bg-[#111] px-2 pt-1 overflow-x-auto custom-scrollbar shrink-0">
            {[
              { id: 'recommended', label: 'Recommended', count: tabCounts.all },
              { id: 'applied', label: 'Applied', count: tabCounts.applied },
              { id: 'saved', label: 'Saved', count: tabCounts.saved },
              { id: 'not_interested', label: 'Dismissed', count: dismissedJobIds.length }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 py-2 px-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-400 font-semibold'
                    : 'border-transparent text-[#888] hover:text-[#d4d4d4] hover:border-[#333]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    activeTab === tab.id ? 'bg-blue-600/30 text-blue-400' : 'bg-[#222] text-[#888]'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Results Summary Sub-header */}
          <div className="px-3.5 py-2 bg-[#171717] border-b border-[#262626] flex items-center justify-between text-[11px] text-[#888]">
            <span>
              {activeTab === 'recommended' && (
                <span>Showing <strong>{jobs.length}</strong> jobs • 70% India prioritized</span>
              )}
              {activeTab === 'applied' && (
                <span>Applied Jobs ({jobs.length})</span>
              )}
              {activeTab === 'saved' && (
                <span>Saved Jobs ({jobs.length})</span>
              )}
              {activeTab === 'not_interested' && (
                <span>Dismissed Jobs ({jobs.length})</span>
              )}
            </span>
            {hasActiveFilters && (
              <button onClick={handleClearFilters} className="text-blue-400 hover:underline">
                Clear all
              </button>
            )}
          </div>

          {/* Scrollable Job Cards List */}
          <div className="overflow-y-auto flex-1 custom-scrollbar p-2.5 space-y-2">
            {isFallback && (
              <div className="bg-amber-500/10 border border-amber-500/40 text-amber-400 p-2.5 rounded-lg text-xs flex items-center gap-2">
                <Briefcase size={13} className="shrink-0" />
                <span>No exact matches. Showing related roles.</span>
              </div>
            )}
            
            {error && (
              <div className="text-red-400 p-2.5 text-xs bg-red-500/10 border border-red-500/30 rounded-lg">
                {error}
              </div>
            )}

            {loading ? (
              <div className="space-y-2.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div key={n} className="bg-[#181818] border border-[#262626] rounded-xl p-3.5 animate-pulse h-24"></div>
                ))}
              </div>
            ) : jobs.length > 0 ? (
              <div className="space-y-2">
                {jobs.map((job) => {
                  const isSelected = selectedJobId === job._id;
                  const isIndiaJob = /India|Bangalore|Bengaluru|Delhi|Mumbai|Pune|Hyderabad|Noida|Gurugram|Chennai/i.test(job.location || '') || job.currency === 'INR';

                  return (
                    <div 
                      key={job._id} 
                      onClick={() => handleSelectJob(job._id)}
                      className={`relative border rounded-xl p-3 cursor-pointer transition-all duration-150 ${
                        isSelected 
                          ? 'border-blue-500 bg-[#1c1c2e] shadow-[0_0_12px_rgba(59,130,246,0.12)]' 
                          : 'border-[#262626] bg-[#161616] hover:border-[#383838] hover:bg-[#1a1a1a]'
                      }`}
                    >
                      <div className="flex gap-2.5">
                        {/* Company Logo Icon */}
                        <div className="w-9 h-9 bg-[#222] rounded-lg flex items-center justify-center shrink-0 border border-[#333] text-[#aaa]">
                          <Building2 size={18} />
                        </div>

                        {/* Job Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start gap-1">
                            <div className="min-w-0 pr-1">
                              <h3 className="text-xs sm:text-sm font-semibold text-white truncate leading-tight">
                                {job.title}
                              </h3>
                              <div className="text-[11px] text-[#a3a3a3] truncate mt-0.5">
                                {job.companyName}
                              </div>
                            </div>
                            
                            {/* Card Quick Actions */}
                            <div className="flex items-center gap-0.5 shrink-0">
                              {activeTab === 'not_interested' ? (
                                <button
                                  title="Restore job"
                                  onClick={(e) => handleRestoreJob(e, job._id)}
                                  className="p-1 rounded text-[#888] hover:text-emerald-400 hover:bg-[#262626] transition-colors"
                                >
                                  <RotateCcw size={13} />
                                </button>
                              ) : (
                                <>
                                  <button 
                                    title={job.isSaved ? "Saved" : "Save job"}
                                    onClick={(e) => handleToggleSaveList(e, job)}
                                    className={`p-1 rounded hover:bg-[#262626] transition-colors ${job.isSaved ? 'text-red-400' : 'text-[#777] hover:text-white'}`}
                                  >
                                    <Heart size={13} fill={job.isSaved ? "currentColor" : "none"} />
                                  </button>

                                  <button
                                    title="Not interested"
                                    onClick={(e) => handleDismissJob(e, job._id)}
                                    className="p-1 rounded text-[#666] hover:text-amber-400 hover:bg-[#262626] transition-colors"
                                  >
                                    <EyeOff size={13} />
                                  </button>
                                </>
                              )}

                              {/* Status Dropdown Menu */}
                              <div className="relative status-dropdown-container">
                                <button 
                                  title="Change status"
                                  onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === job._id ? null : job._id); }}
                                  className={`p-1 rounded transition-colors ${openMenuId === job._id ? 'bg-[#262626] text-white' : 'text-[#777] hover:bg-[#262626] hover:text-white'}`}
                                >
                                  <MoreVertical size={13} />
                                </button>
                                
                                {openMenuId === job._id && (
                                  <div className="absolute right-0 top-full mt-1 w-44 bg-[#1f1f1f] border border-[#383838] rounded-lg shadow-[0_10px_30px_rgba(0,0,0,0.8)] z-50 py-1 flex flex-col text-xs">
                                    {STATUS_OPTIONS.map(opt => (
                                      <button 
                                        key={opt}
                                        onClick={(e) => handleStatusSyncList(e, job, opt)}
                                        className="px-3 py-1.5 text-left text-[#d4d4d4] hover:bg-[#2a2a38] hover:text-white flex items-center gap-2"
                                      >
                                        {opt !== 'No Status' ? (
                                          <span className={`w-1.5 h-1.5 rounded-full ${STATUS_COLORS[opt]}`}></span>
                                        ) : (
                                          <span className="w-1.5 h-1.5"></span>
                                        )}
                                        <span>{opt}</span>
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Tracked Status Badge */}
                          {job.trackedStatus && (
                            <div className="mt-1">
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#222] text-[#d4d4d4] rounded text-[10px] border border-[#333]">
                                <span className={`w-1.5 h-1.5 rounded-full ${STATUS_COLORS[job.trackedStatus] || 'bg-blue-400'}`}></span>
                                {job.trackedStatus}
                              </span>
                            </div>
                          )}

                          {/* Meta Details Row */}
                          <div className="text-[11px] text-[#888] mt-1 flex items-center gap-1.5 flex-wrap">
                            <span className="flex items-center gap-1 text-[#aaa] truncate max-w-[140px]">
                              <MapPin size={10} className={isIndiaJob ? "text-emerald-400" : "text-[#777]"} /> 
                              {job.location}
                            </span>
                            {job.workMode && (
                              <span>• {job.workMode}</span>
                            )}
                            {job.salaryRange && (
                              <span className="text-emerald-400 font-medium">
                                • {job.salaryRange}
                              </span>
                            )}
                          </div>

                          {/* Tags & Time Row */}
                          <div className="flex items-center justify-between gap-1 mt-1.5 pt-1 border-t border-[#222]">
                            <div className="flex flex-wrap gap-1">
                              {job.isInternal ? (
                                <span className="px-1.5 py-0.2 bg-blue-500/15 text-blue-400 rounded text-[10px] font-semibold border border-blue-500/25">
                                  Easy Apply
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.2 bg-[#222] text-[#888] rounded text-[10px] border border-[#333]">
                                  {job.sourceApi || 'External'}
                                </span>
                              )}
                              {isIndiaJob && (
                                <span className="px-1.5 py-0.2 bg-emerald-500/10 text-emerald-400 rounded text-[10px] border border-emerald-500/20">
                                  India
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-[#666]">
                              {getRelativeTime(job.postedDate)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                {/* Infinite Scroll Loader */}
                {loadingMore && (
                  <div className="py-2.5 text-center">
                    <div className="w-4 h-4 border-2 border-[#525252] border-t-blue-400 rounded-full animate-spin mx-auto"></div>
                  </div>
                )}
                
                {!hasNextPage && jobs.length > 0 && (
                  <div className="py-3 text-center text-[11px] text-[#555]">
                    End of results.
                  </div>
                )}
                
                <div ref={observerTarget} className="h-2 w-full"></div>
              </div>
            ) : (
              <div className="text-center py-12 px-4 flex flex-col items-center justify-center">
                <div className="w-14 h-14 rounded-2xl bg-[#1f1f1f] border border-[#2a2a2a] flex items-center justify-center mb-3 text-[#666]">
                  <Briefcase size={28} />
                </div>
                <h3 className="text-white font-semibold text-sm mb-1">
                  No jobs found
                </h3>
                <p className="text-[#888] text-xs max-w-xs mx-auto mb-4 leading-relaxed">
                  We couldn't find any jobs matching your search criteria. Try broadening your keywords.
                </p>
                <Button 
                  onClick={handleClearFilters}
                  variant="primary" 
                  className="bg-blue-600 hover:bg-blue-700 text-xs px-4 h-8 font-medium"
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Systematic Job Details & AI Tools */}
        <div className={`flex-1 min-w-0 flex flex-col bg-[#141414] border border-[#262626] rounded-xl overflow-hidden ${
          !selectedJobId ? 'hidden lg:flex' : 'flex'
        }`}>
          {loadingDetails ? (
            <div className="flex-1 flex items-center justify-center text-xs text-[#888] gap-2">
              <span className="w-4 h-4 border-2 border-t-transparent border-blue-500 rounded-full animate-spin"></span>
              Loading job details...
            </div>
          ) : selectedJob ? (
            <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
              
              {/* Mobile Back Button */}
              <div className="lg:hidden p-3 border-b border-[#262626] bg-[#181818] sticky top-0 z-20 flex items-center justify-between">
                <button 
                  onClick={() => setSelectedJobId(null)} 
                  className="flex items-center gap-1.5 text-blue-400 text-xs font-medium cursor-pointer"
                >
                  <ChevronRight size={14} className="rotate-180" /> 
                  <span>Back to Jobs</span>
                </button>
              </div>

              {/* Systematic Job Details Header */}
              <div className="p-5 lg:p-6 bg-[#181818] border-b border-[#262626]">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div className="w-13 h-13 bg-[#222] rounded-xl border border-[#333] flex items-center justify-center p-1 shrink-0 text-[#aaa]">
                      <Building2 size={26} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg lg:text-xl font-bold text-white mb-0.5 leading-snug break-words">
                        {selectedJob.title}
                      </h2>
                      <div className="text-sm text-blue-400 font-semibold mb-2.5">
                        {selectedJob.companyName}
                      </div>

                      {/* Systematic Badges Row */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 bg-[#1f1f1f] text-[#ccc] px-2.5 py-1 rounded-md border border-[#2a2a2a]">
                          <MapPin size={12} className="text-emerald-400" /> {selectedJob.location}
                        </span>
                        {selectedJob.workMode && (
                          <span className="inline-flex items-center gap-1 bg-[#1f1f1f] text-[#ccc] px-2.5 py-1 rounded-md border border-[#2a2a2a]">
                            <Briefcase size={12} className="text-blue-400" /> {selectedJob.workMode}
                          </span>
                        )}
                        {selectedJob.jobType && (
                          <span className="inline-flex items-center bg-[#1f1f1f] text-[#ccc] px-2.5 py-1 rounded-md border border-[#2a2a2a]">
                            {selectedJob.jobType}
                          </span>
                        )}
                        {selectedJob.salaryRange && (
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
                            <DollarSign size={12} /> {selectedJob.salaryRange}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-[#777] bg-[#1f1f1f] px-2.5 py-1 rounded-md border border-[#2a2a2a]">
                          <Clock size={12} /> {getRelativeTime(selectedJob.postedDate)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 shrink-0 self-start w-full md:w-auto">
                    <Button 
                      onClick={toggleSaveSelected} 
                      variant="outline" 
                      className={`h-9 px-3.5 text-xs border-[#262626] whitespace-nowrap ${
                        isSaved ? 'bg-blue-600/15 text-blue-400 border-blue-500/30' : 'bg-[#1f1f1f] text-white hover:bg-[#262626]'
                      }`}
                    >
                      {isSaved ? <BookmarkCheck size={14} className="mr-1.5" /> : <Bookmark size={14} className="mr-1.5" />}
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </Button>

                    {selectedJob.isInternal ? (
                      <Button 
                        onClick={applyInternal} 
                        variant="primary" 
                        className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-xs font-semibold whitespace-nowrap flex-1 md:flex-initial"
                      >
                        Easy Apply
                      </Button>
                    ) : selectedJob.sourceUrl ? (
                      <a href={selectedJob.sourceUrl} target="_blank" rel="noopener noreferrer" className="flex-1 md:flex-initial">
                        <Button 
                          onClick={trackApplication} 
                          variant="primary" 
                          className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap w-full"
                        >
                          <span>{getApplyButtonText()}</span>
                          <ExternalLink size={12} />
                        </Button>
                      </a>
                    ) : (
                      <Button 
                        onClick={trackApplication} 
                        variant="primary" 
                        className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-xs font-semibold whitespace-nowrap flex-1 md:flex-initial"
                      >
                        Track Applied
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* Systematic Details Navigation Tabs */}
              <div className="flex border-b border-[#262626] bg-[#111] px-5 lg:px-6">
                <button
                  onClick={() => setDetailsTab('overview')}
                  className={`py-2.5 px-3 text-xs font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                    detailsTab === 'overview'
                      ? 'border-blue-500 text-blue-400 font-semibold'
                      : 'border-transparent text-[#888] hover:text-[#d4d4d4]'
                  }`}
                >
                  <FileText size={13} />
                  <span>Job Description & Requirements</span>
                </button>
                <button
                  onClick={() => setDetailsTab('ai_tools')}
                  className={`py-2.5 px-3 text-xs font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                    detailsTab === 'ai_tools'
                      ? 'border-blue-500 text-blue-400 font-semibold'
                      : 'border-transparent text-[#888] hover:text-[#d4d4d4]'
                  }`}
                >
                  <Wand2 size={13} />
                  <span>AI Resume Match & Cover Letter</span>
                  {matchResult && (
                    <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-purple-500/20 text-purple-400 text-[10px] font-bold">
                      {matchResult.matchPercentage}%
                    </span>
                  )}
                </button>
              </div>

              {/* Systematic Details Body */}
              <div className="p-5 lg:p-6 flex-1">
                {detailsTab === 'overview' ? (
                  <div className="space-y-6 w-full max-w-4xl">
                    
                    {/* AI Quick Match Banner */}
                    <div className="bg-gradient-to-r from-purple-950/20 via-[#181818] to-[#181818] border border-purple-500/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                          <Wand2 size={18} />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-white flex items-center gap-2">
                            <span>AI Resume Match</span>
                            {matchResult ? (
                              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                matchResult.matchPercentage >= 75 ? 'bg-emerald-500/20 text-emerald-400' :
                                matchResult.matchPercentage >= 50 ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'
                              }`}>
                                {matchResult.matchPercentage}% Match
                              </span>
                            ) : (
                              <span className="text-[10px] text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                                Ready to analyze
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#a3a3a3] mt-0.5">
                            {matchResult 
                              ? `${matchResult.missingKeywords?.length || 0} missing skill keywords identified`
                              : 'Check how well your resume matches this role and generate tailored application letters'}
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setDetailsTab('ai_tools')}
                        className="text-xs font-medium text-purple-400 hover:text-purple-300 flex items-center gap-1 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-colors self-start sm:self-auto cursor-pointer"
                      >
                        <span>{matchResult ? 'View Full Analysis' : 'Run Match / AI Tools'}</span>
                        <ChevronRight size={13} />
                      </button>
                    </div>

                    {/* Required Skills & Technologies (Horizontal Wrap) */}
                    {selectedJob.tags && selectedJob.tags.length > 0 && (
                      <div className="bg-[#181818] border border-[#262626] rounded-xl p-4">
                        <h4 className="text-xs font-semibold text-[#888] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                          <Sparkles size={13} className="text-blue-400" />
                          <span>Required Skills & Technologies</span>
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedJob.tags.map((tag, idx) => (
                            <span key={idx} className="text-xs px-3 py-1 bg-[#222] text-[#ededed] rounded-lg border border-[#333] font-medium">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Full Width Unconstrained About the Job Description */}
                    <div className="bg-[#181818] border border-[#262626] rounded-xl p-5 lg:p-6">
                      <h3 className="text-sm font-bold text-white mb-3.5 flex items-center gap-2">
                        <FileText size={15} className="text-blue-400" />
                        <span>About the Job</span>
                      </h3>
                      <div 
                        className="prose prose-invert max-w-none text-xs sm:text-sm text-[#d4d4d4] leading-relaxed break-words" 
                        dangerouslySetInnerHTML={{ __html: selectedJob.description }} 
                      />
                    </div>

                  </div>
                ) : (
                  /* Dedicated Full-Width AI Tools Studio Tab */
                  <div className="space-y-6 w-full max-w-4xl">
                    
                    {/* AI Resume Match Card */}
                    <div className="bg-[#181818] border border-[#262626] rounded-xl p-5">
                      <div className="flex items-center justify-between pb-3 border-b border-[#262626] mb-4">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                          <Wand2 size={16} className="text-purple-400" />
                          <span>AI Resume Match & ATS Analyzer</span>
                        </h3>
                        {matchResult && (
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            matchResult.matchPercentage >= 75 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                            matchResult.matchPercentage >= 50 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                            'bg-red-500/20 text-red-400 border border-red-500/30'
                          }`}>
                            {matchResult.matchPercentage}% Overall Match
                          </span>
                        )}
                      </div>

                      {resumes.length === 0 ? (
                        <div className="p-4 bg-[#111] rounded-lg border border-[#262626] text-center">
                          <p className="text-xs text-[#888] mb-2">No resumes found in your profile.</p>
                          <Link to="/resume/builder">
                            <Button variant="outline" className="text-xs h-8 border-[#333]">
                              Build or Upload Resume
                            </Button>
                          </Link>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                            <div className="flex-1">
                              <label className="block text-xs font-medium text-[#888] mb-1">
                                Select Resume to Evaluate
                              </label>
                              <select 
                                value={selectedResume} 
                                onChange={e => setSelectedResume(e.target.value)} 
                                className="w-full bg-[#111] border border-[#2a2a2a] rounded-lg text-xs text-white p-2.5 outline-none focus:border-purple-500"
                              >
                                {resumes.map(r => (
                                  <option key={r._id} value={r._id}>{r.fileName || r.title || 'Untitled Resume'}</option>
                                ))}
                              </select>
                            </div>
                            <div className="sm:self-end">
                              <Button 
                                onClick={analyzeMatch} 
                                disabled={analyzing} 
                                className="w-full sm:w-auto h-9 px-5 bg-purple-600 hover:bg-purple-700 text-white font-medium text-xs rounded-lg"
                              >
                                {analyzing ? 'Analyzing Match...' : 'Analyze Match'}
                              </Button>
                            </div>
                          </div>

                          {matchResult && (
                            <div className="space-y-4 pt-3 border-t border-[#262626]">
                              {/* Match Score Meter */}
                              <div className="p-4 bg-[#111] rounded-xl border border-[#262626] flex items-center justify-between">
                                <div>
                                  <div className="text-xs text-[#888] mb-0.5">ATS Compatibility Score</div>
                                  <div className="text-xl font-bold text-white">
                                    {matchResult.matchPercentage}%
                                  </div>
                                </div>
                                <div className="w-1/2 bg-[#222] h-3 rounded-full overflow-hidden border border-[#333]">
                                  <div 
                                    className={`h-full transition-all duration-500 ${
                                      matchResult.matchPercentage >= 75 ? 'bg-emerald-500' :
                                      matchResult.matchPercentage >= 50 ? 'bg-amber-500' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${matchResult.matchPercentage}%` }}
                                  ></div>
                                </div>
                              </div>

                              {/* Missing Skills */}
                              {matchResult.missingKeywords?.length > 0 && (
                                <div className="p-4 bg-[#111] rounded-xl border border-[#262626]">
                                  <h4 className="text-xs font-semibold text-red-400 flex items-center gap-1.5 mb-2.5">
                                    <XCircle size={14} />
                                    <span>Missing Skills & Keywords to Add to Your Resume</span>
                                  </h4>
                                  <div className="flex flex-wrap gap-1.5">
                                    {matchResult.missingKeywords.map((kw, i) => (
                                      <span key={i} className="text-xs px-2.5 py-1 bg-red-500/10 text-red-400 rounded-md border border-red-500/20">
                                        {kw}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* AI Cover Letter Card */}
                    <div className="bg-[#181818] border border-[#262626] rounded-xl p-5">
                      <div className="flex items-center justify-between pb-3 border-b border-[#262626] mb-4">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                          <FileText size={16} className="text-emerald-400" />
                          <span>AI Cover Letter Generator</span>
                        </h3>
                        {coverLetter && (
                          <button
                            type="button"
                            onClick={handleCopyCoverLetter}
                            className="flex items-center gap-1 px-3 py-1 bg-[#222] hover:bg-[#2a2a2a] text-xs text-[#d4d4d4] rounded-lg border border-[#333] transition-colors cursor-pointer"
                          >
                            {copiedLetter ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                            <span>{copiedLetter ? 'Copied' : 'Copy Letter'}</span>
                          </button>
                        )}
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <p className="text-xs text-[#888]">
                            Generate a customized, professional cover letter tailored to {selectedJob.companyName}.
                          </p>
                          <Button 
                            onClick={generateCoverLetter} 
                            disabled={generatingLetter || resumes.length === 0} 
                            className="h-8 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg whitespace-nowrap"
                          >
                            {generatingLetter ? 'Generating Letter...' : 'Generate Letter'}
                          </Button>
                        </div>

                        {coverLetter && (
                          <div className="mt-3">
                            <textarea
                              rows={12}
                              value={coverLetter}
                              onChange={e => setCoverLetter(e.target.value)}
                              className="w-full bg-[#111] border border-[#262626] rounded-xl p-4 text-xs sm:text-sm text-[#d4d4d4] leading-relaxed outline-none focus:border-emerald-500/50 custom-scrollbar resize-y"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-[#555] p-8 text-center">
              <Briefcase size={54} className="mb-3 opacity-30" />
              <h2 className="text-base font-semibold text-[#888] mb-1">
                Select a job to view details
              </h2>
              <p className="text-xs text-[#555] max-w-xs">
                Click on any job card from the list to view its requirements, AI ATS match score, and application links.
              </p>
            </div>
          )}
        </div>
      </div>
      
      {/* Mobile Filter Slide-over Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-[200] flex justify-end lg:hidden">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            onClick={() => setIsMobileFilterOpen(false)}
          ></div>
          
          <div className="relative w-full max-w-[320px] h-full bg-[#141414] border-l border-[#262626] shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between p-4 border-b border-[#262626]">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Filter size={15} className="text-blue-400" />
                <span>Filters</span>
              </h2>
              <button 
                onClick={() => setIsMobileFilterOpen(false)}
                className="text-[#888] hover:text-white p-1"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              <FilterSidebarContent />
            </div>

            <div className="p-4 border-t border-[#262626] bg-[#111]">
              <Button 
                onClick={() => setIsMobileFilterOpen(false)} 
                variant="primary" 
                className="w-full bg-blue-600 hover:bg-blue-700 h-9 text-xs font-semibold"
              >
                View {totalJobsCount} Results
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobSearch;
