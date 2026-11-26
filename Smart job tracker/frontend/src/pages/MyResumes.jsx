import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FileText, Copy, Trash2, Edit2, Download, Calendar, ExternalLink, Upload } from 'lucide-react';
import api from '../services/api';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

const MyResumes = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchResumes = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/resume/history');
      setResumes(data.data || []);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Failed to fetch resumes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleDuplicate = async (id) => {
    try {
      await api.post(`/resume/${id}/duplicate`);
      fetchResumes();
    } catch (err) {
      console.error('Failed to duplicate:', err);
      alert('Failed to duplicate resume.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resume? This cannot be undone.')) return;
    try {
      await api.delete(`/resume/${id}`);
      fetchResumes();
    } catch (err) {
      console.error('Failed to delete:', err);
      alert('Failed to delete resume.');
    }
  };

  const handleEdit = (id) => {
    navigate(`/resume-editor/${id}`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">My Resumes</h1>
          <p className="text-gray-400">Manage, view, and edit your saved resumes.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => navigate('/resume')} className="border-[#333] text-gray-300 hover:text-white hover:bg-[#1f1f1f]">
            <Upload className="w-4 h-4 mr-2" /> Upload & Analyze
          </Button>
          <Button onClick={() => navigate('/resume-builder?new=true')} className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="w-5 h-5 mr-2" /> Create New Resume
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {resumes.length === 0 && !error ? (
        <div className="text-center py-20 bg-[#111111] rounded-2xl border border-[#262626]">
          <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-white mb-2">No resumes yet</h3>
          <p className="text-gray-400 mb-6">Create your first ATS-friendly resume or upload an existing file to get started.</p>
          <div className="flex items-center justify-center gap-4">
            <Button onClick={() => navigate('/resume-builder?new=true')} className="bg-emerald-600 hover:bg-emerald-700">
              Start Building
            </Button>
            <Button variant="outline" onClick={() => navigate('/resume')} className="border-[#333] text-gray-300 hover:text-white hover:bg-[#1f1f1f]">
              <Upload className="w-4 h-4 mr-2" /> Upload Resume
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resumes.map((resume) => (
            <Card 
              key={resume._id} 
              className="bg-[#111111] border-[#262626] hover:border-emerald-500/50 transition-colors group flex flex-col cursor-pointer"
              onClick={() => handleEdit(resume._id)}
            >
              <CardHeader className="pb-3 flex-1">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="outline" className="bg-[#1a1a1a] text-gray-300 border-[#333]">
                    {resume.template ? resume.template.charAt(0).toUpperCase() + resume.template.slice(1) : 'Standard'}
                  </Badge>
                  {resume.score > 0 && (
                    <Badge className={resume.score >= 80 ? 'bg-emerald-500/20 text-emerald-400' : resume.score >= 60 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}>
                      ATS Score: {resume.score}
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-xl text-white truncate" title={resume.fileName || 'Untitled Resume'}>
                  {resume.fileName || 'Untitled Resume'}
                </CardTitle>
                <div className="flex items-center text-sm text-gray-500 mt-2">
                  <Calendar className="w-4 h-4 mr-1.5" />
                  Edited {new Date(resume.updatedAt).toLocaleDateString()}
                </div>
              </CardHeader>
              
              <CardContent className="pb-4">
                <p className="text-sm text-gray-400 truncate">
                  Role: {resume.personalInfo?.title || 'Not specified'}
                </p>
                <p className="text-sm text-gray-400 truncate">
                  Targeting: {resume.personalInfo?.company || 'General'}
                </p>
              </CardContent>

              <CardFooter className="pt-4 border-t border-[#262626] grid grid-cols-4 gap-2">
                <Button variant="ghost" size="sm" onClick={() => handleEdit(resume._id)} className="col-span-2 justify-center text-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/10">
                  <Edit2 className="w-4 h-4 mr-2" /> Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleDuplicate(resume._id); }} className="justify-center text-gray-400 hover:text-white" title="Duplicate">
                  <Copy className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleDelete(resume._id); }} className="justify-center text-red-500/70 hover:text-red-500 hover:bg-red-500/10" title="Delete">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyResumes;
