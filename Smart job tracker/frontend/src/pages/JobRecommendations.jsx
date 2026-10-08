import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Search, MapPin, Briefcase, DollarSign, ExternalLink, BookmarkPlus, Zap, AlertTriangle, GraduationCap, ArrowRight, Loader2, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const CircularProgress = ({ value, label, category }) => {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;
  
  let color = '#3b82f6';
  if (category === 'High Match') color = '#10b981';
  if (category === 'Stretch') color = '#f59e0b';
  if (category === 'Dream') color = '#ef4444';

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg className="w-24 h-24 transform -rotate-90">
        <circle cx="48" cy="48" r={radius} stroke="#1f2937" strokeWidth="8" fill="transparent" />
        <circle
          cx="48"
          cy="48"
          r={radius}
          stroke={color}
          strokeWidth="8"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-xl font-bold" style={{ color }}>{value}%</span>
      </div>
      <span className="text-xs text-slate-400 mt-2 font-medium">{label}</span>
    </div>
  );
};

const JobRecommendations = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    role: '',
    location: '',
    remote: false,
    experience: '',
    minSalary: ''
  });
  const navigate = useNavigate();

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      let query = new URLSearchParams(filters).toString();
      const { data } = await api.get(`/recommendations/search?${query}`);
      setJobs(data);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 503) {
         alert("Job API is currently unavailable or rate limited. Showing fallback options.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
    // eslint-disable-next-line
  }, []);

  const handleSaveToTracker = async (job) => {
    try {
      await api.post('/jobs', {
        company: job.company,
        role: job.title,
        status: 'Applied',
        location: job.location,
        salary: job.salary,
        workMode: job.isRemote ? 'Remote' : 'On-Site',
        jobLink: job.applyLink,
        notes: job.whyMatches
      });
      alert('Saved to Job Tracker!');
    } catch (err) {
      console.error(err);
      alert('Failed to save job');
    }
  };

  const handleGenerateRoadmap = async () => {
    navigate('/roadmap');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 bg-black min-h-screen text-white">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-2">
            <Zap className="text-emerald-400" /> AI Job Matcher
          </h1>
          <p className="text-zinc-400 mt-2">Live jobs matched against your ATS Resume and Interview Profile.</p>
        </div>
        <Button onClick={fetchRecommendations} disabled={loading} className="bg-emerald-600 hover:bg-emerald-700">
          {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
          Refresh Matches
        </Button>
      </div>

      {/* Filters */}
      <Card className="bg-[#111113] border-[#262626]">
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Target Role</label>
            <Input 
              placeholder="e.g. Frontend Developer" 
              className="bg-black border-[#262626]" 
              value={filters.role} 
              onChange={e => setFilters({...filters, role: e.target.value})} 
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Location</label>
            <Input 
              placeholder="e.g. New York, NY" 
              className="bg-black border-[#262626]" 
              value={filters.location} 
              onChange={e => setFilters({...filters, location: e.target.value})} 
            />
          </div>
          <div>
             <label className="text-xs text-zinc-400 mb-1 block">Min Salary</label>
             <Input 
              type="number"
              placeholder="e.g. 100000" 
              className="bg-black border-[#262626]" 
              value={filters.minSalary} 
              onChange={e => setFilters({...filters, minSalary: e.target.value})} 
            />
          </div>
          <div className="flex items-center h-10 px-2 space-x-2">
             <input type="checkbox" id="remote" checked={filters.remote} onChange={e => setFilters({...filters, remote: e.target.checked})} className="rounded bg-black border-[#262626] text-emerald-500 focus:ring-emerald-500" />
             <label htmlFor="remote" className="text-sm text-zinc-300 cursor-pointer">Remote Only</label>
          </div>
          <Button onClick={fetchRecommendations} className="w-full bg-blue-600 hover:bg-blue-700">
             <Search className="w-4 h-4 mr-2" /> Search
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-400">
           <Loader2 className="w-12 h-12 animate-spin mb-4 text-emerald-500" />
           <p className="text-lg">Analyzing live job descriptions against your ATS profile...</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-20 text-zinc-500 bg-[#111113] rounded-xl border border-[#262626]">
          No matched jobs found. Update your resume or broaden your search filters.
        </div>
      ) : (
        <div className="grid gap-6">
          {jobs.map((job) => (
            <Card key={job.id} className={`bg-[#111113] border-[#262626] overflow-hidden ${job.category === 'High Match' ? 'border-l-4 border-l-emerald-500' : job.category === 'Stretch' ? 'border-l-4 border-l-amber-500' : 'border-l-4 border-l-red-500'}`}>
              <div className="flex flex-col md:flex-row">
                
                {/* Left: Progress Rings */}
                <div className="md:w-1/4 p-6 bg-black/50 border-b md:border-b-0 md:border-r border-[#262626] flex flex-row md:flex-col justify-around items-center">
                  <CircularProgress value={job.matchScore} label="Overall Match" category={job.category} />
                  <div className="hidden md:block w-full h-px bg-[#262626] my-4" />
                  <CircularProgress value={job.atsCompatibility || 70} label="ATS Score" category={job.atsCompatibility >= 80 ? 'High Match' : 'Stretch'} />
                </div>

                {/* Right: Job Details */}
                <div className="flex-1 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          {job.companyLogo && <img src={job.companyLogo} alt="logo" className="w-6 h-6 rounded object-contain bg-white" />}
                          <h3 className="text-xl font-bold text-white">{job.title}</h3>
                        </div>
                        <p className="text-blue-400 font-medium">{job.company}</p>
                      </div>
                      <Badge className={job.category === 'High Match' ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30' : job.category === 'Stretch' ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30' : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'}>
                        {job.category}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm text-zinc-400 mb-6">
                      <div className="flex items-center gap-1"><MapPin className="w-4 h-4"/> {job.location}</div>
                      <div className="flex items-center gap-1"><Briefcase className="w-4 h-4"/> {job.employmentType}</div>
                      <div className="flex items-center gap-1"><DollarSign className="w-4 h-4"/> {job.salary}</div>
                    </div>

                    {/* AI Insights Section */}
                    <div className="bg-black rounded-lg p-4 mb-6 border border-[#262626]">
                      <h4 className="text-sm font-semibold text-zinc-200 mb-2 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-yellow-500" /> Why This Job Matches You
                      </h4>
                      <p className="text-sm text-zinc-400 leading-relaxed mb-4">{job.whyMatches}</p>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-emerald-400 font-semibold mb-2">Matched Skills</p>
                          <div className="flex flex-wrap gap-1">
                            {job.matchedSkills?.map((s, i) => <Badge key={i} variant="outline" className="text-emerald-400 border-emerald-500/30">{s}</Badge>)}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-red-400 font-semibold mb-2">Missing Skills</p>
                          <div className="flex flex-wrap gap-1">
                            {job.missingSkills?.length > 0 ? (
                              job.missingSkills.map((s, i) => <Badge key={i} variant="outline" className="text-red-400 border-red-500/30">{s}</Badge>)
                            ) : (
                              <span className="text-xs text-zinc-500">None detected!</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-3 items-center mt-4">
                    <Button onClick={() => handleSaveToTracker(job)} variant="outline" className="bg-black hover:bg-[#1f1f22] border-[#262626] text-white">
                      <BookmarkPlus className="w-4 h-4 mr-2 text-blue-400" /> Save to Tracker
                    </Button>
                    <a href={job.applyLink} target="_blank" rel="noreferrer" className="flex-1 min-w-[150px]">
                      <Button className="w-full bg-blue-600 hover:bg-blue-700">
                        Apply Now <ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                    </a>
                    
                    {job.missingSkills?.length > 0 && (
                      <Button onClick={handleGenerateRoadmap} variant="outline" className="bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/30 text-amber-400 w-full md:w-auto">
                        <GraduationCap className="w-4 h-4 mr-2" /> Learn Missing Skills
                      </Button>
                    )}
                  </div>

                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobRecommendations;
