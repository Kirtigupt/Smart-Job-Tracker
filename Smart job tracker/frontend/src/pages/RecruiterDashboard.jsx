import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Briefcase, Users, Plus, Trash2, MapPin, DollarSign } from 'lucide-react';
import { Button } from '../components/ui/Button';

const RecruiterDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form states for creating a job
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    workMode: 'Remote',
    salaryRange: '',
    experienceLevel: 'Mid Level',
    jobCategory: 'software-dev',
    description: '',
    requirements: ''
  });

  const fetchJobs = async () => {
    try {
      const res = await api.get('/recruiter/jobs');
      setJobs(res.data.data);
    } catch (err) {
      setError('Failed to load posted jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        requirements: formData.requirements.split(',').map(s => s.trim())
      };

      await api.post('/recruiter/jobs', payload);
      
      setShowModal(false);
      setFormData({
        title: '',
        location: '',
        workMode: 'Remote',
        salaryRange: '',
        experienceLevel: 'Mid Level',
        jobCategory: 'software-dev',
        description: '',
        requirements: ''
      });
      fetchJobs();
    } catch (err) {
      alert('Error creating job');
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm('Are you sure you want to delete this job and all its applications?')) return;
    try {
      await api.delete(`/recruiter/jobs/${id}`);
      fetchJobs();
    } catch (err) {
      alert('Error deleting job');
    }
  };

  if (loading) return <div className="p-8 text-white">Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Recruiter Dashboard</h1>
          <p className="text-[#a3a3a3]">Manage your job postings and applicants</p>
        </div>
        <Button onClick={() => setShowModal(true)} variant="primary" className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2">
          <Plus size={18} />
          Post New Job
        </Button>
      </div>

      {error && <div className="text-red-400 mb-4">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {jobs.map(job => (
          <div key={job._id} className="bg-[#171717] border border-[#262626] rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-white">{job.title}</h3>
                <span className={`px-2 py-1 text-xs font-medium rounded ${job.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                  {job.status}
                </span>
              </div>
              
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-2 text-sm text-[#a3a3a3]">
                  <MapPin size={16} className="text-[#525252]" /> {job.location} ({job.workMode})
                </div>
                {job.salaryRange && (
                  <div className="flex items-center gap-2 text-sm text-[#a3a3a3]">
                    <DollarSign size={16} className="text-[#525252]" /> {job.salaryRange}
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-[#a3a3a3]">
                   <Briefcase size={16} className="text-[#525252]" /> {job.experienceLevel}
                </div>
              </div>
            </div>

            <div className="flex gap-2 border-t border-[#262626] pt-4">
              <Link to={`/recruiter/jobs/${job._id}/applicants`} className="flex-1">
                <Button variant="outline" className="w-full border-[#262626] text-blue-400 hover:bg-[#262626] flex items-center justify-center gap-2">
                  <Users size={16} />
                  Applicants
                </Button>
              </Link>
              <Button onClick={() => handleDelete(job._id)} variant="outline" className="px-3 border-[#262626] text-red-400 hover:bg-red-500/10 hover:border-red-500/50">
                <Trash2 size={16} />
              </Button>
            </div>
          </div>
        ))}

        {jobs.length === 0 && (
          <div className="col-span-full bg-[#171717] border border-[#262626] rounded-xl p-12 text-center">
            <Briefcase size={48} className="mx-auto text-[#525252] mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Jobs Posted</h3>
            <p className="text-[#a3a3a3] mb-6">Post your first job to start receiving applicants.</p>
            <Button onClick={() => setShowModal(true)} variant="primary" className="bg-blue-600">Post a Job</Button>
          </div>
        )}
      </div>

      {/* Modal for creating a job */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#171717] border border-[#262626] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#262626] flex justify-between items-center sticky top-0 bg-[#171717] z-10">
              <h2 className="text-2xl font-bold text-white">Post New Job</h2>
              <button onClick={() => setShowModal(false)} className="text-[#a3a3a3] hover:text-white">&times;</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-[#a3a3a3] mb-1">Job Title</label>
                <input type="text" name="title" required value={formData.title} onChange={handleChange} className="w-full bg-[#0a0a0a] border border-[#262626] rounded p-2 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-[#a3a3a3] mb-1">Location</label>
                  <input type="text" name="location" required value={formData.location} onChange={handleChange} className="w-full bg-[#0a0a0a] border border-[#262626] rounded p-2 text-white" />
                </div>
                <div>
                  <label className="block text-sm text-[#a3a3a3] mb-1">Work Mode</label>
                  <select name="workMode" value={formData.workMode} onChange={handleChange} className="w-full bg-[#0a0a0a] border border-[#262626] rounded p-2 text-white">
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Onsite">Onsite</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-[#a3a3a3] mb-1">Salary Range</label>
                  <input type="text" name="salaryRange" value={formData.salaryRange} onChange={handleChange} placeholder="e.g. $80k - $120k" className="w-full bg-[#0a0a0a] border border-[#262626] rounded p-2 text-white" />
                </div>
                <div>
                  <label className="block text-sm text-[#a3a3a3] mb-1">Experience Level</label>
                  <select name="experienceLevel" value={formData.experienceLevel} onChange={handleChange} className="w-full bg-[#0a0a0a] border border-[#262626] rounded p-2 text-white">
                    <option value="Internship">Internship</option>
                    <option value="Entry Level">Entry Level</option>
                    <option value="Mid Level">Mid Level</option>
                    <option value="Senior">Senior</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm text-[#a3a3a3] mb-1">Description</label>
                <textarea name="description" required rows="4" value={formData.description} onChange={handleChange} className="w-full bg-[#0a0a0a] border border-[#262626] rounded p-2 text-white" />
              </div>
              <div>
                <label className="block text-sm text-[#a3a3a3] mb-1">Requirements (comma separated)</label>
                <input type="text" name="requirements" value={formData.requirements} onChange={handleChange} placeholder="React, Node.js, AWS" className="w-full bg-[#0a0a0a] border border-[#262626] rounded p-2 text-white" />
              </div>
              
              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" onClick={() => setShowModal(false)} variant="outline" className="border-[#262626] text-[#a3a3a3]">Cancel</Button>
                <Button type="submit" variant="primary" className="bg-blue-600">Post Job</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterDashboard;
