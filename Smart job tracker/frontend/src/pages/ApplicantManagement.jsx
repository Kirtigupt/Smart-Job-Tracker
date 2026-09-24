import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, User, FileText, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';

const ApplicantManagement = () => {
  const { id } = useParams();
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchApplicants = async () => {
    try {
      const res = await api.get(`/recruiter/jobs/${id}/applicants`);
      setApplicants(res.data.data);
    } catch (err) {
      setError('Failed to load applicants');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
    // eslint-disable-next-line
  }, [id]);

  const updateStatus = async (appId, newStatus) => {
    try {
      await api.put(`/recruiter/applications/${appId}/status`, { status: newStatus });
      setApplicants(applicants.map(app => 
        app._id === appId ? { ...app, status: newStatus } : app
      ));
    } catch (err) {
      alert('Error updating status');
      console.error(err);
    }
  };

  if (loading) return <div className="p-8 text-white">Loading...</div>;
  if (error) return <div className="text-red-400 p-8">{error}</div>;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link to="/recruiter/dashboard" className="p-2 hover:bg-[#171717] rounded-full text-[#a3a3a3] transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Applicants</h1>
          <p className="text-[#a3a3a3]">Manage applications for this job</p>
        </div>
      </div>

      <div className="bg-[#171717] rounded-xl border border-[#262626] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0a0a0a] border-b border-[#262626]">
                <th className="p-4 text-sm font-medium text-[#a3a3a3]">Candidate</th>
                <th className="p-4 text-sm font-medium text-[#a3a3a3]">Match Score</th>
                <th className="p-4 text-sm font-medium text-[#a3a3a3]">Applied On</th>
                <th className="p-4 text-sm font-medium text-[#a3a3a3]">Resume</th>
                <th className="p-4 text-sm font-medium text-[#a3a3a3]">Status</th>
                <th className="p-4 text-sm font-medium text-[#a3a3a3] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262626]">
              {applicants.map(app => (
                <tr key={app._id} className="hover:bg-[#1f1f1f] transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">
                        <User size={16} />
                      </div>
                      <div>
                        <div className="text-white font-medium">{app.user?.name || 'Unknown User'}</div>
                        <div className="text-sm text-[#a3a3a3]">{app.user?.email || 'No email'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    {app.matchScore > 0 ? (
                      <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${app.matchScore >= 80 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'}`}>
                        {app.matchScore}% Match
                      </span>
                    ) : (
                      <span className="text-sm text-[#525252]">N/A</span>
                    )}
                  </td>
                  <td className="p-4 text-sm text-[#a3a3a3]">
                    {new Date(app.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    {app.resume?.pdfUrl ? (
                      <a href={app.resume.pdfUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-blue-400 hover:text-blue-300 text-sm font-medium">
                        <FileText size={16} /> View PDF
                      </a>
                    ) : (
                      <span className="text-sm text-[#525252]">No Resume</span>
                    )}
                  </td>
                  <td className="p-4">
                    <select
                      value={app.status}
                      onChange={(e) => updateStatus(app._id, e.target.value)}
                      className={`text-sm bg-transparent border-0 font-medium cursor-pointer focus:ring-0 ${
                        app.status === 'Applied' ? 'text-blue-400' :
                        app.status === 'Interviewing' ? 'text-yellow-400' :
                        app.status === 'Offer' ? 'text-emerald-400' :
                        'text-red-400'
                      }`}
                    >
                      <option value="Applied" className="text-black">Applied</option>
                      <option value="Interviewing" className="text-black">Interviewing</option>
                      <option value="Offer" className="text-black">Offer</option>
                      <option value="Rejected" className="text-black">Rejected</option>
                    </select>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Button onClick={() => updateStatus(app._id, 'Interviewing')} variant="outline" className="p-2 border-[#262626] text-blue-400 hover:bg-blue-500/10" title="Move to Interview">
                        <CheckCircle size={16} />
                      </Button>
                      <Button onClick={() => updateStatus(app._id, 'Rejected')} variant="outline" className="p-2 border-[#262626] text-red-400 hover:bg-red-500/10" title="Reject">
                        <XCircle size={16} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              
              {applicants.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-[#a3a3a3]">
                    No applications received yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ApplicantManagement;
