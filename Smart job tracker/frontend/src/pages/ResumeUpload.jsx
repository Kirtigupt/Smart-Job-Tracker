import { useState, useRef, useEffect } from "react";
import {
  FileText,
  UploadCloud,
  AlertTriangle,
  Search,
  Lightbulb,
  ClipboardList,
  Zap,
  CheckCircle,
  RotateCcw,
  Bot,
  XCircle,
  AlertCircle,
  BarChart2,
  ListChecks,
  Layout,
  File,
  Code,
  History,
  TrendingUp,
  GitCompare,
  Trash2,
  Calendar,
  ArrowRight,
  Target,
  Award,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Cell,
  LineChart,
  Line,
} from "recharts";
import api from "../services/api";
import LearningRecommendations from "../components/LearningRecommendations";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";

const ResumeUpload = () => {
  const [file, setFile] = useState(null);
  const [jobRole, setJobRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState("");
  const [htmlPreview, setHtmlPreview] = useState(null);
  const [parsedText, setParsedText] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);

  // Navigation tabs
  const [activeTab, setActiveTab] = useState("feedback"); // sub-tab within analysis view
  const [mainTab, setMainTab] = useState("analyzer"); // 'analyzer' vs 'history'

  const [dragOver, setDragOver] = useState(false);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // For comparison tool
  const [compareVersionA, setCompareVersionA] = useState(null);
  const [compareVersionB, setCompareVersionB] = useState(null);

  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchHistoryAndRestoreLatest();
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Helper to normalize breakdown properties across schema variations
  const normalizeBreakdown = (rawBreakdown) => {
    if (!rawBreakdown) return null;
    return {
      skillsMatch: rawBreakdown.skillsMatch ?? rawBreakdown.skills ?? 0,
      keywordOptimization: rawBreakdown.keywordOptimization ?? rawBreakdown.keywords ?? 0,
      experienceMatch: rawBreakdown.experienceMatch ?? rawBreakdown.experience ?? 0,
      formattingScore: rawBreakdown.formattingScore ?? rawBreakdown.formatting ?? rawBreakdown.structure ?? 0,
    };
  };

  // Helper to normalize suggestions/skills from both AI and deterministic formats
  const normalizeSkillsList = (list) => {
    if (!Array.isArray(list)) return [];
    return list.map(item => {
      if (typeof item === 'string') return { skill: item, importance: 6 };
      if (item?.name) return { skill: item.name, importance: item.importance || 6 };
      return item;
    });
  };

  const normalizeSuggestionsList = (latest) => {
    if (Array.isArray(latest.suggestions) && latest.suggestions.length > 0) {
      return latest.suggestions;
    }
    if (Array.isArray(latest.optimizationSuggestions) && latest.optimizationSuggestions.length > 0) {
      return latest.optimizationSuggestions;
    }
    if (Array.isArray(latest.areasForImprovement) && latest.areasForImprovement.length > 0) {
      return latest.areasForImprovement;
    }
    return [
      "Include more quantifiable metrics (percentages, numbers, team sizes) in experience bullets.",
      "Add direct target keywords and skills aligned with your prospective role."
    ];
  };

  const fetchHistoryAndRestoreLatest = async () => {
    setLoadingHistory(true);
    try {
      const res = await api.get("/resume/history");
      if (res.data?.success && Array.isArray(res.data?.data)) {
        const hist = res.data.data;
        setHistory(hist);

        // Automatically restore the latest version if no file/feedback is currently active
        if (hist.length > 0) {
          const latest = hist[0]; // backend sorts by version: -1

          setFeedback((prevFeedback) => {
            if (!prevFeedback) {
              setFile({
                name: latest.fileName || "restored_resume.pdf",
                size: 0,
                isRestored: true,
                _id: latest._id,
              });
              setParsedText(latest.parsedText || "");

              const skillsGap = normalizeSkillsList(latest.skillsGap || latest.missingKeywords);
              const matchedSkills = normalizeSkillsList(latest.matchedSkills || latest.recommendedSkills);
              const suggestions = normalizeSuggestionsList(latest);
              const breakdown = normalizeBreakdown(latest.breakdown);

              return {
                score: latest.score ?? 0,
                breakdown: breakdown,
                sectionAnalysis: Array.isArray(latest.sectionAnalysis) && latest.sectionAnalysis.length > 0
                  ? latest.sectionAnalysis
                  : (latest.sectionCompleteness || []),
                skillsGap: skillsGap,
                matchedSkills: matchedSkills,
                suggestions: suggestions,
                version: latest.version || 1,
                _id: latest._id,
                createdAt: latest.createdAt,
                isRestored: true,
              };
            }
            return prevFeedback;
          });

          // Set default versions for side-by-side comparison
          if (hist.length >= 2) {
            setCompareVersionA(hist[1]);
            setCompareVersionB(hist[0]);
          } else if (hist.length === 1) {
            setCompareVersionA(hist[0]);
            setCompareVersionB(hist[0]);
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch resume history:", err);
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
    const isDocx =
      selected.name.toLowerCase().endsWith(".docx") ||
      selected.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    if (selected.type !== "application/pdf" && !isDocx) {
      setError(
        "Only PDF and DOCX files are supported. Please upload a valid resume file.",
      );
      setFile(null);
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError("File is too large. Maximum size is 5MB.");
      setFile(null);
      return;
    }
    setFile(selected);
    setError("");
    setFeedback(null);
    setHtmlPreview(null);
    setParsedText("");
    setActiveTab("feedback");

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (!isDocx) {
      setPreviewUrl(URL.createObjectURL(selected));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };
  const handleDragLeave = () => setDragOver(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    validateAndSet(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!file || loading) return;
    setLoading(true);
    setError("");
    setFeedback(null);

    const formData = new FormData();
    formData.append("resume", file);
    if (jobRole) formData.append("jobRole", jobRole);
    if (jobDescription) formData.append("jobDescription", jobDescription);

    try {
      const res = await api.post("/resume/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });
      if (res.data.success && res.data.feedback) {
        const rawFeedback = res.data.feedback;
        const resultFeedback = {
          ...rawFeedback,
          breakdown: normalizeBreakdown(rawFeedback.breakdown),
          sectionAnalysis:
            Array.isArray(rawFeedback.sectionAnalysis) && rawFeedback.sectionAnalysis.length > 0
              ? rawFeedback.sectionAnalysis
              : (rawFeedback.sectionCompleteness || []),
          skillsGap: normalizeSkillsList(rawFeedback.skillsGap || rawFeedback.missingKeywords),
          matchedSkills: normalizeSkillsList(rawFeedback.matchedSkills || rawFeedback.recommendedSkills),
          suggestions: normalizeSuggestionsList(rawFeedback),
        };
        // Inject saved DB details if returned
        if (res.data.resume) {
          resultFeedback._id = res.data.resume._id;
          resultFeedback.version = res.data.resume.version;
          resultFeedback.createdAt = res.data.resume.createdAt;
          setFile((prev) => ({ ...prev, _id: res.data.resume._id }));
        }

        setFeedback(resultFeedback);
        setHtmlPreview(res.data.htmlPreview || null);
        setParsedText(res.data.parsedText || "");
        setActiveTab("feedback");

        // Refresh version history timeline silently to reflect the new version instantly
        fetchHistoryAndRestoreLatest();
      } else {
        setError("Received an unexpected response. Please try again.");
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        "Error analyzing resume. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVersion = async (id, e) => {
    if (e) e.stopPropagation();
    if (
      !window.confirm(
        "Are you sure you want to permanently delete this saved resume version from history?",
      )
    )
      return;

    try {
      const res = await api.delete(`/resume/${id}`);
      if (res.data?.success) {
        const updatedHist = history.filter((item) => item._id !== id);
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
        if (compareVersionA?._id === id)
          setCompareVersionA(updatedHist[0] || null);
        if (compareVersionB?._id === id)
          setCompareVersionB(updatedHist[0] || null);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete version record.");
    }
  };

  const restoreVersion = (item) => {
    setFile({
      name: item.fileName || "restored_resume.pdf",
      size: 0,
      isRestored: true,
      _id: item._id,
    });
    setFeedback({
      score: item.score ?? 0,
      breakdown: normalizeBreakdown(item.breakdown),
      sectionAnalysis: Array.isArray(item.sectionAnalysis) && item.sectionAnalysis.length > 0
        ? item.sectionAnalysis
        : (item.sectionCompleteness || []),
      skillsGap: normalizeSkillsList(item.skillsGap || item.missingKeywords),
      matchedSkills: normalizeSkillsList(item.matchedSkills || item.recommendedSkills),
      suggestions: normalizeSuggestionsList(item),
      version: item.version || 1,
      _id: item._id,
      createdAt: item.createdAt,
      isRestored: true,
    });
    setParsedText(item.parsedText || "");
    setHtmlPreview(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setActiveTab("feedback");
    setMainTab("analyzer");
  };

  const handleResetActive = () => {
    setFile(null);
    setFeedback(null);
    setError("");
    setHtmlPreview(null);
    setParsedText("");
    setActiveTab("feedback");
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const scoreColor = feedback
    ? feedback.score >= 80
      ? "#10b981"
      : feedback.score >= 60
        ? "#f59e0b"
        : "#ef4444"
    : "#3b82f6";

  const scoreLabel = feedback
    ? feedback.score >= 80
      ? "Excellent"
      : feedback.score >= 60
        ? "Good"
        : "Needs Work"
    : "";

  const circumference = 2 * Math.PI * 52;
  const strokeDash = feedback ? (feedback.score / 100) * circumference : 0;

  // Prepare chart data for line progression chart (v1 -> latest)
  const chartData = [...history].reverse().map((h) => ({
    versionLabel: `v${h.version}`,
    score: h.score,
    fileName: h.fileName,
    date: new Date(h.createdAt).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    }),
  }));

  return (
    <div className="space-y-8">
      {/* Top Header & Navigation View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold text-[#fafafa] m-0">
            <Bot size={28} className="text-blue-500" /> AI Resume Tracker &
            Versions
          </h1>
          <p className="text-[#a3a3a3] mt-2 text-sm">
            Upload resumes, unlock ATS match scoring, persist progress globally,
            and track version improvement.
          </p>
        </div>

        {/* Premium Toggle Navigation */}
        <div className="flex bg-[#171717] p-1 rounded-xl border border-[#262626]">
          <button
            onClick={() => setMainTab("analyzer")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg border-none cursor-pointer font-semibold text-sm transition-all ${mainTab === "analyzer" ? "bg-blue-600 text-white shadow-sm" : "bg-transparent text-[#a3a3a3] hover:text-[#fafafa]"}`}
          >
            <Search size={16} /> Active Analyzer
          </button>
          <button
            onClick={() => setMainTab("history")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg border-none cursor-pointer font-semibold text-sm transition-all ${mainTab === "history" ? "bg-blue-600 text-white shadow-sm" : "bg-transparent text-[#a3a3a3] hover:text-[#fafafa]"}`}
          >
            <History size={16} /> Version History
            {history.length > 0 && (
              <Badge
                variant={mainTab === "history" ? "default" : "secondary"}
                className="ml-1 text-[10px] px-1.5 py-0.5"
              >
                {history.length}
              </Badge>
            )}
          </button>
        </div>
      </div>

      {/* ─── TAB 1: ACTIVE ANALYZER VIEW ─── */}
      {mainTab === "analyzer" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* LEFT PANEL: Upload & Action Controls */}
          <div className="flex flex-col gap-6">
            {/* Persistence Sub-header Notice */}
            {feedback?.isRestored && (
              <div className="px-4 py-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Successfully restored latest version from your saved history.
              </div>
            )}

            {/* Drop Zone */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => !file && fileInputRef.current.click()}
              className={`border-2 border-dashed rounded-xl text-center p-12 transition-all ${dragOver ? "border-blue-500 bg-blue-500/5" : file ? "border-emerald-500 bg-emerald-500/5" : "border-[#3f3f46] hover:border-[#a3a3a3] cursor-pointer"}`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={handleFileChange}
              />

              {file ? (
                <div className="flex flex-col items-center">
                  <div className="mb-3">
                    <FileText size={48} className="text-emerald-500" />
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <p className="text-emerald-500 font-semibold text-lg m-0">
                      {file.name}
                    </p>
                    {feedback?.version && (
                      <Badge
                        variant="primary"
                        className="bg-emerald-500 text-black px-2 py-0.5 text-xs font-bold"
                      >
                        v{feedback.version}
                      </Badge>
                    )}
                  </div>
                  <p className="text-[#a3a3a3] text-sm mt-1">
                    {file.size
                      ? `${(file.size / 1024 / 1024).toFixed(2)} MB`
                      : "Restored from cloud history"}
                  </p>

                  <div className="flex justify-center gap-4 mt-6">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleResetActive();
                      }}
                      className="text-red-400 bg-transparent border-none cursor-pointer text-sm underline hover:text-red-300"
                    >
                      Clear selection
                    </button>
                    {file._id && (
                      <button
                        onClick={(e) => handleDeleteVersion(file._id, e)}
                        className="text-red-400 bg-transparent border-none cursor-pointer text-sm flex items-center gap-1.5 hover:text-red-300"
                      >
                        <Trash2 size={14} /> Delete Version
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center pointer-events-none">
                  <div className="mb-3">
                    <UploadCloud size={48} className="text-blue-500" />
                  </div>
                  <p className="text-[#fafafa] font-semibold text-lg m-0">
                    Drag & drop your resume here
                  </p>
                  <p className="text-[#a3a3a3] text-sm mt-2 mb-6">
                    PDF and DOCX files · Max 5MB
                  </p>
                  <Button variant="secondary" className="pointer-events-auto">
                    Browse Files
                  </Button>
                </div>
              )}
            </div>

            {/* Error box */}
            {error && (
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-start gap-2">
                <AlertTriangle size={18} className="shrink-0" />
                {error}
              </div>
            )}

            {/* Analyze Button */}
            <Button
              onClick={handleUpload}
              disabled={!file || loading || file?.isRestored}
              size="lg"
              className="w-full h-14 text-lg"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 mr-2"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      className="opacity-25"
                    />
                    <path
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      fill="currentColor"
                      className="opacity-75"
                    />
                  </svg>
                  Analyzing Resume...
                </>
              ) : file?.isRestored ? (
                <>
                  {" "}
                  <CheckCircle size={18} className="mr-2" /> Analysis Restored
                  Successfully
                </>
              ) : (
                <>
                  {" "}
                  <Search size={18} className="mr-2" /> Analyze with AI
                </>
              )}
            </Button>

            {/* Tips Card */}
            <Card className="border-l-4 border-l-blue-500">
              <CardContent className="p-5">
                <p className="text-blue-500 font-semibold text-sm mb-2 flex items-center gap-2">
                  <Lightbulb size={16} /> Tips for best results
                </p>
                <ul className="text-[#a3a3a3] text-sm leading-relaxed m-0 pl-5 space-y-1">
                  <li>Use a text-based PDF (not a scanned image)</li>
                  <li>Tailor bullet points using measurable success metrics</li>
                  <li>
                    Your uploads are automatically tracked as iterative versions
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Left-Side Balancing Panels (Rendered when feedback is available) */}
            {feedback && (
              <>
                {/* Resume Score Card */}
                <Card className="border-l-4 border-l-emerald-500">
                  <CardContent className="p-5">
                    <h3 className="text-[#fafafa] text-base font-semibold m-0 mb-4 flex items-center gap-2">
                      <Award size={18} className="text-emerald-500" /> ATS Match
                      Percentage
                    </h3>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[#a3a3a3] text-sm font-medium">
                        Overall Match
                      </span>
                      <span
                        className="text-lg font-bold"
                        style={{ color: scoreColor }}
                      >
                        {feedback.score}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#262626] rounded-full overflow-hidden mb-4">
                      <div
                        className="h-full transition-all duration-1000"
                        style={{
                          width: `${feedback.score}%`,
                          backgroundColor: scoreColor,
                        }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#262626]">
                      <div>
                        <span className="block text-xs text-[#a3a3a3] uppercase tracking-wider mb-1">
                          ATS Status
                        </span>
                        <span
                          className={`text-sm font-semibold ${feedback.score >= 70 ? "text-emerald-400" : "text-red-400"}`}
                        >
                          {feedback.score >= 70
                            ? "Optimized"
                            : "Action Required"}
                        </span>
                      </div>
                      <div>
                        <span className="block text-xs text-[#a3a3a3] uppercase tracking-wider mb-1">
                          Readability
                        </span>
                        <span className="text-sm font-semibold text-blue-400">
                          High
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Summary */}
                <Card>
                  <CardContent className="p-5">
                    <h3 className="text-[#fafafa] text-base font-semibold m-0 mb-3 flex items-center gap-2">
                      <Sparkles size={18} className="text-amber-500" /> Quick
                      Summary
                    </h3>
                    <p className="text-[#a3a3a3] text-sm leading-relaxed m-0">
                      {feedback.score >= 80
                        ? "Outstanding resume structure. Your keywords and experience align strongly with industry standard parsing patterns."
                        : feedback.score >= 60
                          ? "Solid foundation with good formatting rigor. Addressing key missing skills and metrics will significantly improve shortlisting chances."
                          : "Crucial keyword gaps detected. Reformat job bullet points to include measurable metrics and highly-weighted skills."}
                    </p>
                  </CardContent>
                </Card>

                {/* Missing Skills Checklist */}
                {feedback?.skillsGap && feedback.skillsGap.length > 0 && (
                  <Card>
                    <CardContent className="p-5">
                      <h3 className="text-[#fafafa] text-base font-semibold m-0 mb-3 flex items-center gap-2">
                        <Target size={18} className="text-red-500" /> Missing
                        Skills Checklist
                      </h3>
                      <p className="text-[#a3a3a3] text-xs mb-3">
                        Highly weighted keywords absent from your document:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {feedback.skillsGap.slice(0, 8).map((s, idx) => {
                          const skillName = s.skill?.name || s.skill || s;
                          return (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1.5 px-2 py-1 bg-red-500/10 border border-red-500/20 text-red-400 rounded-md text-xs"
                            >
                              <span className="w-1 h-1 rounded-full bg-red-500" />
                              {skillName}
                            </span>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Top AI Suggestion */}
                {feedback?.suggestions && feedback.suggestions.length > 0 && (
                  <Card className="bg-blue-500/5 border-blue-500/20">
                    <CardContent className="p-5">
                      <h3 className="text-blue-400 text-sm font-semibold m-0 mb-2 flex items-center gap-2">
                        <ShieldCheck size={16} /> Top AI Suggestion
                      </h3>
                      <p className="text-[#e5e5e5] text-sm leading-relaxed m-0 italic">
                        "{feedback.suggestions[0]}"
                      </p>
                    </CardContent>
                  </Card>
                )}

                {/* Personalized Learning Pathways Component */}
                <LearningRecommendations />
              </>
            )}
          </div>

          {/* RIGHT PANEL: Feedback Output Views */}
          <div className="flex flex-col gap-6">
            {/* Loading State */}
            {loading && (
              <Card className="text-center p-16 text-[#a3a3a3]">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
                <p className="font-medium text-[#fafafa] m-0 mb-2">
                  Analyzing your resume...
                </p>
                <p className="text-sm m-0">
                  Extracting formatting structure and running matching models
                </p>
              </Card>
            )}

            {/* Empty / Loading History State */}
            {!loading && !feedback && (
              <Card className="text-center p-16 text-[#a3a3a3] min-h-[400px] flex flex-col items-center justify-center">
                {loadingHistory ? (
                  <>
                    <div className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
                    <p className="text-base text-[#fafafa] m-0 mb-1">
                      Restoring saved resume profile...
                    </p>
                    <p className="text-xs text-[#a3a3a3] m-0">
                      Checking your latest ATS scores and version history
                    </p>
                  </>
                ) : (
                  <>
                    <ClipboardList size={64} className="mb-4 opacity-50" />
                    <p className="text-base m-0">
                      Upload a resume to instantly review score benchmarks
                    </p>
                  </>
                )}
              </Card>
            )}

            {/* Render Output Tabs */}
            {!loading && feedback && (
              <div className="flex flex-col gap-6">
                {/* Sub-tab Switcher */}
                <div className="flex gap-4 border-b border-[#262626] pb-2">
                  <button
                    onClick={() => setActiveTab("feedback")}
                    className={`bg-transparent border-none p-2 cursor-pointer font-semibold flex items-center gap-2 ${activeTab === "feedback" ? "text-blue-500 border-b-2 border-blue-500" : "text-[#a3a3a3] hover:text-[#fafafa]"}`}
                  >
                    <BarChart2 size={16} /> Analysis
                  </button>

                  {(previewUrl || htmlPreview) && (
                    <button
                      onClick={() => setActiveTab("preview")}
                      className={`bg-transparent border-none p-2 cursor-pointer font-semibold flex items-center gap-2 ${activeTab === "preview" ? "text-blue-500 border-b-2 border-blue-500" : "text-[#a3a3a3] hover:text-[#fafafa]"}`}
                    >
                      <Layout size={16} /> Document Preview
                    </button>
                  )}

                  {parsedText && (
                    <button
                      onClick={() => setActiveTab("text")}
                      className={`bg-transparent border-none p-2 cursor-pointer font-semibold flex items-center gap-2 ${activeTab === "text" ? "text-blue-500 border-b-2 border-blue-500" : "text-[#a3a3a3] hover:text-[#fafafa]"}`}
                    >
                      <Code size={16} /> Parsed Text
                    </button>
                  )}
                </div>

                {activeTab === "preview" && (
                  <Card className="h-[600px] overflow-hidden p-0">
                    {previewUrl ? (
                      <iframe
                        src={previewUrl}
                        className="w-full h-full border-none"
                        title="Resume Preview"
                      />
                    ) : htmlPreview ? (
                      <div
                        className="p-8 h-full overflow-y-auto bg-white text-black"
                        dangerouslySetInnerHTML={{ __html: htmlPreview }}
                      />
                    ) : null}
                  </Card>
                )}

                {activeTab === "text" && (
                  <Card className="h-[600px] overflow-y-auto whitespace-pre-wrap font-mono text-sm text-[#cbd5e1]">
                    <CardContent className="p-6">{parsedText}</CardContent>
                  </Card>
                )}

                {activeTab === "feedback" && (
                  <>
                    {/* Score Overview Box */}
                    <Card className="flex items-center gap-6 p-6">
                      <div className="relative w-28 h-28 shrink-0">
                        <svg className="w-full h-full" viewBox="0 0 120 120">
                          <circle
                            cx="60"
                            cy="60"
                            r="52"
                            fill="none"
                            stroke="#262626"
                            strokeWidth="8"
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r="52"
                            fill="none"
                            stroke={scoreColor}
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={`${strokeDash} ${circumference}`}
                            strokeDashoffset={circumference * 0.25}
                            className="transition-all duration-1000 ease-in-out"
                            style={{
                              filter: `drop-shadow(0 0 8px ${scoreColor}66)`,
                            }}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span
                            className="text-3xl font-extrabold leading-none"
                            style={{ color: scoreColor }}
                          >
                            {feedback.score}
                          </span>
                          <span className="text-[10px] text-[#a3a3a3] mt-1">
                            /100
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-xs text-[#a3a3a3] uppercase tracking-wider m-0">
                            ATS Resume Score
                          </p>
                          {feedback.version && (
                            <Badge variant="primary" className="text-[10px]">
                              VERSION {feedback.version}
                            </Badge>
                          )}
                        </div>
                        <h2
                          className="text-2xl font-bold m-0 mb-2"
                          style={{ color: scoreColor }}
                        >
                          {scoreLabel}
                        </h2>
                        <p className="text-xs text-[#a3a3a3] m-0 leading-relaxed">
                          Based on ATS system rules, format readability, and
                          keyword density
                        </p>
                      </div>
                    </Card>

                    {/* Score Breakdown Radar Chart */}
                    {feedback.breakdown && (
                      <Card>
                        <CardHeader className="pb-0">
                          <CardTitle className="text-base flex items-center gap-2">
                            <BarChart2 size={18} className="text-blue-500" />{" "}
                            ATS Category Breakdown
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-[250px] mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                              <RadarChart
                                outerRadius="70%"
                                data={[
                                  {
                                    subject: "Skills",
                                    score: feedback.breakdown.skillsMatch,
                                    fullMark: 100,
                                  },
                                  {
                                    subject: "Keywords",
                                    score:
                                      feedback.breakdown.keywordOptimization,
                                    fullMark: 100,
                                  },
                                  {
                                    subject: "Experience",
                                    score: feedback.breakdown.experienceMatch,
                                    fullMark: 100,
                                  },
                                  {
                                    subject: "Formatting",
                                    score: feedback.breakdown.formattingScore,
                                    fullMark: 100,
                                  },
                                ]}
                              >
                                <PolarGrid stroke="#262626" />
                                <PolarAngleAxis
                                  dataKey="subject"
                                  tick={{ fill: "#a3a3a3", fontSize: 12 }}
                                />
                                <PolarRadiusAxis
                                  angle={30}
                                  domain={[0, 100]}
                                  tick={false}
                                  axisLine={false}
                                />
                                <Radar
                                  name="Score"
                                  dataKey="score"
                                  stroke="#3b82f6"
                                  fill="#3b82f6"
                                  fillOpacity={0.4}
                                />
                                <RechartsTooltip
                                  contentStyle={{
                                    backgroundColor: "#0a0a0a",
                                    borderColor: "#262626",
                                    color: "#fafafa",
                                    borderRadius: "8px",
                                  }}
                                />
                              </RadarChart>
                            </ResponsiveContainer>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Skill Gap Analysis Chart */}
                    {(feedback.matchedSkills?.length > 0 ||
                      feedback.skillsGap?.length > 0) && (
                      <Card>
                        <CardHeader className="pb-0">
                          <CardTitle className="text-base flex items-center gap-2">
                            <Zap size={18} className="text-amber-500" /> Skill
                            Identification & Gaps
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-[300px] mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                              <RechartsBarChart
                                data={[
                                  ...(feedback.matchedSkills || []).map(
                                    (s) => ({
                                      name: s.skill?.name || s.skill || s,
                                      score: s.importance || 5,
                                      status: "Matched",
                                    }),
                                  ),
                                  ...(feedback.skillsGap || []).map((s) => ({
                                    name: s.skill?.name || s.skill || s,
                                    score: s.importance || 8,
                                    status: "Missing",
                                  })),
                                ].sort((a, b) => b.score - a.score)}
                                layout="vertical"
                                margin={{
                                  top: 5,
                                  right: 30,
                                  left: 20,
                                  bottom: 5,
                                }}
                              >
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  horizontal={false}
                                  stroke="#262626"
                                />
                                <XAxis type="number" domain={[0, 10]} hide />
                                <YAxis
                                  dataKey="name"
                                  type="category"
                                  stroke="#a3a3a3"
                                  fontSize={12}
                                  width={100}
                                  axisLine={false}
                                  tickLine={false}
                                />
                                <RechartsTooltip
                                  formatter={(value, name, props) => [
                                    props.payload.status,
                                    "Status",
                                  ]}
                                  contentStyle={{
                                    backgroundColor: "#0a0a0a",
                                    borderColor: "#262626",
                                    color: "#fafafa",
                                    borderRadius: "8px",
                                  }}
                                />
                                <Bar
                                  dataKey="score"
                                  radius={[0, 4, 4, 0]}
                                  barSize={15}
                                >
                                  {[
                                    ...(feedback.matchedSkills || []).map(
                                      (s) => ({
                                        name: s.skill?.name || s.skill || s,
                                        score: s.importance || 5,
                                        status: "Matched",
                                      }),
                                    ),
                                    ...(feedback.skillsGap || []).map((s) => ({
                                      name: s.skill?.name || s.skill || s,
                                      score: s.importance || 8,
                                      status: "Missing",
                                    })),
                                  ]
                                    .sort((a, b) => b.score - a.score)
                                    .map((entry, index) => (
                                      <Cell
                                        key={`cell-${index}`}
                                        fill={
                                          entry.status === "Matched"
                                            ? "#10b981"
                                            : "#ef4444"
                                        }
                                      />
                                    ))}
                                </Bar>
                              </RechartsBarChart>
                            </ResponsiveContainer>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Section Analysis Cards */}
                    {feedback.sectionAnalysis &&
                      feedback.sectionAnalysis.length > 0 && (
                        <Card>
                          <CardHeader className="pb-0">
                            <CardTitle className="text-base flex items-center gap-2">
                              <ListChecks
                                size={18}
                                className="text-purple-500"
                              />{" "}
                              Structure Inspection
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="flex flex-col gap-3 mt-4">
                              {feedback.sectionAnalysis.map((section, idx) => {
                                const isGood = section.status === "Good";
                                const isWeak = section.status === "Weak";
                                const Icon = isGood
                                  ? CheckCircle
                                  : isWeak
                                    ? AlertCircle
                                    : XCircle;
                                const colorClass = isGood
                                  ? "text-emerald-500"
                                  : isWeak
                                    ? "text-amber-500"
                                    : "text-red-500";
                                const bgClass = isGood
                                  ? "bg-emerald-500/10 border-emerald-500/20"
                                  : isWeak
                                    ? "bg-amber-500/10 border-amber-500/20"
                                    : "bg-red-500/10 border-red-500/20";

                                return (
                                  <div
                                    key={idx}
                                    className={`flex items-start gap-3 p-4 rounded-lg border ${bgClass}`}
                                  >
                                    <Icon
                                      size={18}
                                      className={`shrink-0 mt-0.5 ${colorClass}`}
                                    />
                                    <div>
                                      <p className="m-0 text-sm font-semibold text-[#fafafa]">
                                        {section.section}
                                      </p>
                                      <p className="mt-1 text-xs text-[#a3a3a3] leading-relaxed m-0">
                                        {section.comment}
                                      </p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                    {/* Actionable Suggestions */}
                    <Card>
                      <CardHeader className="pb-0">
                        <CardTitle className="text-base flex items-center gap-2">
                          <Lightbulb size={18} className="text-blue-500" />{" "}
                          Strategic Suggestions
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="m-0 p-0 list-none flex flex-col gap-3 mt-4">
                          {(feedback.suggestions || []).map((s, i) => (
                            <li key={i} className="flex items-start gap-3">
                              <CheckCircle
                                size={16}
                                className="text-emerald-500 shrink-0 mt-0.5"
                              />
                              <span className="text-[#a3a3a3] text-sm leading-relaxed">
                                {s}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    {/* Reset/Analyze another button */}
                    <Button
                      onClick={handleResetActive}
                      variant="outline"
                      className="w-full text-[#a3a3a3] hover:text-blue-400 hover:border-blue-500/50"
                    >
                      <RotateCcw size={16} className="mr-2" /> Load Fresh
                      Document for Review
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── TAB 2: VERSION HISTORY & PROGRESSION VIEW ─── */}
      {mainTab === "history" && (
        <div className="flex flex-col gap-8">
          {/* Trend chart */}
          {history.length > 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp size={18} className="text-emerald-500" /> Score
                  Progression Across Versions
                </CardTitle>
                <p className="text-[#a3a3a3] text-sm m-0">
                  Visualize score enhancements across iterative edits and resume
                  custom updates.
                </p>
              </CardHeader>
              <CardContent>
                <div className="h-[260px] mt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={chartData}
                      margin={{ top: 10, right: 30, left: 10, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                      <XAxis
                        dataKey="versionLabel"
                        stroke="#a3a3a3"
                        fontSize={12}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        stroke="#a3a3a3"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                      />
                      <RechartsTooltip
                        contentStyle={{
                          backgroundColor: "#0a0a0a",
                          borderColor: "#262626",
                          color: "#fafafa",
                          borderRadius: "8px",
                        }}
                        labelFormatter={(label, payloads) => {
                          const p = payloads?.[0]?.payload;
                          return p
                            ? `${label} - ${p.fileName} (${p.date})`
                            : label;
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="#10b981"
                        strokeWidth={3}
                        dot={{
                          r: 5,
                          fill: "#10b981",
                          stroke: "#0a0a0a",
                          strokeWidth: 2,
                        }}
                        activeDot={{ r: 8, fill: "#3b82f6", stroke: "#fff" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Comparison panel */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <GitCompare size={18} className="text-purple-500" /> Interactive
                Side-by-Side Comparison
              </CardTitle>
            </CardHeader>
            <CardContent>
              {history.length === 0 ? (
                <p className="text-[#a3a3a3] text-sm m-0">
                  No history records detected yet. Please upload files to track
                  iterative revisions.
                </p>
              ) : (
                <div className="mt-4">
                  {/* selectors */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-xs font-semibold text-[#a3a3a3] mb-2">
                        VERSION BASELINE (A)
                      </label>
                      <select
                        className="w-full rounded-md border border-[#262626] bg-[#0a0a0a] px-3 py-2 text-sm text-[#fafafa] focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={compareVersionA?._id || ""}
                        onChange={(e) => {
                          const found = history.find(
                            (h) => h._id === e.target.value,
                          );
                          if (found) setCompareVersionA(found);
                        }}
                      >
                        {history.map((h) => (
                          <option key={h._id} value={h._id}>
                            Version {h.version}: {h.fileName} ({h.score}/100)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#a3a3a3] mb-2">
                        VERSION TARGET (B)
                      </label>
                      <select
                        className="w-full rounded-md border border-[#262626] bg-[#0a0a0a] px-3 py-2 text-sm text-[#fafafa] focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={compareVersionB?._id || ""}
                        onChange={(e) => {
                          const found = history.find(
                            (h) => h._id === e.target.value,
                          );
                          if (found) setCompareVersionB(found);
                        }}
                      >
                        {history.map((h) => (
                          <option key={h._id} value={h._id}>
                            Version {h.version}: {h.fileName} ({h.score}/100)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* outputs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[compareVersionA, compareVersionB].map((ver, idx) => {
                      if (!ver)
                        return (
                          <div key={idx} className="text-[#a3a3a3] text-sm">
                            No version chosen
                          </div>
                        );

                      const scoreColorCmp =
                        ver.score >= 80
                          ? "#10b981"
                          : ver.score >= 60
                            ? "#f59e0b"
                            : "#ef4444";

                      return (
                        <div
                          key={idx}
                          className="p-5 rounded-xl bg-[#111113] border border-[#262626] flex flex-col gap-4"
                        >
                          <div className="flex justify-between items-center border-b border-[#262626] pb-3">
                            <div className="flex items-center gap-2">
                              <Badge variant="primary">v{ver.version}</Badge>
                              <span className="font-semibold text-[#fafafa] text-sm">
                                {ver.fileName}
                              </span>
                            </div>
                            <span className="text-xs text-[#a3a3a3]">
                              {new Date(ver.createdAt).toLocaleDateString()}
                            </span>
                          </div>

                          {/* score overview */}
                          <div className="flex items-center gap-4">
                            <div
                              className="w-14 h-14 rounded-full flex items-center justify-center border-2 bg-black/20 font-bold text-lg"
                              style={{
                                borderColor: scoreColorCmp,
                                color: scoreColorCmp,
                              }}
                            >
                              {ver.score}
                            </div>
                            <div>
                              <div className="text-xs text-[#a3a3a3] uppercase tracking-wider mb-0.5">
                                Overall Rating
                              </div>
                              <div
                                className="text-lg font-bold"
                                style={{ color: scoreColorCmp }}
                              >
                                {ver.score >= 80
                                  ? "Excellent"
                                  : ver.score >= 60
                                    ? "Good"
                                    : "Needs Work"}
                              </div>
                            </div>
                          </div>

                          {/* breakdown bars */}
                          {ver.breakdown && (
                            <div className="flex flex-col gap-2 mt-2">
                              <div className="text-xs font-semibold text-[#a3a3a3] mb-1">
                                METRIC PROGRESSION
                              </div>
                              {[
                                {
                                  label: "Skills Density",
                                  val: ver.breakdown.skillsMatch,
                                },
                                {
                                  label: "Keywords Matched",
                                  val: ver.breakdown.keywordOptimization,
                                },
                                {
                                  label: "Experience Depth",
                                  val: ver.breakdown.experienceMatch,
                                },
                                {
                                  label: "Formatting Rigor",
                                  val: ver.breakdown.formattingScore,
                                },
                              ].map((b, i) => (
                                <div key={i}>
                                  <div className="flex justify-between text-xs text-[#fafafa] mb-1">
                                    <span>{b.label}</span>
                                    <span className="font-semibold">
                                      {b.val}%
                                    </span>
                                  </div>
                                  <div className="w-full h-1.5 bg-[#262626] rounded-full overflow-hidden">
                                    <div
                                      className="h-full"
                                      style={{
                                        width: `${b.val}%`,
                                        backgroundColor:
                                          b.val >= 80
                                            ? "#10b981"
                                            : b.val >= 60
                                              ? "#3b82f6"
                                              : "#f59e0b",
                                      }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* matched skills tags */}
                          <div className="flex flex-col gap-2 mt-2">
                            <div className="text-xs font-semibold text-[#a3a3a3]">
                              IDENTIFIED TECH SUMMARY
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {(ver.matchedSkills || []).map((s, i) => (
                                <span
                                  key={i}
                                  className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-xs"
                                >
                                  ✓ {s.skill?.name || s.skill || s}
                                </span>
                              ))}
                              {(ver.skillsGap || []).map((s, i) => (
                                <span
                                  key={i}
                                  className="bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded text-xs"
                                >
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
            </CardContent>
          </Card>

          {/* Records grid/list */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <History size={18} className="text-blue-500" /> Completed
                Version Records
              </CardTitle>
            </CardHeader>
            <CardContent>
              {history.length === 0 ? (
                <p className="text-[#a3a3a3] text-sm m-0">
                  No records stored in session backend.
                </p>
              ) : (
                <div className="flex flex-col gap-4 mt-4">
                  {history.map((item) => {
                    const isCurrentActive =
                      feedback && feedback._id === item._id;
                    const scoreColorItm =
                      item.score >= 80
                        ? "#10b981"
                        : item.score >= 60
                          ? "#f59e0b"
                          : "#ef4444";

                    return (
                      <div
                        key={item._id}
                        className={`flex items-center justify-between p-4 rounded-xl border transition-all flex-wrap gap-4 ${isCurrentActive ? "bg-blue-500/10 border-blue-500/50" : "bg-[#111113] border-[#262626]"}`}
                      >
                        {/* Left Header */}
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold shrink-0">
                            v{item.version}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-[#fafafa]">
                                {item.fileName}
                              </span>
                              {isCurrentActive && (
                                <Badge
                                  variant="primary"
                                  className="text-[10px]"
                                >
                                  ACTIVE IN ANALYZER
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4 mt-1 text-xs text-[#a3a3a3]">
                              <span className="flex items-center gap-1">
                                <Calendar size={12} />{" "}
                                {new Date(item.createdAt).toLocaleDateString(
                                  undefined,
                                  {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right controls */}
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <span
                              className="text-xl font-bold"
                              style={{ color: scoreColorItm }}
                            >
                              {item.score}
                            </span>
                            <span className="text-xs text-[#a3a3a3]">/100</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              onClick={() => restoreVersion(item)}
                              disabled={isCurrentActive}
                              variant={isCurrentActive ? "ghost" : "outline"}
                              size="sm"
                              className={
                                isCurrentActive
                                  ? "opacity-50"
                                  : "text-blue-400 border-blue-500/30 hover:bg-blue-500/10"
                              }
                            >
                              {isCurrentActive ? (
                                "Active View"
                              ) : (
                                <>
                                  Load View{" "}
                                  <ArrowRight size={14} className="ml-1" />
                                </>
                              )}
                            </Button>

                            <Button
                              onClick={(e) => handleDeleteVersion(item._id, e)}
                              variant="ghost"
                              size="sm"
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/10 px-2"
                              title="Delete record"
                            >
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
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
