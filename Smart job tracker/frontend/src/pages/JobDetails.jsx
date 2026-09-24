import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { MapPin, Briefcase, DollarSign, Calendar, Bookmark, BookmarkCheck, ExternalLink, ArrowLeft, Wand2, FileText, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';

const JobDetails = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [matchResult, setMatchResult] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [generatingLetter, setGeneratingLetter] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  useEffect(() => {
    fetchJobDetails();
    fetchResumes();
    // eslint-disable-next-line
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      const res = await api.get(`/job-search/${id}`);
      setJob(res.data.data);
      setIsSaved(res.data.isSaved);
    } catch (err) {
      setError('Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const fetchResumes = async () => {
    try {
      const res = await api.get('/resume/history');
      if (res.data.data && res.data.data.length > 0) {
        setResumes(res.data.data);
        setSelectedResume(res.data.data[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleSave = async () => {
    try {
      const res = await api.post(`/job-search/${id}/save`, {});
      setIsSaved(res.data.isSaved);
    } catch (err) {
      console.error(err);
    }
  };

  const analyzeMatch = async () => {
    if (!selectedResume) return alert('Please select or upload a resume first.');
    try {
      setAnalyzing(true);
      const res = await api.post('/job-match/analyze', {
        resumeId: selectedResume,
        jobListingId: id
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
    if (!selectedResume) return alert('Please select a resume first.');
    try {
      setGeneratingLetter(true);
      const res = await api.post('/job-match/cover-letter', {
        resumeId: selectedResume,
        jobListingId: id
      });
      setCoverLetter(res.data.coverLetter);
    } catch (err) {
      console.error(err);
      alert('Failed to generate cover letter. Please check your OpenAI API key settings.');
    } finally {
      setGeneratingLetter(false);
    }
  };

  const applyInternal = async () => {
    if (!selectedResume) return alert('Please select a resume first to apply.');
    try {
      await api.post(`/job-search/${id}/apply`, {
        resumeId: selectedResume,
        coverLetterText: coverLetter,
        matchScore: matchResult ? matchResult.matchPercentage : 0
      });
      alert('Application submitted successfully! You can track it in your Dashboard.');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit application');
    }
  };

  const trackApplication = async () => {
    try {
      await api.post('/jobs', {
        company: job.companyName,
        role: job.title,
        status: 'Interested',
        jobListingId: job._id,
        location: job.location,
        workMode: job.workMode,
        jobLink: job.sourceUrl || `/job-search/${job._id}`
      });
      alert('Job added to your Application Tracker!');
    } catch (err) {
      alert('Failed to track application');
    }
  };

  if (loading) return <div className="text-white p-8">Loading...</div>;
  if (error || !job) return <div className="text-red-400 p-8">{error || 'Job not found'}</div>;

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <Link to="/job-search" className="inline-flex items-center gap-2 text-[#a3a3a3] hover:text-white mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Search
      </Link>

      <div className="bg-[#171717] border border-[#262626] rounded-xl p-6 md:p-8 mb-8 relative">
        <div className="flex flex-col md:flex-row gap-6 justify-between items-start">
          <div className="flex gap-6 items-start">
            <div className="w-20 h-20 bg-[#0a0a0a] rounded-xl border border-[#262626] overflow-hidden shrink-0 flex items-center justify-center p-2">
              {job.companyLogo ? (
                <img src={job.companyLogo} alt={job.companyName} className="w-full h-full object-contain" />
              ) : (
                <Briefcase size={32} className="text-[#525252]" />
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">{job.title}</h1>
              <div className="text-lg text-[#d4d4d4] font-medium mb-4">{job.companyName}</div>
              
              <div className="flex flex-wrap gap-4 text-sm text-[#a3a3a3]">
                <span className="flex items-center gap-1.5"><MapPin size={16} /> {job.location}</span>
                {job.workMode && <span className="flex items-center gap-1.5"><Briefcase size={16} /> {job.workMode}</span>}
                {job.salaryRange && <span className="flex items-center gap-1.5"><DollarSign size={16} /> {job.salaryRange}</span>}
                <span className="flex items-center gap-1.5"><Calendar size={16} /> Posted {new Date(job.postedDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col gap-3 w-full md:w-auto">
            {job.isInternal ? (
              <Button variant="primary" className="w-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center gap-2 py-3" onClick={applyInternal}>
                Easy Apply <CheckCircle2 size={16} />
              </Button>
            ) : job.sourceUrl ? (
              <a href={job.sourceUrl} target="_blank" rel="noopener noreferrer" className="w-full">
                <Button variant="primary" className="w-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center gap-2 py-3" onClick={trackApplication}>
                  Apply Externally <ExternalLink size={16} />
                </Button>
              </a>
            ) : (
               <Button variant="outline" className="w-full border-[#262626] bg-[#0a0a0a] hover:bg-[#1f1f1f] flex items-center justify-center gap-2 py-3" onClick={trackApplication}>
                 Add to Tracker
               </Button>
            )}
            <Button variant="outline" className={`w-full border-[#262626] flex items-center justify-center gap-2 py-3 ${isSaved ? 'bg-blue-500/10 text-blue-400 border-blue-500/30 hover:bg-blue-500/20' : 'bg-[#0a0a0a] hover:bg-[#1f1f1f]'}`} onClick={toggleSave}>
              {isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
              {isSaved ? 'Saved' : 'Save Job'}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Job Description */}
          <div className="bg-[#171717] border border-[#262626] rounded-xl p-6 md:p-8">
            <h2 className="text-xl font-bold text-white mb-6 border-b border-[#262626] pb-4">Job Description</h2>
            <div 
              className="prose prose-invert max-w-none text-[#d4d4d4]"
              dangerouslySetInnerHTML={{ __html: job.description }} 
            />
          </div>
        </div>

        <div className="space-y-6">
          {/* AI Match Module */}
          <div className="bg-[#171717] border border-[#262626] rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Wand2 size={20} className="text-purple-400" />
              AI Match Analysis
            </h3>
            
            {resumes.length === 0 ? (
              <div className="text-sm text-[#a3a3a3] mb-4">
                Upload a resume in the Resume Builder to analyze your fit for this role.
              </div>
            ) : (
              <div className="mb-4">
                <label className="text-sm font-medium text-[#d4d4d4] block mb-2">Select Resume</label>
                <select 
                  className="w-full bg-[#0a0a0a] border border-[#262626] rounded-lg p-2.5 text-sm text-white focus:border-purple-500 outline-none"
                  value={selectedResume}
                  onChange={(e) => setSelectedResume(e.target.value)}
                >
                  {resumes.map(r => (
                    <option key={r._id} value={r._id}>{r.fileName} (v{r.version})</option>
                  ))}
                </select>
              </div>
            )}

            {!matchResult ? (
              <Button 
                onClick={analyzeMatch} 
                disabled={analyzing || resumes.length === 0}
                variant="outline" 
                className="w-full bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border-purple-500/30"
              >
                {analyzing ? 'Analyzing Match...' : 'Analyze My Fit'}
              </Button>
            ) : (
              <div className="mt-6 space-y-4">
                <div className="flex flex-col items-center p-4 bg-[#0a0a0a] rounded-lg border border-[#262626]">
                  <div className="text-4xl font-bold text-purple-400 mb-1">{matchResult.matchPercentage}%</div>
                  <div className="text-xs text-[#a3a3a3] uppercase tracking-wider">Match Score</div>
                </div>
                
                {matchResult.missingKeywords.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-[#d4d4d4] mb-2 flex items-center gap-1">
                      <XCircle size={14} className="text-red-400" /> Missing Keywords
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {matchResult.missingKeywords.slice(0, 5).map((kw, i) => (
                        <span key={i} className="text-xs px-2 py-1 bg-red-500/10 text-red-400 rounded-md border border-red-500/20">{kw}</span>
                      ))}
                    </div>
                  </div>
                )}
                
                <Button onClick={() => setMatchResult(null)} variant="outline" className="w-full text-xs mt-2 bg-[#0a0a0a] border-[#262626]">
                  Clear Analysis
                </Button>
              </div>
            )}
          </div>

          {/* Cover Letter Generator */}
          <div className="bg-[#171717] border border-[#262626] rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <FileText size={20} className="text-emerald-400" />
              AI Cover Letter
            </h3>
            <p className="text-sm text-[#a3a3a3] mb-4">
              Instantly generate a tailored cover letter using your selected resume and this job's description.
            </p>
            
            <Button 
              onClick={generateCoverLetter} 
              disabled={generatingLetter || resumes.length === 0}
              variant="outline" 
              className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
            >
              {generatingLetter ? 'Generating...' : 'Generate Cover Letter'}
            </Button>
          </div>
          
          {/* Generated Cover Letter Display */}
          {coverLetter && (
             <div className="bg-[#171717] border border-emerald-500/30 rounded-xl p-6">
               <div className="flex justify-between items-center mb-4 border-b border-[#262626] pb-2">
                 <h3 className="text-emerald-400 font-semibold">Your Cover Letter</h3>
                 <button onClick={() => navigator.clipboard.writeText(coverLetter)} className="text-xs text-[#a3a3a3] hover:text-white bg-[#262626] px-2 py-1 rounded">Copy</button>
               </div>
               <div className="text-sm text-[#d4d4d4] whitespace-pre-wrap font-serif leading-relaxed">
                 {coverLetter}
               </div>
             </div>
          )}

          {/* Tags */}
          {job.tags && job.tags.length > 0 && (
            <div className="bg-[#171717] border border-[#262626] rounded-xl p-6">
              <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Skills & Tags</h3>
              <div className="flex flex-wrap gap-2">
                {job.tags.map((tag, idx) => (
                  <span key={idx} className="px-3 py-1.5 bg-[#0a0a0a] text-[#d4d4d4] rounded-lg text-sm border border-[#262626]">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobDetails;
