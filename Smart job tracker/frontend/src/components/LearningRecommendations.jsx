import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { 
  BookOpen, Award, Cpu, ExternalLink, Clock, Layers, 
  Sparkles, RefreshCw, AlertCircle, CheckCircle2 
} from 'lucide-react';

const LearningRecommendations = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('courses'); // 'courses', 'certifications', 'technologies'

  const fetchRecommendations = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    setError(null);
    try {
      const res = await api.get('/resume/recommendations');
      if (res.data?.success) {
        setData(res.data);
      } else {
        setError('Failed to fetch customized recommendations.');
      }
    } catch (err) {
      console.error('Learning recommendations error:', err);
      setError('Unable to load personalized pathways. Please ensure your resume is analyzed.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  if (loading) {
    return (
      <div className="glass-card animate-pulse space-y-4">
        <div className="h-6 bg-slate-800 rounded w-1/3"></div>
        <div className="h-4 bg-slate-800 rounded w-1/2"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
          <div className="h-28 bg-slate-800 rounded-xl"></div>
          <div className="h-28 bg-slate-800 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="glass-card border-amber-500/20 bg-amber-500/5">
        <div className="flex items-center gap-3">
          <AlertCircle className="text-amber-400 shrink-0" size={20} />
          <div>
            <h4 className="text-sm font-semibold text-slate-200">Personalized Pathways Unavailable</h4>
            <p className="text-xs text-slate-400 mt-0.5">{error || 'Upload and analyze a resume to generate upskilling paths.'}</p>
          </div>
          <button 
            onClick={() => fetchRecommendations()} 
            className="ml-auto p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
            title="Retry fetch"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>
    );
  }

  const { skillsAnalyzed, recommendations } = data;
  const { courses = [], certifications = [], technologies = [] } = recommendations || {};

  const categories = [
    { id: 'courses', label: 'Online Courses', count: courses.length, icon: BookOpen, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { id: 'certifications', label: 'Certifications', count: certifications.length, icon: Award, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { id: 'technologies', label: 'Applied Tech', count: technologies.length, icon: Cpu, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  ];

  return (
    <div className="glass-card space-y-6 relative overflow-hidden">
      {/* Decorative top background blur */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-blue-400 animate-spin-slow" />
            <h3 className="text-base font-bold text-white tracking-tight">Personalized Learning Pathways</h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Curated resources mapped directly to your detected resume skill gaps
          </p>
        </div>

        <button
          onClick={() => fetchRecommendations(false)}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700/60 bg-slate-800/40 hover:bg-slate-800 text-slate-300 text-xs font-medium transition-all"
        >
          <RefreshCw size={12} />
          <span>Sync Pathways</span>
        </button>
      </div>

      {/* Identified Skills Target Badges */}
      {skillsAnalyzed && skillsAnalyzed.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs font-medium text-slate-400 mr-1">Targeting Gaps:</span>
          {skillsAnalyzed.map((skill, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-300 border border-blue-500/20"
            >
              <span className="w-1 h-1 rounded-full bg-blue-400" />
              {skill}
            </span>
          ))}
        </div>
      )}

      {/* Navigation tabs */}
      <div className="grid grid-cols-3 gap-2 bg-slate-900/60 p-1 rounded-xl border border-slate-800/80">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex flex-col sm:flex-row items-center justify-center gap-2 py-2.5 px-2 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700/50'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <div className={`p-1 rounded-md ${isActive ? cat.bg : ''}`}>
                <Icon size={16} className={isActive ? cat.color : 'text-slate-400'} />
              </div>
              <span className="truncate">{cat.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                isActive ? 'bg-slate-700 text-slate-300' : 'bg-slate-800/60 text-slate-500'
              }`}>
                {cat.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="min-h-[180px] pt-2">
        {/* COURSES TAB */}
        {activeCategory === 'courses' && (
          courses.length === 0 ? (
            <p className="text-center text-xs text-slate-500 py-8">No specific course recommendations needed currently.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {courses.map((course, idx) => (
                <a
                  key={idx}
                  href={course.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/80 hover:border-blue-500/40 rounded-xl p-3.5 transition-all duration-200 relative"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">
                      {course.platform}
                    </span>
                    <ExternalLink size={14} className="text-slate-500 group-hover:text-blue-400 transition-colors shrink-0 mt-0.5" />
                  </div>

                  <h4 className="text-sm font-semibold text-slate-200 group-hover:text-white mt-2 line-clamp-2">
                    {course.title}
                  </h4>

                  <div className="flex items-center gap-3 mt-3 text-xs text-slate-400">
                    {course.duration && (
                      <span className="flex items-center gap-1">
                        <Clock size={12} className="text-slate-500" />
                        {course.duration}
                      </span>
                    )}
                    {course.level && (
                      <span className="flex items-center gap-1">
                        <Layers size={12} className="text-slate-500" />
                        {course.level}
                      </span>
                    )}
                    {course.targetSkill && (
                      <span className="ml-auto text-[10px] text-slate-500 italic truncate max-w-[100px]">
                        for {course.targetSkill}
                      </span>
                    )}
                  </div>
                </a>
              ))}
            </div>
          )
        )}

        {/* CERTIFICATIONS TAB */}
        {activeCategory === 'certifications' && (
          certifications.length === 0 ? (
            <p className="text-center text-xs text-slate-500 py-8">No explicit certifications mapped for these gaps.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {certifications.map((cert, idx) => (
                <a
                  key={idx}
                  href={cert.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/80 hover:border-amber-500/40 rounded-xl p-3.5 transition-all duration-200 relative"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                      {cert.provider}
                    </span>
                    <ExternalLink size={14} className="text-slate-500 group-hover:text-amber-400 transition-colors shrink-0 mt-0.5" />
                  </div>

                  <h4 className="text-sm font-semibold text-slate-200 group-hover:text-white mt-2 line-clamp-2">
                    {cert.title}
                  </h4>

                  <div className="flex items-center gap-3 mt-3 text-xs text-slate-400">
                    {cert.validity && (
                      <span className="text-[11px] text-slate-500">
                        Validity: <strong className="text-slate-400">{cert.validity}</strong>
                      </span>
                    )}
                    {cert.targetSkill && (
                      <span className="ml-auto text-[10px] text-slate-500 italic truncate max-w-[100px]">
                        for {cert.targetSkill}
                      </span>
                    )}
                  </div>
                </a>
              ))}
            </div>
          )
        )}

        {/* TECHNOLOGIES TAB */}
        {activeCategory === 'technologies' && (
          technologies.length === 0 ? (
            <p className="text-center text-xs text-slate-500 py-8">No targeted applied frameworks suggested currently.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {technologies.map((tech, idx) => {
                const isHard = tech.difficulty === 'Hard';
                const isMedium = tech.difficulty === 'Medium';

                return (
                  <div
                    key={idx}
                    className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-3.5 hover:border-slate-700 transition-all duration-200"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                        <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                        <span>{tech.title}</span>
                      </h4>

                      {tech.difficulty && (
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded shrink-0 ${
                          isHard 
                            ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                            : isMedium 
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {tech.difficulty}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-400 mt-1.5 pl-5 leading-relaxed">
                      {tech.description}
                    </p>

                    {tech.targetSkill && (
                      <div className="text-right mt-1">
                        <span className="text-[10px] text-slate-500 italic">
                          Targeting: {tech.targetSkill}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default LearningRecommendations;
