import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { MapPin, Briefcase, BookmarkMinus, ArrowLeft, ExternalLink } from 'lucide-react';
import { Button } from '../components/ui/Button';

const SavedJobs = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const fetchSavedJobs = async () => {
    try {
      const res = await api.get('/job-search/saved');
      setSavedJobs(res.data.data || []);
    } catch (err) {
      setError('Failed to load saved jobs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const removeSavedJob = async (jobId) => {
    try {
      await api.post(`/job-search/${jobId}/save`, {});
      setSavedJobs(savedJobs.filter(sj => sj.jobListing._id !== jobId));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="text-white p-8">Loading...</div>;
  if (error) return <div className="text-red-400 p-8 text-center mt-10">{error}</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link to="/job-search" className="p-2 hover:bg-[#171717] rounded-full text-[#a3a3a3] transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Saved Jobs</h1>
          <p className="text-[#a3a3a3]">Your bookmarked remote opportunities</p>
        </div>
      </div>

      {savedJobs?.length === 0 ? (
        <div className="bg-[#171717] border border-[#262626] rounded-xl p-12 text-center mt-8">
           <BookmarkMinus size={48} className="mx-auto text-[#525252] mb-4" />
           <h3 className="text-xl font-semibold text-white mb-2">No saved jobs yet</h3>
           <p className="text-[#a3a3a3] mb-6">Jobs you bookmark while searching will appear here.</p>
           <Link to="/job-search">
             <Button variant="primary" className="bg-blue-600">Explore Jobs</Button>
           </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {savedJobs.map((item) => {
            const job = item.jobListing;
            return (
              <div key={item._id} className="bg-[#171717] border border-[#262626] rounded-xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 bg-[#0a0a0a] rounded-lg border border-[#262626] overflow-hidden flex items-center justify-center p-1">
                      {job.companyLogo ? (
                        <img src={job.companyLogo} alt={job.companyName} className="w-full h-full object-contain" />
                      ) : (
                        <Briefcase size={20} className="text-[#525252]" />
                      )}
                    </div>
                    <button 
                      onClick={() => removeSavedJob(job._id)}
                      className="text-[#a3a3a3] hover:text-red-400 p-1"
                      title="Remove Bookmark"
                    >
                      <BookmarkMinus size={20} />
                    </button>
                  </div>
                  
                  <Link to={`/job-search/${job._id}`} className="block group">
                    <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors mb-1">
                      {job.title}
                    </h3>
                  </Link>
                  <div className="text-[#d4d4d4] font-medium mb-3">{job.companyName}</div>
                  
                  <div className="flex gap-4 text-sm text-[#a3a3a3] mb-4">
                    <span className="flex items-center gap-1.5"><MapPin size={14} /> {job.location}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-[#262626]">
                  <Link to={`/job-search/${job._id}`} className="flex-1">
                    <Button variant="outline" className="w-full border-[#262626] bg-[#0a0a0a] text-sm py-2">
                      View Details
                    </Button>
                  </Link>
                  {job.sourceUrl && (
                    <a href={job.sourceUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                      <Button variant="primary" className="w-full bg-blue-600 hover:bg-blue-700 text-sm py-2 flex items-center justify-center gap-1.5">
                        Apply <ExternalLink size={14} />
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SavedJobs;
