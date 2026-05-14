import { useState, useRef, useEffect } from 'react';
import { 
  FileText, UploadCloud, AlertTriangle, Search, 
  Lightbulb, ClipboardList, Zap, CheckCircle, RotateCcw, Bot,
  XCircle, AlertCircle, BarChart2, ListChecks, Layout, File, Code,
  History, TrendingUp, GitCompare, Trash2, Calendar, ArrowRight,
  Target, Award, Sparkles, ShieldCheck
} from 'lucide-react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, 
  BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Cell,
  LineChart, Line
} from 'recharts';
import api from '../services/api';
import LearningRecommendations from '../components/LearningRecommendations';

const ResumeUpload = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState('');
  const [htmlPreview, setHtmlPreview] = useState(null);
  const [parsedText, setParsedText] = useState('');
  const [previewUrl, setPreviewUrl] = useState(null);
  
  // Navigation tabs
  const [activeTab, setActiveTab] = useState('feedback'); // sub-tab within analysis view
  const [mainTab, setMainTab] = useState('analyzer'); // 'analyzer' vs 'history'
  
  const [dragOver, setDragOver] = useState(false);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  
  // For comparison tool
  const [compareVersionA, setCompareVersionA] = useState(null);
  const [compareVersionB, setCompareVersionB] = useState(null);
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchHistoryAndRestoreLatest();
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const fetchHistoryAndRestoreLatest = async () => {
    setLoadingHistory(true);
    try {
      const res = await api.get('/resume/history');
      if (res.data?.success && res.data?.data) {
        const hist = res.data.data;
        setHistory(hist);
        
        // Automatically restore the latest version if no file/feedback is currently active
        if (hist.length > 0) {
          const latest = hist[0]; // since backend sorts by version: -1
          
          setFeedback((prevFeedback) => {
            // Restore only if user hasn't already analyzed a fresh session
            if (!prevFeedback) {
              setFile({
                name: latest.fileName || 'restored_resume.pdf',
                size: 0, 
                isRestored: true,
                _id: latest._id
              });
              setParsedText(latest.parsedText || '');
              return {
                score: latest.score,
                breakdown: latest.breakdown,
                sectionAnalysis: latest.sectionAnalysis,
                skillsGap: latest.skillsGap,
                matchedSkills: latest.matchedSkills,
                suggestions: latest.suggestions,
                version: latest.version,
                _id: latest._id,
                createdAt: latest.createdAt,
                isRestored: true
              };
            }
            return prevFeedback;
          });

          // Set default versions for side-by-side comparison
          if (hist.length >= 2) {
            setCompareVersionA(hist[1]); // previous version baseline
            setCompareVersionB(hist[0]); // latest version target
          } else if (hist.length === 1) {
            setCompareVersionA(hist[0]);
            setCompareVersionB(hist[0]);
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch resume history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    validateAndSet(selected);
  };

  const validateAndSet = (selected) => {
    if (!selected) return;
    const isDocx = selected.name.toLowerCase().endsWith('.docx') || selected.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    if (selected.type !== 'application/pdf' && !isDocx) {
      setError('Only PDF and DOCX files are supported. Please upload a valid resume file.');
      setFile(null);
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError('File is too large. Maximum size is 5MB.');
      setFile(null);
      return;
    }
    setFile(selected);
    setError('');
    setFeedback(null);
    setHtmlPreview(null);
    setParsedText('');
    setActiveTab('feedback');
    
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (!isDocx) {
      setPreviewUrl(URL.createObjectURL(selected));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleDragOver = (e) => { e.preventDefault(); setDragOver(true); };
  const handleDragLeave = () => setDragOver(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    validateAndSet(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!file || loading) return;
    setLoading(true);
    setError('');
    setFeedback(null);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await api.post('/resume/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });
      if (res.data.success && res.data.feedback) {
        const resultFeedback = res.data.feedback;
        // Inject saved DB details if returned
        if (res.data.resume) {
          resultFeedback._id = res.data.resume._id;
          resultFeedback.version = res.data.resume.version;
          resultFeedback.createdAt = res.data.resume.createdAt;
          setFile(prev => ({ ...prev, _id: res.data.resume._id }));
        }
        
        setFeedback(resultFeedback);
        setHtmlPreview(res.data.htmlPreview || null);
        setParsedText(res.data.parsedText || '');
        setActiveTab('feedback');
        
        // Refresh version history timeline silently to reflect the new version instantly
        fetchHistoryAndRestoreLatest();
      } else {
        setError('Received an unexpected response. Please try again.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Error analyzing resume. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVersion = async (id, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm('Are you sure you want to permanently delete this saved resume version from history?')) return;
    
    try {
      const res = await api.delete(`/resume/${id}`);
      if (res.data?.success) {
        const updatedHist = history.filter(item => item._id !== id);
        setHistory(updatedHist);
        
        // If active analyzer feedback matches the deleted version, restore next latest or clear
        if (feedback && feedback._id === id) {
          if (updatedHist.length > 0) {
            restoreVersion(updatedHist[0]);
          } else {
            handleResetActive();
          }
        }

        // Adjust comparisons if needed
        if (compareVersionA?._id === id) setCompareVersionA(updatedHist[0] || null);
        if (compareVersionB?._id === id) setCompareVersionB(updatedHist[0] || null);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete version record.');
    }
  };

  const restoreVersion = (item) => {
    setFile({
      name: item.fileName || 'restored_resume.pdf',
      size: 0,
      isRestored: true,
      _id: item._id
    });
    setFeedback({
      score: item.score,
      breakdown: item.breakdown,
      sectionAnalysis: item.sectionAnalysis,
      skillsGap: item.skillsGap,
      matchedSkills: item.matchedSkills,
      suggestions: item.suggestions,
      version: item.version,
      _id: item._id,
      createdAt: item.createdAt,
      isRestored: true
    });
    setParsedText(item.parsedText || '');
    setHtmlPreview(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setActiveTab('feedback');
    setMainTab('analyzer');
  };

  const handleResetActive = () => {
    setFile(null);
    setFeedback(null);
    setError('');
    setHtmlPreview(null);
    setParsedText('');
    setActiveTab('feedback');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const scoreColor = feedback
    ? feedback.score >= 80 ? '#10b981'
    : feedback.score >= 60 ? '#f59e0b'
    : '#ef4444'
    : '#3b82f6';

  const scoreLabel = feedback
    ? feedback.score >= 80 ? 'Excellent'
    : feedback.score >= 60 ? 'Good'
    : 'Needs Work'
    : '';

  const circumference = 2 * Math.PI * 52;
  const strokeDash = feedback ? (feedback.score / 100) * circumference : 0;

  // Prepare chart data for line progression chart (v1 -> latest)
  const chartData = [...history].reverse().map(h => ({
    versionLabel: `v${h.version}`,
    score: h.score,
    fileName: h.fileName,
    date: new Date(h.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  }));

  return (
    <div style={{ padding: '2rem', maxWidth: '1150px', margin: '0 auto' }}>
      {/* Top Header & Navigation View Toggle */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.875rem', fontWeight: 700, color: 'white', margin: 0 }}>
            <Bot size={32} className="text-blue-400" /> AI Resume Tracker & Versions
          </h1>
          <p style={{ color: '#94a3b8', marginTop: '0.5rem', fontSize: '0.95rem', margin: 0 }}>
            Upload resumes, unlock ATS match scoring, persist progress globally, and track version improvement.
          </p>
        </div>

        {/* Premium Toggle Navigation */}
        <div style={{ display: 'flex', background: 'rgba(30, 41, 59, 0.6)', padding: '0.35rem', borderRadius: '0.75rem', border: '1px solid #334155' }}>
          <button
            onClick={() => setMainTab('analyzer')}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.625rem 1.25rem', borderRadius: '0.5rem',
              border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem',
              background: mainTab === 'analyzer' ? '#3b82f6' : 'transparent',
              color: mainTab === 'analyzer' ? 'white' : '#94a3b8',
              transition: 'all 0.2s'
            }}
          >
            <Search size={16} /> Active Analyzer
          </button>
          <button
            onClick={() => setMainTab('history')}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.625rem 1.25rem', borderRadius: '0.5rem',
              border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem',
              background: mainTab === 'history' ? '#3b82f6' : 'transparent',
              color: mainTab === 'history' ? 'white' : '#94a3b8',
              transition: 'all 0.2s'
            }}
          >
            <History size={16} /> Version History
            {history.length > 0 && (
              <span style={{ background: mainTab === 'history' ? 'rgba(255,255,255,0.2)' : '#334155', color: mainTab === 'history' ? 'white' : '#cbd5e1', padding: '0.1rem 0.4rem', borderRadius: '1rem', fontSize: '0.7rem' }}>
                {history.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ─── TAB 1: ACTIVE ANALYZER VIEW ─── */}
      {mainTab === 'analyzer' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }} className="resume-grid">
          {/* LEFT PANEL: Upload & Action Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Persistence Sub-header Notice */}
            {feedback?.isRestored && (
              <div style={{
                padding: '0.625rem 1rem', borderRadius: '0.5rem',
                backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)',
                color: '#34d399', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem'
              }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                Successfully restored latest version from your saved history.
              </div>
            )}

            {/* Drop Zone */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => !file && fileInputRef.current.click()}
              className="glass-card"
              style={{
                border: `2px dashed ${dragOver ? '#3b82f6' : file ? '#10b981' : '#334155'}`,
                textAlign: 'center',
                padding: '3rem 2rem',
                cursor: file ? 'default' : 'pointer',
                transition: 'all 0.2s',
                backgroundColor: dragOver ? 'rgb(59 130 246 / 0.05)' : file ? 'rgb(16 185 129 / 0.05)' : '',
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />

              {file ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
                    <FileText size={48} className="text-emerald-400" />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    <p style={{ color: '#10b981', fontWeight: 600, fontSize: '1rem', margin: 0 }}>{file.name}</p>
                    {feedback?.version && (
                      <span style={{ background: '#10b981', color: '#0f172a', padding: '0.1rem 0.4rem', borderRadius: '0.25rem', fontSize: '0.7rem', fontWeight: 700 }}>
                        v{feedback.version}
                      </span>
                    )}
                  </div>
                  <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                    {file.size ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Restored from cloud history'}
                  </p>
                  
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem' }}>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleResetActive(); }}
                      style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', textDecoration: 'underline' }}
                    >
                      Clear selection
                    </button>
                    {file._id && (
                      <button
                        onClick={(e) => handleDeleteVersion(file._id, e)}
                        style={{ color: '#f87171', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                      >
                        <Trash2 size={14} /> Delete Version
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
                    <UploadCloud size={48} className="text-blue-400" />
                  </div>
                  <p style={{ color: 'white', fontWeight: 600, fontSize: '1.1rem', margin: 0 }}>
                    Drag & drop your resume here
                  </p>
                  <p style={{ color: '#64748b', fontSize: '0.875rem', margin: '0.5rem 0 1.5rem' }}>
                    PDF and DOCX files · Max 5MB
                  </p>
                  <button className="glass-button" style={{ pointerEvents: 'auto' }}>
                    Browse Files
                  </button>
                </div>
              )}
            </div>

            {/* Error box */}
            {error && (
              <div style={{
                padding: '0.875rem 1rem', borderRadius: '0.625rem',
                backgroundColor: 'rgb(239 68 68 / 0.1)', border: '1px solid rgb(239 68 68 / 0.3)',
                color: '#fca5a5', fontSize: '0.875rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start',
              }}>
                <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                {error}
              </div>
            )}

            {/* Analyze Button */}
            <button
              onClick={handleUpload}
              disabled={!file || loading || file?.isRestored}
              className="glass-button"
              style={{
                width: '100%', padding: '1rem', fontSize: '1rem', fontWeight: 600,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                opacity: (!file || loading || file?.isRestored) ? 0.5 : 1,
                cursor: (!file || loading || file?.isRestored) ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? (
                <>
                  <svg style={{ animation: 'spin 1s linear infinite', width: '20px', height: '20px' }} viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25" />
                    <path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" opacity="0.75" />
                  </svg>
                  Analyzing Resume...
                </>
              ) : file?.isRestored ? (
                <> <CheckCircle size={18} /> Analysis Restored Successfully</>
              ) : (
                <> <Search size={18} /> Analyze with AI</>
              )}
            </button>

            {/* Tips Card */}
            <div className="glass-card" style={{ padding: '1rem 1.25rem', borderLeft: '3px solid #3b82f6' }}>
              <p style={{ color: '#60a5fa', fontWeight: 600, fontSize: '0.875rem', margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Lightbulb size={16} /> Tips for best results
              </p>
              <ul style={{ margin: 0, padding: '0 0 0 1.1rem', color: '#94a3b8', fontSize: '0.8rem', lineHeight: '1.7' }}>
                <li>Use a text-based PDF (not a scanned image)</li>
                <li>Tailor bullet points using measurable success metrics</li>
                <li>Your uploads are automatically tracked as iterative versions</li>
              </ul>
            </div>

            {/* Left-Side Balancing Panels (Rendered when feedback is available) */}
            {feedback && (
              <>
                {/* Resume Score Card */}
                <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '3px solid #10b981' }}>
                  <h3 style={{ color: 'white', fontSize: '1rem', fontWeight: 600, margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Award size={18} className="text-emerald-400" /> ATS Match Percentage
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: '#cbd5e1', fontSize: '0.875rem', fontWeight: 500 }}>Overall Match</span>
                    <span style={{ color: scoreColor, fontSize: '1.1rem', fontWeight: 700 }}>{feedback.score}%</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: '#334155', borderRadius: '4px', overflow: 'hidden', marginBottom: '1rem' }}>
                    <div style={{ width: `${feedback.score}%`, height: '100%', backgroundColor: scoreColor, transition: 'width 1s ease-in-out' }} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid #334155' }}>
                    <div>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase' }}>ATS Status</span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: feedback.score >= 70 ? '#34d399' : '#f87171' }}>
                        {feedback.score >= 70 ? 'Optimized' : 'Action Required'}
                      </span>
                    </div>
                    <div>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase' }}>Readability</span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#60a5fa' }}>High</span>
                    </div>
                  </div>
                </div>

                {/* Quick Summary */}
                <div className="glass-card" style={{ padding: '1.25rem' }}>
                  <h3 style={{ color: 'white', fontSize: '1rem', fontWeight: 600, margin: '0 0 0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Sparkles size={18} className="text-amber-400" /> Quick Summary
                  </h3>
                  <p style={{ color: '#cbd5e1', fontSize: '0.85rem', lineHeight: 1.6, margin: 0 }}>
                    {feedback.score >= 80 
                      ? "Outstanding resume structure. Your keywords and experience align strongly with industry standard parsing patterns."
                      : feedback.score >= 60
                      ? "Solid foundation with good formatting rigor. Addressing key missing skills and metrics will significantly improve shortlisting chances."
                      : "Crucial keyword gaps detected. Reformat job bullet points to include measurable metrics and highly-weighted skills."}
                  </p>
                </div>

                {/* Missing Skills Checklist */}
                {feedback?.skillsGap && feedback.skillsGap.length > 0 && (
                  <div className="glass-card" style={{ padding: '1.25rem' }}>
                    <h3 style={{ color: 'white', fontSize: '1rem', fontWeight: 600, margin: '0 0 0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Target size={18} className="text-red-400" /> Missing Skills Checklist
                    </h3>
                    <p style={{ color: '#94a3b8', fontSize: '0.75rem', margin: '0 0 0.75rem' }}>
                      Highly weighted keywords absent from your document:
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {feedback.skillsGap.slice(0, 8).map((s, idx) => {
                        const skillName = s.skill?.name || s.skill || s;
                        return (
                          <span 
                            key={idx} 
                            style={{ 
                              display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                              backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5',
                              border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.2rem 0.5rem',
                              borderRadius: '0.375rem', fontSize: '0.75rem'
                            }}
                          >
                            <span style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: '#ef4444' }} />
                            {skillName}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Top AI Suggestion */}
                {feedback?.suggestions && feedback.suggestions.length > 0 && (
                  <div className="glass-card" style={{ padding: '1.25rem', backgroundColor: 'rgba(59, 130, 246, 0.08)', borderColor: 'rgba(59, 130, 246, 0.2)' }}>
                    <h3 style={{ color: '#60a5fa', fontSize: '0.9rem', fontWeight: 600, margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <ShieldCheck size={16} /> Top AI Suggestion
                    </h3>
                    <p style={{ color: '#e2e8f0', fontSize: '0.825rem', lineHeight: 1.5, margin: 0, fontStyle: 'italic' }}>
                      "{feedback.suggestions[0]}"
                    </p>
                  </div>
                )}

                {/* Personalized Learning Pathways Component */}
                <LearningRecommendations />
              </>
            )}
          </div>

          {/* RIGHT PANEL: Feedback Output Views */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Loading State */}
            {loading && (
              <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem', color: '#94a3b8' }}>
                <div style={{
                  width: '64px', height: '64px', margin: '0 auto 1rem',
                  borderRadius: '50%', border: '4px solid rgb(59 130 246 / 0.2)',
                  borderTopColor: '#3b82f6', animation: 'spin 0.8s linear infinite',
                }} />
                <p style={{ fontWeight: 500, color: 'white', margin: '0 0 0.5rem' }}>Analyzing your resume...</p>
                <p style={{ fontSize: '0.875rem', margin: 0 }}>Extracting formatting structure and running matching models</p>
              </div>
            )}

            {/* Empty State */}
            {!loading && !feedback && (
              <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem', color: '#475569', minHeight: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <ClipboardList size={64} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <p style={{ fontSize: '1rem', margin: 0, color: '#64748b' }}>Upload a resume to instantly review score benchmarks</p>
              </div>
            )}

            {/* Render Output Tabs */}
            {!loading && feedback && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Sub-tab Switcher */}
                <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem' }}>
                  <button 
                    onClick={() => setActiveTab('feedback')}
                    style={{ background: 'none', border: 'none', padding: '0.5rem 1rem', cursor: 'pointer', color: activeTab === 'feedback' ? '#60a5fa' : '#94a3b8', borderBottom: activeTab === 'feedback' ? '2px solid #3b82f6' : 'none', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  ><BarChart2 size={16} /> Analysis</button>
                  
                  {(previewUrl || htmlPreview) && (
                    <button 
                      onClick={() => setActiveTab('preview')}
                      style={{ background: 'none', border: 'none', padding: '0.5rem 1rem', cursor: 'pointer', color: activeTab === 'preview' ? '#60a5fa' : '#94a3b8', borderBottom: activeTab === 'preview' ? '2px solid #3b82f6' : 'none', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    ><Layout size={16} /> Document Preview</button>
                  )}
                  
                  {parsedText && (
                    <button 
                      onClick={() => setActiveTab('text')}
                      style={{ background: 'none', border: 'none', padding: '0.5rem 1rem', cursor: 'pointer', color: activeTab === 'text' ? '#60a5fa' : '#94a3b8', borderBottom: activeTab === 'text' ? '2px solid #3b82f6' : 'none', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    ><Code size={16} /> Parsed Text</button>
                  )}
                </div>

                {activeTab === 'preview' && (
                  <div className="glass-card" style={{ height: '600px', overflow: 'hidden', padding: 0 }}>
                    {previewUrl ? (
                      <iframe src={previewUrl} style={{ width: '100%', height: '100%', border: 'none' }} title="Resume Preview" />
                    ) : htmlPreview ? (
                      <div style={{ padding: '2rem', height: '100%', overflowY: 'auto', backgroundColor: 'white', color: 'black' }} dangerouslySetInnerHTML={{ __html: htmlPreview }} />
                    ) : null}
                  </div>
                )}

                {activeTab === 'text' && (
                  <div className="glass-card" style={{ height: '600px', overflowY: 'auto', whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.875rem', color: '#cbd5e1' }}>
                    {parsedText}
                  </div>
                )}

                {activeTab === 'feedback' && (
                  <>
                    {/* Score Overview Box */}
                    <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                      <div style={{ position: 'relative', width: '120px', height: '120px', flexShrink: 0 }}>
                        <svg width="120" height="120" viewBox="0 0 120 120">
                          <circle cx="60" cy="60" r="52" fill="none" stroke="rgb(51 65 85)" strokeWidth="8" />
                          <circle
                            cx="60" cy="60" r="52" fill="none"
                            stroke={scoreColor} strokeWidth="8" strokeLinecap="round"
                            strokeDasharray={`${strokeDash} ${circumference}`}
                            strokeDashoffset={circumference * 0.25}
                            style={{ transition: 'stroke-dasharray 1s ease-in-out', filter: `drop-shadow(0 0 8px ${scoreColor}66)` }}
                          />
                        </svg>
                        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                          <span style={{ fontSize: '1.75rem', fontWeight: 800, color: scoreColor, lineHeight: 1 }}>{feedback.score}</span>
                          <span style={{ fontSize: '0.65rem', color: '#94a3b8', marginTop: '2px' }}>/100</span>
                        </div>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <p style={{ color: '#94a3b8', fontSize: '0.8rem', margin: '0 0 0.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>ATS Resume Score</p>
                          {feedback.version && (
                            <span style={{ background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', fontSize: '0.65rem', fontWeight: 700, padding: '0.05rem 0.35rem', borderRadius: '0.25rem' }}>
                              VERSION {feedback.version}
                            </span>
                          )}
                        </div>
                        <h2 style={{ color: scoreColor, fontSize: '1.5rem', fontWeight: 700, margin: '0 0 0.5rem' }}>{scoreLabel}</h2>
                        <p style={{ color: '#64748b', fontSize: '0.8rem', margin: 0, lineHeight: 1.5 }}>Based on ATS system rules, format readability, and keyword density</p>
                      </div>
                    </div>

                    {/* Score Breakdown Radar Chart */}
                    {feedback.breakdown && (
                      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <h3 style={{ color: 'white', fontSize: '1rem', fontWeight: 600, margin: '0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <BarChart2 size={18} className="text-blue-400" /> ATS Category Breakdown
                        </h3>
                        <div style={{ height: '250px' }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart outerRadius="70%" data={[
                              { subject: 'Skills', score: feedback.breakdown.skillsMatch, fullMark: 100 },
                              { subject: 'Keywords', score: feedback.breakdown.keywordOptimization, fullMark: 100 },
                              { subject: 'Experience', score: feedback.breakdown.experienceMatch, fullMark: 100 },
                              { subject: 'Formatting', score: feedback.breakdown.formattingScore, fullMark: 100 }
                            ]}>
                              <PolarGrid stroke="#334155" />
                              <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                              <Radar name="Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} />
                              <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: 'white' }} />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {/* Skill Gap Analysis Chart */}
                    {(feedback.matchedSkills?.length > 0 || feedback.skillsGap?.length > 0) && (
                      <div className="glass-card">
                        <h3 style={{ color: 'white', fontSize: '1rem', fontWeight: 600, margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Zap size={18} className="text-amber-400" /> Skill Identification & Gaps
                        </h3>
                        <div style={{ height: '300px' }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <RechartsBarChart
                              data={[
                                ...(feedback.matchedSkills || []).map(s => ({ name: s.skill?.name || s.skill || s, score: s.importance || 5, status: 'Matched' })),
                                ...(feedback.skillsGap || []).map(s => ({ name: s.skill?.name || s.skill || s, score: s.importance || 8, status: 'Missing' }))
                              ].sort((a, b) => b.score - a.score)}
                              layout="vertical"
                              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" />
                              <XAxis type="number" domain={[0, 10]} hide />
                              <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={12} width={100} axisLine={false} tickLine={false} />
                              <RechartsTooltip 
                                formatter={(value, name, props) => [props.payload.status, 'Status']}
                                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: 'white' }}
                              />
                              <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={15}>
                                {[
                                  ...(feedback.matchedSkills || []).map(s => ({ name: s.skill?.name || s.skill || s, score: s.importance || 5, status: 'Matched' })),
                                  ...(feedback.skillsGap || []).map(s => ({ name: s.skill?.name || s.skill || s, score: s.importance || 8, status: 'Missing' }))
                                ].sort((a, b) => b.score - a.score).map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.status === 'Matched' ? '#10b981' : '#ef4444'} />
                                ))}
                              </Bar>
                            </RechartsBarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {/* Section Analysis Cards */}
                    {feedback.sectionAnalysis && feedback.sectionAnalysis.length > 0 && (
                      <div className="glass-card">
                        <h3 style={{ color: 'white', fontSize: '1rem', fontWeight: 600, margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <ListChecks size={18} className="text-purple-400" /> Structure Inspection
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                          {feedback.sectionAnalysis.map((section, idx) => {
                            const isGood = section.status === 'Good';
                            const isWeak = section.status === 'Weak';
                            const Icon = isGood ? CheckCircle : isWeak ? AlertCircle : XCircle;
                            const colorClass = isGood ? 'text-emerald-500' : isWeak ? 'text-amber-500' : 'text-red-500';
                            const bgClass = isGood ? 'rgb(16 185 129 / 0.1)' : isWeak ? 'rgb(245 158 11 / 0.1)' : 'rgb(239 68 68 / 0.1)';
                            const borderClass = isGood ? 'rgb(16 185 129 / 0.2)' : isWeak ? 'rgb(245 158 11 / 0.2)' : 'rgb(239 68 68 / 0.2)';
                            
                            return (
                              <div key={idx} style={{ 
                                display: 'flex', alignItems: 'flex-start', gap: '0.75rem', 
                                padding: '0.75rem', borderRadius: '0.5rem',
                                backgroundColor: bgClass, border: `1px solid ${borderClass}`
                              }}>
                                <Icon size={18} className={colorClass} style={{ flexShrink: 0, marginTop: '2px' }} />
                                <div>
                                  <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 600, color: 'white' }}>{section.section}</p>
                                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.5 }}>{section.comment}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Actionable Suggestions */}
                    <div className="glass-card">
                      <h3 style={{ color: 'white', fontSize: '1rem', fontWeight: 600, margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Lightbulb size={18} className="text-blue-400" /> Strategic Suggestions
                      </h3>
                      <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {(feedback.suggestions || []).map((s, i) => (
                          <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem' }}>
                            <CheckCircle size={16} className="text-emerald-500" style={{ flexShrink: 0, marginTop: '2px' }} />
                            <span style={{ color: '#cbd5e1', fontSize: '0.875rem', lineHeight: 1.6 }}>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Reset/Analyze another button */}
                    <button
                      onClick={handleResetActive}
                      style={{
                        background: 'none', border: '1px solid #334155', color: '#94a3b8',
                        padding: '0.625rem', borderRadius: '0.5rem', cursor: 'pointer',
                        fontSize: '0.875rem', transition: 'all 0.2s', width: '100%',
                      }}
                      onMouseOver={e => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.color = '#60a5fa'; }}
                      onMouseOut={e => { e.currentTarget.style.borderColor = '#334155'; e.currentTarget.style.color = '#94a3b8'; }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                        <RotateCcw size={16} /> Load Fresh Document for Review
                      </span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── TAB 2: VERSION HISTORY & PROGRESSION VIEW ─── */}
      {mainTab === 'history' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Trend chart */}
          {history.length > 1 && (
            <div className="glass-card">
              <h3 style={{ color: 'white', fontSize: '1.1rem', fontWeight: 600, margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <TrendingUp size={18} className="text-emerald-400" /> Score Progression Across Versions
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.5rem', margin: 0 }}>
                Visualize score enhancements across iterative edits and resume custom updates.
              </p>
              
              <div style={{ height: '260px', marginTop: '1.5rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="versionLabel" stroke="#94a3b8" fontSize={12} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: 'white', borderRadius: '0.5rem' }}
                      labelFormatter={(label, payloads) => {
                        const p = payloads?.[0]?.payload;
                        return p ? `${label} - ${p.fileName} (${p.date})` : label;
                      }}
                    />
                    <Line 
                      type="monotone" dataKey="score" stroke="#10b981" strokeWidth={3} 
                      dot={{ r: 5, fill: '#10b981', stroke: '#0f172a', strokeWidth: 2 }} 
                      activeDot={{ r: 8, fill: '#3b82f6', stroke: '#fff' }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Comparison panel */}
          <div className="glass-card">
            <h3 style={{ color: 'white', fontSize: '1.1rem', fontWeight: 600, margin: '0 0 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <GitCompare size={18} className="text-purple-400" /> Interactive Side-by-Side Comparison
            </h3>

            {history.length === 0 ? (
              <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>No history records detected yet. Please upload files to track iterative revisions.</p>
            ) : (
              <div>
                {/* selectors */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.5rem', fontWeight: 600 }}>VERSION BASELINE (A)</label>
                    <select
                      className="glass-input"
                      value={compareVersionA?._id || ''}
                      onChange={(e) => {
                        const found = history.find(h => h._id === e.target.value);
                        if (found) setCompareVersionA(found);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      {history.map(h => (
                        <option key={h._id} value={h._id} style={{ backgroundColor: '#1e293b', color: 'white' }}>
                          Version {h.version}: {h.fileName} ({h.score}/100)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.5rem', fontWeight: 600 }}>VERSION TARGET (B)</label>
                    <select
                      className="glass-input"
                      value={compareVersionB?._id || ''}
                      onChange={(e) => {
                        const found = history.find(h => h._id === e.target.value);
                        if (found) setCompareVersionB(found);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      {history.map(h => (
                        <option key={h._id} value={h._id} style={{ backgroundColor: '#1e293b', color: 'white' }}>
                          Version {h.version}: {h.fileName} ({h.score}/100)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* outputs */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  {[compareVersionA, compareVersionB].map((ver, idx) => {
                    if (!ver) return <div key={idx} style={{ color: '#64748b', fontSize: '0.875rem' }}>No version chosen</div>;
                    
                    const scoreColorCmp = ver.score >= 80 ? '#10b981' : ver.score >= 60 ? '#f59e0b' : '#ef4444';
                    
                    return (
                      <div key={idx} style={{ 
                        padding: '1.25rem', borderRadius: '0.75rem', 
                        backgroundColor: 'rgba(15, 23, 42, 0.4)', border: '1px solid #334155',
                        display: 'flex', flexDirection: 'column', gap: '1rem'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', paddingBottom: '0.75rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ background: '#3b82f6', color: 'white', padding: '0.15rem 0.5rem', borderRadius: '0.375rem', fontWeight: 700, fontSize: '0.75rem' }}>
                              v{ver.version}
                            </span>
                            <span style={{ fontWeight: 600, color: 'white', fontSize: '0.9rem' }}>{ver.fileName}</span>
                          </div>
                          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                            {new Date(ver.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        {/* score overview */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <div style={{ 
                            width: '60px', height: '60px', borderRadius: '50%', 
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            border: `3px solid ${scoreColorCmp}`, color: scoreColorCmp,
                            fontWeight: 800, fontSize: '1.25rem', backgroundColor: 'rgba(0,0,0,0.2)'
                          }}>
                            {ver.score}
                          </div>
                          <div>
                            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Overall Rating</div>
                            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: scoreColorCmp }}>
                              {ver.score >= 80 ? 'Excellent' : ver.score >= 60 ? 'Good' : 'Needs Work'}
                            </div>
                          </div>
                        </div>

                        {/* breakdown bars */}
                        {ver.breakdown && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8' }}>METRIC PROGRESSION</div>
                            {[
                              { label: 'Skills Density', val: ver.breakdown.skillsMatch },
                              { label: 'Keywords Matched', val: ver.breakdown.keywordOptimization },
                              { label: 'Experience Depth', val: ver.breakdown.experienceMatch },
                              { label: 'Formatting Rigor', val: ver.breakdown.formattingScore },
                            ].map((b, i) => (
                              <div key={i}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '2px' }}>
                                  <span>{b.label}</span>
                                  <span style={{ fontWeight: 600 }}>{b.val}%</span>
                                </div>
                                <div style={{ width: '100%', height: '4px', backgroundColor: '#334155', borderRadius: '2px', overflow: 'hidden' }}>
                                  <div style={{ width: `${b.val}%`, height: '100%', backgroundColor: b.val >= 80 ? '#10b981' : b.val >= 60 ? '#3b82f6' : '#f59e0b' }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* matched skills tags */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.5rem' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8' }}>IDENTIFIED TECH SUMMARY</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                            {(ver.matchedSkills || []).map((s, i) => (
                              <span key={i} style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '0.15rem 0.4rem', borderRadius: '0.25rem', fontSize: '0.75rem' }}>
                                ✓ {s.skill?.name || s.skill || s}
                              </span>
                            ))}
                            {(ver.skillsGap || []).map((s, i) => (
                              <span key={i} style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '0.15rem 0.4rem', borderRadius: '0.25rem', fontSize: '0.75rem' }}>
                                ✕ {s.skill?.name || s.skill || s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Records grid/list */}
          <div className="glass-card">
            <h3 style={{ color: 'white', fontSize: '1.1rem', fontWeight: 600, margin: '0 0 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <History size={18} className="text-blue-400" /> Completed Version Records
            </h3>

            {history.length === 0 ? (
              <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>No records stored in session backend.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                {history.map((item) => {
                  const isCurrentActive = feedback && feedback._id === item._id;
                  const scoreColorItm = item.score >= 80 ? '#10b981' : item.score >= 60 ? '#f59e0b' : '#ef4444';
                  
                  return (
                    <div key={item._id} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '1rem 1.25rem', borderRadius: '0.75rem',
                      backgroundColor: isCurrentActive ? 'rgba(59, 130, 246, 0.1)' : 'rgba(15, 23, 42, 0.4)',
                      border: `1px solid ${isCurrentActive ? '#3b82f6' : '#334155'}`,
                      transition: 'all 0.2s', gap: '1rem', flexWrap: 'wrap'
                    }}>
                      {/* Left Header */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ 
                          width: '44px', height: '44px', borderRadius: '0.5rem', 
                          backgroundColor: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, fontSize: '0.9rem', flexShrink: 0
                        }}>
                          v{item.version}
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontWeight: 600, color: 'white', fontSize: '0.95rem' }}>{item.fileName}</span>
                            {isCurrentActive && (
                              <span style={{ background: '#3b82f6', color: 'white', fontSize: '0.65rem', fontWeight: 600, padding: '0.1rem 0.35rem', borderRadius: '0.25rem' }}>ACTIVE IN ANALYZER</span>
                            )}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.25rem', fontSize: '0.8rem', color: '#94a3b8' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Calendar size={13} /> {new Date(item.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right controls */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '1.1rem', fontWeight: 700, color: scoreColorItm }}>{item.score}</span>
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>/100</span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <button
                            onClick={() => restoreVersion(item)}
                            disabled={isCurrentActive}
                            className="glass-button"
                            style={{ 
                              padding: '0.4rem 0.75rem', fontSize: '0.8rem', 
                              backgroundColor: isCurrentActive ? '#334155' : 'rgba(59, 130, 246, 0.2)',
                              color: isCurrentActive ? '#94a3b8' : '#60a5fa',
                              border: '1px solid rgba(59, 130, 246, 0.3)',
                              display: 'flex', alignItems: 'center', gap: '0.35rem'
                            }}
                          >
                            {isCurrentActive ? 'Active View' : <>Load View <ArrowRight size={13} /></>}
                          </button>
                          
                          <button
                            onClick={(e) => handleDeleteVersion(item._id, e)}
                            title="Delete record"
                            style={{
                              background: 'none', border: 'none', color: '#ef4444',
                              padding: '0.4rem', cursor: 'pointer', borderRadius: '0.375rem',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              transition: 'background 0.2s'
                            }}
                            onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                            onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 768px) {
          .resume-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default ResumeUpload;
