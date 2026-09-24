import { useState, useEffect } from 'react';
import { X, Calendar, Building, Briefcase, Activity, FileText, MapPin, Laptop, DollarSign, GraduationCap, Link, Globe, ExternalLink } from 'lucide-react';
import api from '../services/api';

const JobModal = ({ isOpen, onClose, job, onSave }) => {
  const [formData, setFormData] = useState({
    company: '',
    role: '',
    status: 'Applied',
    location: '',
    workMode: '',
    salary: '',
    experience: '',
    notes: '',
    jobLink: '',
    companyWebsite: '',
    linkedinLink: '',
    dateApplied: new Date().toISOString().split('T')[0],
    followUpDate: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (job) {
      setFormData({
        company: job.company || '',
        role: job.role || '',
        status: job.status || 'Applied',
        location: job.location || '',
        workMode: job.workMode || '',
        salary: job.salary || '',
        experience: job.experience || '',
        notes: job.notes || '',
        jobLink: job.jobLink || '',
        companyWebsite: job.companyWebsite || '',
        linkedinLink: job.linkedinLink || '',
        dateApplied: job.dateApplied
          ? new Date(job.dateApplied).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        interviewDate: job.interviewDate
          ? new Date(job.interviewDate).toISOString().slice(0, 16)
          : '',
        followUpDate: job.followUpDate
          ? new Date(job.followUpDate).toISOString().split('T')[0]
          : '',
      });
    } else {
      setFormData({
        company: '',
        role: '',
        status: 'Applied',
        location: '',
        workMode: '',
        salary: '',
        experience: '',
        notes: '',
        jobLink: '',
        companyWebsite: '',
        linkedinLink: '',
        dateApplied: new Date().toISOString().split('T')[0],
        interviewDate: '',
        followUpDate: '',
      });
    }
    setError('');
  }, [job, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (job) {
        await api.put(`/jobs/${job._id}`, formData);
      } else {
        await api.post('/jobs', formData);
      }
      onSave();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" style={{ backgroundColor: 'rgb(15 23 42 / 0.85)', backdropFilter: 'blur(4px)' }}>
      <div className="glass-card w-full max-w-md relative max-h-[90vh] overflow-y-auto" style={{ animation: 'fadeIn 0.2s ease-out' }}>
        <button
          onClick={onClose}
          className="absolute right-4 top-4"
          style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', lineHeight: 1 }}
          onMouseOver={e => e.target.style.color = '#fff'}
          onMouseOut={e => e.target.style.color = '#94a3b8'}
        >
          <X size={20} />
        </button>

        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'white', marginBottom: '1.5rem' }}>
          {job ? 'Edit Job Application' : 'Add New Application'}
        </h2>

        {error && (
          <div style={{ marginBottom: '1rem', fontSize: '0.875rem', color: '#f87171', backgroundColor: 'rgb(239 68 68 / 0.1)', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid rgb(239 68 68 / 0.2)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.25rem' }}>Company *</label>
            <div className="relative">
              <Building className="input-icon" size={18} />
              <input
                type="text"
                name="company"
                required
                className="glass-input glass-input-with-icon"
                placeholder="e.g. Google"
                value={formData.company}
                onChange={handleChange}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.25rem' }}>Role / Title *</label>
            <div className="relative">
              <Briefcase className="input-icon" size={18} />
              <input
                type="text"
                name="role"
                required
                className="glass-input glass-input-with-icon"
                placeholder="e.g. Software Engineer"
                value={formData.role}
                onChange={handleChange}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.25rem' }}>Status</label>
            <div className="relative">
              <Activity className="input-icon" size={18} />
              <select
                name="status"
                className="glass-input glass-input-with-icon"
                value={formData.status}
                onChange={handleChange}
                style={{ backgroundColor: '#1e293b', cursor: 'pointer' }}
              >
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.25rem' }}>Location</label>
              <div className="relative">
                <MapPin className="input-icon" size={18} />
                <input
                  type="text"
                  name="location"
                  className="glass-input glass-input-with-icon"
                  placeholder="e.g. New York, NY"
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.25rem' }}>Work Mode</label>
              <div className="relative">
                <Laptop className="input-icon" size={18} />
                <select
                  name="workMode"
                  className="glass-input glass-input-with-icon"
                  value={formData.workMode}
                  onChange={handleChange}
                  style={{ backgroundColor: '#1e293b', cursor: 'pointer' }}
                >
                  <option value="">Select Mode</option>
                  <option value="Remote">Remote</option>
                  <option value="Onsite">Onsite</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.25rem' }}>Salary Package</label>
              <div className="relative">
                <DollarSign className="input-icon" size={18} />
                <input
                  type="text"
                  name="salary"
                  className="glass-input glass-input-with-icon"
                  placeholder="e.g. $120k - $150k"
                  value={formData.salary}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.25rem' }}>Experience</label>
              <div className="relative">
                <GraduationCap className="input-icon" size={18} />
                <input
                  type="text"
                  name="experience"
                  className="glass-input glass-input-with-icon"
                  placeholder="e.g. Mid-Level / 3-5 yrs"
                  value={formData.experience}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.25rem' }}>Job Link</label>
              <div className="relative">
                <Link className="input-icon" size={18} />
                <input
                  type="url"
                  name="jobLink"
                  className="glass-input glass-input-with-icon"
                  placeholder="https://..."
                  value={formData.jobLink}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.25rem' }}>Company Website</label>
              <div className="relative">
                <Globe className="input-icon" size={18} />
                <input
                  type="url"
                  name="companyWebsite"
                  className="glass-input glass-input-with-icon"
                  placeholder="https://..."
                  value={formData.companyWebsite}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.25rem' }}>LinkedIn Job Link</label>
            <div className="relative">
              <ExternalLink className="input-icon" size={18} />
              <input
                type="url"
                name="linkedinLink"
                className="glass-input glass-input-with-icon"
                placeholder="https://linkedin.com/..."
                value={formData.linkedinLink}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.25rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Calendar size={14} /> Date Applied
                </span>
              </label>
              <div className="relative">
                <Calendar className="input-icon" size={18} />
                <input
                  type="date"
                  name="dateApplied"
                  className="glass-input glass-input-with-icon"
                  value={formData.dateApplied}
                  onChange={handleChange}
                  style={{ colorScheme: 'dark' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.25rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Calendar size={14} /> Follow-up Date
                </span>
              </label>
              <div className="relative">
                <Calendar className="input-icon" size={18} />
                <input
                  type="date"
                  name="followUpDate"
                  className="glass-input glass-input-with-icon"
                  value={formData.followUpDate || ''}
                  onChange={handleChange}
                  style={{ colorScheme: 'dark' }}
                />
              </div>
            </div>
          </div>

          {(formData.status === 'Interview Scheduled' || formData.status === 'Interview Completed') && (
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.25rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Calendar size={14} /> Interview Date & Time
                </span>
              </label>
              <div className="relative">
                <Calendar className="input-icon" size={18} />
                <input
                  type="datetime-local"
                  name="interviewDate"
                  className="glass-input glass-input-with-icon"
                  value={formData.interviewDate || ''}
                  onChange={handleChange}
                  style={{ colorScheme: 'dark' }}
                />
              </div>
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.25rem' }}>Notes</label>
            <div className="relative">
              <FileText className="input-icon" style={{ top: '1.25rem', transform: 'none' }} size={18} />
              <textarea
                name="notes"
                className="glass-input glass-input-with-icon"
                placeholder="Any details to remember..."
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                style={{ resize: 'none', minHeight: '80px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '0.5rem' }}>
            <button
              type="button"
              onClick={onClose}
              style={{ flex: 1, padding: '0.625rem 1rem', borderRadius: '0.5rem', backgroundColor: 'rgb(51 65 85 / 0.5)', color: 'white', fontWeight: 500, border: 'none', cursor: 'pointer', transition: 'background-color 200ms' }}
              onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgb(51 65 85)'}
              onMouseOut={e => e.currentTarget.style.backgroundColor = 'rgb(51 65 85 / 0.5)'}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="glass-button"
              style={{ flex: 1, padding: '0.625rem 1rem' }}
            >
              {loading ? 'Saving...' : job ? 'Update Job' : 'Save Job'}
            </button>
          </div>
        </form>
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default JobModal;
