import { useState, useEffect } from 'react';
import { Plus, Search, Filter, Edit2, Trash2, MapPin, Laptop, DollarSign, GraduationCap, Calendar, FileText, LayoutGrid, List, Link, Globe, ExternalLink, Star } from 'lucide-react';
import api from '../services/api';
import JobModal from '../components/JobModal';
import KanbanBoard from '../components/KanbanBoard';

const JobList = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentJob, setCurrentJob] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showBookmarked, setShowBookmarked] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'board'

  const fetchJobs = async () => {
    setLoading(true);
    try {
      let url = '/jobs?';
      if (searchTerm) url += `company=${searchTerm}&`;
      if (statusFilter) url += `status=${statusFilter}&`;
      if (showBookmarked) url += `isBookmarked=true&`;
      
      const res = await api.get(url);
      setJobs(res.data.data);
    } catch (error) {
      console.error('Failed to fetch jobs', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleBookmark = async (job) => {
    try {
      const res = await api.put(`/jobs/${job._id}`, { isBookmarked: !job.isBookmarked });
      setJobs(jobs.map(j => j._id === job._id ? { ...j, isBookmarked: res.data.isBookmarked } : j));
    } catch (error) {
      console.error('Failed to toggle bookmark', error);
      alert('Failed to update bookmark status.');
    }
  };

  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line
  }, [searchTerm, statusFilter, showBookmarked]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await api.delete(`/jobs/${id}`);
        setJobs(jobs.filter((job) => job._id !== id));
      } catch (error) {
        console.error('Failed to delete job', error);
      }
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/jobs/${id}`, { status: newStatus });
      setJobs(jobs.map(job => job._id === id ? { ...job, status: newStatus } : job));
    } catch (error) {
      console.error('Failed to update status', error);
      alert('Failed to update status. Please try again.');
    }
  };

  const openAddModal = () => {
    setCurrentJob(null);
    setIsModalOpen(true);
  };

  const openEditModal = (job) => {
    setCurrentJob(job);
    setIsModalOpen(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Saved': return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
      case 'Interested': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'Applied': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Interview Scheduled': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'Interview Completed': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'Offer Received': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'Rejected': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'Accepted': return 'bg-teal-500/20 text-teal-400 border-teal-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Job Applications</h1>
          <p className="text-slate-400 mt-1">Manage and track your active applications</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex bg-slate-800/50 p-1 rounded-lg border border-slate-700/50">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md flex items-center transition-colors ${viewMode === 'list' ? 'bg-blue-500/20 text-blue-400' : 'text-slate-400 hover:text-slate-200'}`}
              title="List View"
            >
              <List size={18} />
            </button>
            <button
              onClick={() => setViewMode('board')}
              className={`p-2 rounded-md flex items-center transition-colors ${viewMode === 'board' ? 'bg-blue-500/20 text-blue-400' : 'text-slate-400 hover:text-slate-200'}`}
              title="Board View"
            >
              <LayoutGrid size={18} />
            </button>
            <div className="w-px h-6 bg-slate-700/50 mx-1 self-center"></div>
            <button
              onClick={() => setShowBookmarked(!showBookmarked)}
              className={`p-2 rounded-md flex items-center transition-colors ${showBookmarked ? 'bg-yellow-500/20 text-yellow-400' : 'text-slate-400 hover:text-yellow-400'}`}
              title={showBookmarked ? "Show All Jobs" : "Show Bookmarked Jobs"}
            >
              <Star size={18} className={showBookmarked ? "fill-current" : ""} />
            </button>
          </div>
          <button onClick={openAddModal} className="glass-button flex items-center gap-2">
            <Plus size={20} />
            <span className="hidden sm:inline">Add New Job</span>
          </button>
        </div>
      </div>

      {/* Filters Section (This is just for filtering the list, not editing) */}
      <div className="glass-card mb-6 flex flex-col md:flex-row gap-4 relative">
        <div className="absolute -top-3 left-4 bg-slate-900 px-2 text-xs font-semibold text-slate-400 rounded">
          Filter Jobs
        </div>
        <div className="relative flex-1 mt-2">
          <Search className="input-icon" size={18} />
          <input
            type="text"
            placeholder="Search by company..."
            className="glass-input glass-input-with-icon w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="relative w-full md:w-64 mt-2">
          <Filter className="input-icon" size={18} />
          <select
            className="glass-input glass-input-with-icon w-full appearance-none bg-slate-800"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Saved">Saved</option>
            <option value="Interested">Interested</option>
            <option value="Applied">Applied</option>
            <option value="Interview Scheduled">Interview Scheduled</option>
            <option value="Interview Completed">Interview Completed</option>
            <option value="Offer Received">Offer Received</option>
            <option value="Rejected">Rejected</option>
            <option value="Accepted">Accepted</option>
          </select>
        </div>
      </div>

      {/* Job List / Board */}
      {loading ? (
        <div className="text-center py-12 text-slate-400">Loading jobs...</div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-16 glass-card">
          <div className="bg-slate-800/50 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="text-slate-400" size={32} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No jobs found</h3>
          <p className="text-slate-400">Try adjusting your filters or add a new job application.</p>
        </div>
      ) : viewMode === 'board' ? (
        <KanbanBoard 
          jobs={jobs} 
          handleStatusChange={handleStatusChange} 
          openEditModal={openEditModal} 
          handleDelete={handleDelete}
          toggleBookmark={toggleBookmark}
        />
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <div key={job._id} className="glass border border-slate-700/50 rounded-xl p-5 hover:border-slate-600 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex-1 w-full">
                <div className="flex items-start gap-4 mb-3">
                  {/* Company Logo */}
                  <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center overflow-hidden shrink-0 border border-slate-700/50">
                    <img 
                      src={`https://logo.clearbit.com/${job.company.replace(/\s+/g, '').toLowerCase()}.com`} 
                      alt={`${job.company} logo`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null; 
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(job.company)}&background=1e293b&color=fff&size=48&bold=true`;
                      }}
                    />
                  </div>
                  
                  {/* Header Info */}
                  <div className="flex-1">
                    <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3 mb-1">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => toggleBookmark(job)} 
                          className="text-slate-400 hover:text-yellow-400 transition-colors shrink-0 focus:outline-none"
                          title={job.isBookmarked ? "Remove Bookmark" : "Bookmark Job"}
                        >
                          <Star size={20} className={job.isBookmarked ? "fill-yellow-400 text-yellow-400" : ""} />
                        </button>
                        <h3 className="text-xl font-bold text-white">{job.company}</h3>
                      </div>
                      <select 
                        value={job.status}
                        onChange={(e) => handleStatusChange(job._id, e.target.value)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border appearance-none cursor-pointer outline-none ${getStatusColor(job.status)}`}
                        style={{ textAlign: 'center', minWidth: '90px' }}
                        title="Change job status"
                      >
                        <option value="Saved" className="bg-slate-800 text-white">Saved</option>
                        <option value="Interested" className="bg-slate-800 text-white">Interested</option>
                        <option value="Applied" className="bg-slate-800 text-white">Applied</option>
                        <option value="Interview Scheduled" className="bg-slate-800 text-white">Interview Scheduled</option>
                        <option value="Interview Completed" className="bg-slate-800 text-white">Interview Completed</option>
                        <option value="Offer Received" className="bg-slate-800 text-white">Offer Received</option>
                        <option value="Rejected" className="bg-slate-800 text-white">Rejected</option>
                        <option value="Accepted" className="bg-slate-800 text-white">Accepted</option>
                      </select>
                    </div>
                    <p className="text-blue-400 font-medium text-lg">{job.role}</p>
                  </div>
                </div>

                {/* Company Details Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 mb-3">
                  {job.location && (
                    <div className="flex items-center gap-2 text-slate-300 bg-slate-800/30 px-3 py-2 rounded-lg border border-slate-700/30">
                      <MapPin size={16} className="text-slate-400 shrink-0" />
                      <span className="text-sm truncate" title={job.location}>{job.location}</span>
                    </div>
                  )}
                  {job.workMode && (
                    <div className="flex items-center gap-2 text-slate-300 bg-slate-800/30 px-3 py-2 rounded-lg border border-slate-700/30">
                      <Laptop size={16} className="text-slate-400 shrink-0" />
                      <span className="text-sm truncate">{job.workMode}</span>
                    </div>
                  )}
                  {job.salary && (
                    <div className="flex items-center gap-2 text-slate-300 bg-slate-800/30 px-3 py-2 rounded-lg border border-slate-700/30">
                      <DollarSign size={16} className="text-slate-400 shrink-0" />
                      <span className="text-sm truncate" title={job.salary}>{job.salary}</span>
                    </div>
                  )}
                  {job.experience && (
                    <div className="flex items-center gap-2 text-slate-300 bg-slate-800/30 px-3 py-2 rounded-lg border border-slate-700/30">
                      <GraduationCap size={16} className="text-slate-400 shrink-0" />
                      <span className="text-sm truncate" title={job.experience}>{job.experience}</span>
                    </div>
                  )}
                </div>

                {/* Links */}
                {(job.jobLink || job.companyWebsite || job.linkedinLink) && (
                  <div className="flex flex-wrap gap-2 mt-1 mb-3">
                    {job.jobLink && (
                      <a href={job.jobLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs font-medium bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 px-3 py-1.5 rounded-lg transition-colors border border-blue-500/20">
                        <Link size={12} /> View Job
                      </a>
                    )}
                    {job.companyWebsite && (
                      <a href={job.companyWebsite} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs font-medium bg-slate-700/50 text-slate-300 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors border border-slate-600/50">
                        <Globe size={12} /> Company
                      </a>
                    )}
                    {job.linkedinLink && (
                      <a href={job.linkedinLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs font-medium bg-[#70b5f9]/10 text-[#70b5f9] hover:bg-[#70b5f9]/20 px-3 py-1.5 rounded-lg transition-colors border border-[#70b5f9]/20">
                        <ExternalLink size={12} /> LinkedIn
                      </a>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400 mt-2">
                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    <span>Applied: {new Date(job.dateApplied).toLocaleDateString()}</span>
                  </div>
                  {job.notes && (
                    <div className="flex items-center gap-1 max-w-[200px] md:max-w-md">
                      <FileText size={14} className="shrink-0" />
                      <span className="truncate" title={job.notes}>{job.notes}</span>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex flex-row md:flex-col gap-2 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t border-slate-700/50 md:border-t-0 md:border-l md:border-slate-700/50 md:pl-4 justify-end">
                <button 
                  onClick={() => openEditModal(job)}
                  className="flex-1 md:flex-none p-2 text-slate-400 hover:text-blue-400 bg-slate-800/50 hover:bg-blue-500/10 rounded-lg transition-colors flex items-center justify-center gap-2"
                  title="Edit full details"
                >
                  <Edit2 size={16} /> <span className="text-sm md:hidden lg:inline">Edit</span>
                </button>
                <button 
                  onClick={() => handleDelete(job._id)}
                  className="flex-1 md:flex-none p-2 text-slate-400 hover:text-red-400 bg-slate-800/50 hover:bg-red-500/10 rounded-lg transition-colors flex items-center justify-center gap-2"
                  title="Delete"
                >
                  <Trash2 size={16} /> <span className="text-sm md:hidden lg:inline">Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <JobModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          job={currentJob}
          onSave={fetchJobs}
        />
      )}
    </div>
  );
};

export default JobList;
