import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Building2, FileQuestion, Plus, Trash2, Database } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('companies');
  const [companies, setCompanies] = useState([]);
  const [questions, setQuestions] = useState([]);
  
  // Forms
  const [newCompany, setNewCompany] = useState({ name: '', industry: '', description: '' });
  const [newQuestion, setNewQuestion] = useState({ companyId: '', role: '', domain: '', category: 'technical', question: '', difficulty: 'Medium', source: 'Manual Entry', expectedAnswer: '' });

  useEffect(() => {
    if (user && !user.isAdmin) {
      navigate('/dashboard');
    } else if (user && user.isAdmin) {
      fetchCompanies();
      fetchQuestions();
    }
  }, [user, navigate]);

  const fetchCompanies = async () => {
    try {
      const res = await api.get('/admin/companies');
      setCompanies(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchQuestions = async () => {
    try {
      const res = await api.get('/admin/questions');
      setQuestions(res.data);
    } catch (err) { console.error(err); }
  };

  const handleAddCompany = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/companies', newCompany);
      setNewCompany({ name: '', industry: '', description: '' });
      fetchCompanies();
    } catch (err) { alert('Failed to add company'); }
  };

  const handleDeleteCompany = async (id) => {
    if(window.confirm('Delete this company and all its questions?')) {
      await api.delete(`/admin/companies/${id}`);
      fetchCompanies();
      fetchQuestions();
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/questions', newQuestion);
      setNewQuestion({ ...newQuestion, question: '', expectedAnswer: '' });
      fetchQuestions();
    } catch (err) { alert('Failed to add question'); }
  };

  const handleDeleteQuestion = async (id) => {
    if(window.confirm('Delete this question?')) {
      await api.delete(`/admin/questions/${id}`);
      fetchQuestions();
    }
  };

  if (!user || !user.isAdmin) return null;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="h-10 w-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
          <Database size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-slate-400">Manage Interview Intelligence Databases</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-[#262626]">
        <button className={`pb-3 px-4 text-sm font-semibold flex items-center gap-2 transition-colors ${activeTab === 'companies' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-white'}`} onClick={() => setActiveTab('companies')}>
          <Building2 size={16} /> Companies Dataset
        </button>
        <button className={`pb-3 px-4 text-sm font-semibold flex items-center gap-2 transition-colors ${activeTab === 'questions' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-slate-400 hover:text-white'}`} onClick={() => setActiveTab('questions')}>
          <FileQuestion size={16} /> Question Bank
        </button>
      </div>

      {activeTab === 'companies' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-[#111113] border-[#262626] lg:col-span-1">
            <CardHeader><CardTitle className="text-white text-lg">Add Company</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleAddCompany} className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400">Company Name</label>
                  <input required value={newCompany.name} onChange={e => setNewCompany({...newCompany, name: e.target.value})} className="w-full bg-[#050505] border border-[#262626] rounded-md px-3 py-2 text-white text-sm" placeholder="e.g., Netflix" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Industry</label>
                  <input value={newCompany.industry} onChange={e => setNewCompany({...newCompany, industry: e.target.value})} className="w-full bg-[#050505] border border-[#262626] rounded-md px-3 py-2 text-white text-sm" placeholder="Technology" />
                </div>
                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-500"><Plus size={16} className="mr-2"/> Add Company</Button>
              </form>
            </CardContent>
          </Card>
          
          <Card className="bg-[#111113] border-[#262626] lg:col-span-2">
            <CardHeader><CardTitle className="text-white text-lg">Supported Companies ({companies.length})</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {companies.map(c => (
                  <div key={c._id} className="bg-[#050505] border border-[#262626] p-3 rounded-lg flex justify-between items-center group">
                    <div>
                      <div className="text-sm font-bold text-white">{c.name}</div>
                      <div className="text-xs text-slate-500">{c.industry}</div>
                    </div>
                    <button onClick={() => handleDeleteCompany(c._id)} className="text-slate-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14}/></button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'questions' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-[#111113] border-[#262626] lg:col-span-1">
            <CardHeader><CardTitle className="text-white text-lg">Add Question</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleAddQuestion} className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400">Target Company</label>
                  <select required value={newQuestion.companyId} onChange={e => setNewQuestion({...newQuestion, companyId: e.target.value})} className="w-full bg-[#050505] border border-[#262626] rounded-md px-3 py-2 text-white text-sm">
                    <option value="">Select Company</option>
                    {companies.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-slate-400">Role</label>
                    <input required value={newQuestion.role} onChange={e => setNewQuestion({...newQuestion, role: e.target.value})} className="w-full bg-[#050505] border border-[#262626] rounded-md px-3 py-2 text-white text-sm" placeholder="Software Engineer" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Category</label>
                    <select required value={newQuestion.category} onChange={e => setNewQuestion({...newQuestion, category: e.target.value})} className="w-full bg-[#050505] border border-[#262626] rounded-md px-3 py-2 text-white text-sm">
                      <option value="technical">Technical</option>
                      <option value="coding">Coding</option>
                      <option value="systemDesign">System Design</option>
                      <option value="behavioral">Behavioral</option>
                      <option value="hr">HR</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Question</label>
                  <textarea required value={newQuestion.question} onChange={e => setNewQuestion({...newQuestion, question: e.target.value})} className="w-full bg-[#050505] border border-[#262626] rounded-md px-3 py-2 text-white text-sm h-20" />
                </div>
                <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-500"><Plus size={16} className="mr-2"/> Add Question</Button>
              </form>
            </CardContent>
          </Card>

          <Card className="bg-[#111113] border-[#262626] lg:col-span-2">
            <CardHeader><CardTitle className="text-white text-lg">Question Bank ({questions.length})</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                {questions.map(q => (
                  <div key={q._id} className="bg-[#050505] border border-[#262626] p-4 rounded-lg relative group">
                    <button onClick={() => handleDeleteQuestion(q._id)} className="absolute top-3 right-3 text-slate-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14}/></button>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-bold text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded">{q.companyId?.name}</span>
                      <span className="text-xs text-slate-400">{q.role} • {q.category}</span>
                    </div>
                    <p className="text-sm text-white mb-2">{q.question}</p>
                    {q.expectedAnswer && <p className="text-xs text-emerald-400 border-l-2 border-emerald-500/30 pl-2">Hint: {q.expectedAnswer}</p>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
