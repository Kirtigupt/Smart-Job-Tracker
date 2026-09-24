import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { CheckCircle2, AlertCircle, RefreshCw, Link as LinkIcon, Database, CheckSquare, XSquare } from 'lucide-react';
import api from '../services/api';

const AdminResources = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [validating, setValidating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchResources = async () => {
    try {
      const { data } = await api.get('/admin/resources');
      setResources(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const handleValidateAll = async () => {
    try {
      setValidating(true);
      await api.post('/admin/resources/validate-all');
      alert("Bulk validation started in the background. Check back in a few minutes.");
    } catch (err) {
      alert("Failed to start validation");
    } finally {
      setValidating(false);
    }
  };

  const handleValidateSingle = async (id) => {
    try {
      const { data } = await api.post(`/admin/resources/${id}/validate`);
      setResources(resources.map(r => r._id === id ? data : r));
    } catch (err) {
      alert("Validation failed");
    }
  };

  const filteredResources = resources.filter(r => 
    r.skillName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.domain.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: resources.length,
    verified: resources.filter(r => r.isVerified).length,
    broken: resources.filter(r => !r.isVerified).length,
    domains: new Set(resources.map(r => r.domain)).size
  };

  if (loading) return <div className="p-8 text-white">Loading Admin Dashboard...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 bg-black min-h-screen text-white">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            Learning Resources DB
          </h1>
          <p className="text-zinc-400 mt-2">Manage curated skills, courses, and validate URLs.</p>
        </div>
        <div className="flex gap-4">
          <Button onClick={handleValidateAll} disabled={validating} className="bg-blue-600 hover:bg-blue-700">
            {validating ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
            Validate All Links
          </Button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-[#111113] border-[#262626]">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-500/20 rounded-lg"><Database className="w-6 h-6 text-blue-400"/></div>
              <div><p className="text-sm text-zinc-400">Total Skills</p><p className="text-2xl font-bold text-white">{stats.total}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#111113] border-[#262626]">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-500/20 rounded-lg"><CheckSquare className="w-6 h-6 text-green-400"/></div>
              <div><p className="text-sm text-zinc-400">Verified Skills</p><p className="text-2xl font-bold text-white">{stats.verified}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#111113] border-[#262626]">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-500/20 rounded-lg"><XSquare className="w-6 h-6 text-red-400"/></div>
              <div><p className="text-sm text-zinc-400">Broken Links</p><p className="text-2xl font-bold text-white">{stats.broken}</p></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mb-6">
        <Input 
          placeholder="Search by skill name or domain..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-[#111113] border-[#262626] text-white w-full md:w-1/3"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.map(resource => (
          <Card key={resource._id} className="bg-[#111113] border-[#262626] flex flex-col">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg text-white">{resource.skillName}</CardTitle>
                  <p className="text-xs text-blue-400 mt-1">{resource.domain}</p>
                </div>
                {resource.isVerified ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-500" />
                )}
              </div>
            </CardHeader>
            <CardContent className="text-sm text-zinc-400 space-y-3 flex-1">
               <div className="flex items-center gap-2">
                  <LinkIcon className="w-4 h-4" />
                  <a href={resource.youtubeCourse} target="_blank" rel="noreferrer" className="truncate hover:text-blue-400 hover:underline">
                    {resource.youtubeCourse || 'No YouTube URL'}
                  </a>
               </div>
               <div className="flex items-center gap-2">
                  <LinkIcon className="w-4 h-4" />
                  <a href={resource.docsUrl} target="_blank" rel="noreferrer" className="truncate hover:text-blue-400 hover:underline">
                    {resource.docsUrl || 'No Docs URL'}
                  </a>
               </div>
               
               {!resource.isVerified && resource.brokenLinks?.length > 0 && (
                 <div className="bg-red-500/10 border border-red-500/20 rounded p-2 mt-2">
                   <p className="text-xs text-red-400 font-medium mb-1">Broken Links Detected:</p>
                   {resource.brokenLinks.map((link, i) => (
                     <p key={i} className="text-xs text-red-300 truncate">{link}</p>
                   ))}
                 </div>
               )}
            </CardContent>
            <div className="p-4 border-t border-[#262626] mt-auto flex justify-between items-center">
              <span className="text-xs text-zinc-500">
                Last checked: {new Date(resource.lastValidated).toLocaleDateString()}
              </span>
              <Button size="sm" variant="outline" className="border-[#3f3f46] hover:bg-[#3f3f46] text-white" onClick={() => handleValidateSingle(resource._id)}>
                Validate
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AdminResources;
