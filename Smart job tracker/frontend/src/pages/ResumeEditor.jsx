import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  Save,
  CheckCircle,
  LayoutTemplate,
  Palette,
  Image as ImageIcon,
  Type,
  Trash2,
  Plus,
  Bot,
  Target,
  AlertTriangle,
  CheckCircle as CheckCircleIcon,
  PlayCircle,
  ShieldCheck,
} from "lucide-react";
import api from "../services/api";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import ReactCrop from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

import TemplateElite from "../components/ResumeTemplates/TemplateElite";
import TemplateAmazon from "../components/ResumeTemplates/TemplateAmazon";
import TemplateFresher from "../components/ResumeTemplates/TemplateFresher";
import TemplateStartup from "../components/ResumeTemplates/TemplateStartup";
import TemplateAcademic from "../components/ResumeTemplates/TemplateAcademic";

const FONTS = [
  { name: "Inter (Modern)", value: "Inter, sans-serif" },
  { name: "Roboto (Clean)", value: "Roboto, sans-serif" },
  { name: "Merriweather (Classic)", value: "Merriweather, serif" },
  { name: "Fira Code (Tech)", value: '"Fira Code", monospace' },
];

const COLORS = [
  "#000000",
  "#2563eb",
  "#16a34a",
  "#dc2626",
  "#9333ea",
  "#ea580c",
  "#475569",
];

const ResumeEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const printRef = useRef();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  const [activeTab, setActiveTab] = useState("content");
  // ATS State
  const [atsLoading, setAtsLoading] = useState(false);
  const [atsFeedback, setAtsFeedback] = useState(null);
  const [atsJobRole, setAtsJobRole] = useState("");
  const [atsJobDescription, setAtsJobDescription] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  const runAtsAnalysis = async (isSilent = false) => {
    if (!isSilent) {
      setAtsLoading(true);
      setAtsFeedback(null);
    }
    try {
      // Serialize resume data to raw text for backend
      let rawText = "";
      if (data.personalInfo.fullName)
        rawText += data.personalInfo.fullName + "\n";
      if (data.personalInfo.summary)
        rawText += "Summary: " + data.personalInfo.summary + "\n";

      data.experience?.forEach((exp) => {
        rawText += `Experience: ${exp.title} at ${exp.company} (${exp.startDate} - ${exp.endDate})\n${exp.description}\n`;
      });

      data.education?.forEach((edu) => {
        rawText += `Education: ${edu.degree} at ${edu.institution}\n`;
      });

      data.projects?.forEach((proj) => {
        rawText += `Project: ${proj.name}\n${proj.description}\n`;
      });

      if (data.skills) {
        rawText += "Skills: " + Object.values(data.skills).join(", ") + "\n";
      }

      const res = await api.post("/resume/analyze-text", {
        resumeText: rawText,
        jobRole: atsJobRole,
        jobDescription: atsJobDescription,
      });

      if (res.data?.success) {
        setAtsFeedback(res.data.feedback);
      }
    } catch (err) {
      alert("Failed to run ATS Analysis. Please try again.");
    } finally {
      setAtsLoading(false);
    }
  };

  const [openSection, setOpenSection] = useState("personalInfo");

  const [data, setData] = useState({
    personalInfo: {},
    education: [],
    experience: [],
    projects: [],
    skills: {},
    certifications: [],
    achievements: [],
    leadership: [],
    interests: [],
    template: "elite",
  });

  const [settings, setSettings] = useState({
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    primaryColor: "#000000",
    spacing: "normal",
    margins: "normal",
  });

  // Image Crop State
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [imgSrc, setImgSrc] = useState("");
  const [crop, setCrop] = useState({ unit: "%", width: 50, aspect: 1 });
  const [completedCrop, setCompletedCrop] = useState(null);
  const imgRef = useRef(null);

  

  
  const handleExportPDF = async () => {
    if (!printRef.current) return;
    try {
      setIsExporting(true);
      
      // Get the raw HTML of the current template
      const htmlContent = printRef.current.innerHTML;

      // Send to backend Puppeteer engine
      const response = await api.post('/export/pdf', {
        htmlContent,
        template: data.template
      }, {
        responseType: 'blob' // Important: Expect a binary blob
      });

      // Create a blob link to trigger standard browser download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.personalInfo?.fullName?.replace(/\s+/g, '_') || 'AIHireX'}_Resume.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (err) {
      console.error("PDF Export failed:", err);
      alert("Failed to export PDF. Please ensure the backend is running and Puppeteer is installed.");
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const res = await api.get(`/resume/${id}`);
        const fetched = res.data;
        setData({
          personalInfo: fetched.personalInfo || {},
          education: fetched.education || [],
          experience: fetched.experience || [],
          projects: fetched.projects || [],
          skills: fetched.skills || {},
          certifications: fetched.certifications || [],
          achievements: fetched.achievements || [],
          leadership: fetched.leadership || [],
          interests: fetched.interests || [],
          template: fetched.template || "elite",
          targetCompany: fetched.targetCompany || "",
          targetRole: fetched.targetRole || "",
        });
        if (fetched.settings) setSettings(fetched.settings);
        if (fetched.score !== undefined) {
           setAtsFeedback({
              score: fetched.score,
              roleMatchScore: fetched.roleMatchScore || 0,
              healthScore: fetched.healthScore || 0,
              breakdown: fetched.breakdown || {},
              missingKeywords: fetched.missingKeywords || [],
              recommendedSkills: fetched.recommendedSkills || [],
              strengths: fetched.strengths || [],
              areasForImprovement: fetched.areasForImprovement || [],
              optimizationSuggestions: fetched.optimizationSuggestions || [],
              sectionCompleteness: fetched.sectionCompleteness || [],
              calculationLogs: fetched.calculationLogs || []
           });
           setAtsJobRole(fetched.jobRole || "");
           setAtsJobDescription(fetched.jobDescription || "");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResume();
  }, [id]);

  // Debounced Auto-Save
  useEffect(() => {
    if (loading) return;
    setSaveStatus("Saving...");
    const timer = setTimeout(async () => {
      try {
        await api.put(`/resume/${id}`, { ...data, settings });
        setSaveStatus("Saved");
        setTimeout(() => setSaveStatus(""), 2000);
      } catch (err) {
        console.error("Auto-save failed", err);
        setSaveStatus("Save Failed");
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [data, settings, id, loading]);

  // Automatic ATS Recalculation on significant idle
  useEffect(() => {
    if (loading || !data.personalInfo?.fullName) return;
    const timer = setTimeout(() => {
       if (activeTab === 'ats' && !atsLoading) {
           runAtsAnalysis(false); // Force visual update when in ATS tab
       } else if (!atsLoading) {
           runAtsAnalysis(true); // Silent update in background
       }
    }, 8000); // 8 seconds idle triggers an ATS rescan
    return () => clearTimeout(timer);
  }, [data, atsJobRole]);

  const updateData = (section, value) => {
    setData((prev) => ({ ...prev, [section]: value }));
  };

  const updatePersonalInfo = (e) => {
    setData((prev) => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [e.target.name]: e.target.value },
    }));
  };

  const updateArrayItem = (section, index, field, value) => {
    setData((prev) => {
      const arr = [...prev[section]];
      arr[index][field] = value;
      return { ...prev, [section]: arr };
    });
  };

  const addArrayItem = (section, emptyItem) => {
    setData((prev) => ({ ...prev, [section]: [...prev[section], emptyItem] }));
  };

  const removeArrayItem = (section, index) => {
    setData((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  };

  // Photo Crop Logic
  const onSelectFile = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.addEventListener("load", () =>
        setImgSrc(reader.result?.toString() || ""),
      );
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSavePhoto = () => {
    if (!completedCrop || !imgRef.current) return;
    const canvas = document.createElement("canvas");
    const image = imgRef.current;
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = completedCrop.width;
    canvas.height = completedCrop.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      completedCrop.width,
      completedCrop.height,
    );
    const base64Image = canvas.toDataURL("image/jpeg");
    setData((prev) => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, photo: base64Image },
    }));
    setShowPhotoModal(false);
  };

  if (loading)
    return <div className="p-10 text-white text-center">Loading Editor...</div>;

  const renderLivePreview = () => {
    const props = { data, settings };
    return (
      <div
        style={{
          transform: "scale(0.8) translateY(-10%)",
          transformOrigin: "top center",
        }}
      >
        <div
          ref={printRef}
          className="bg-white drop-shadow-2xl mx-auto"
          style={{
            width: "794px",
            minHeight: "1122px",
            fontFamily: settings.fontFamily,
            fontSize: settings.fontSize,
            color: "#333",
          }}
        >
          {data.template === "elite" && <TemplateElite {...props} />}
          {data.template === "amazon" && <TemplateAmazon {...props} />}
          {data.template === "fresher" && <TemplateFresher {...props} />}
          {data.template === "startup" && <TemplateStartup {...props} />}
          {data.template === "academic" && <TemplateAcademic {...props} />}
        </div>
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col bg-[#000000] -m-6">
      {/* Top Bar */}
      <div className="h-16 border-b border-[#262626] bg-[#0a0a0a] flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} />
          </Button>
          <h1 className="text-lg font-bold text-white">Resume Editor</h1>
          {saveStatus && (
            <span className="text-xs font-medium text-[#a3a3a3] flex items-center gap-1 bg-[#171717] px-2 py-1 rounded-md">
              {saveStatus === "Saved" ? (
                <CheckCircle size={12} className="text-emerald-500" />
              ) : (
                <Save size={12} />
              )}
              {saveStatus}
            </span>
          )}
        </div>
        <div className="flex gap-3">
          <Button
            onClick={handleExportPDF}
            disabled={isExporting}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Download size={16} className="mr-2" /> {isExporting ? "Exporting PDF..." : "Download PDF"}
          </Button>
          <Button
            onClick={() =>
              navigate("/interview-prep", {
                state: {
                  resumeId: id,
                  targetCompany: data.targetCompany,
                  targetRole: data.targetRole,
                },
              })
            }
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Start Mock Interview
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Editor Tools */}
        <div className="w-[400px] flex flex-col border-r border-[#262626] bg-[#0a0a0a] shrink-0">
          <div className="flex border-b border-[#262626]">
            <button
              className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 ${activeTab === "content" ? "text-white border-b-2 border-blue-500 bg-[#171717]" : "text-[#a3a3a3] hover:text-white"}`}
              onClick={() => setActiveTab("content")}
            >
              <LayoutTemplate size={16} /> Content
            </button>
            <button
              className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 ${activeTab === "design" ? "text-white border-b-2 border-blue-500 bg-[#171717]" : "text-[#a3a3a3] hover:text-white"}`}
              onClick={() => setActiveTab("design")}
            >
              <Palette size={16} /> Design
            </button>
            <button
              className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 ${activeTab === "ats" ? "text-white border-b-2 border-blue-500 bg-[#171717]" : "text-[#a3a3a3] hover:text-white"}`}
              onClick={() => setActiveTab("ats")}
            >
              <Bot size={16} /> ATS
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            {activeTab === "content" && (
              <div className="space-y-4">
                {/* Profile Photo Upload */}
                <div className="bg-[#111113] p-4 rounded-lg border border-[#262626]">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <ImageIcon size={16} /> Profile Photo
                  </h3>
                  <div className="flex items-center gap-4">
                    {data.personalInfo.photo ? (
                      <div className="relative group">
                        <img
                          src={data.personalInfo.photo}
                          alt="Profile"
                          className="w-16 h-16 rounded-full object-cover border-2 border-[#262626]"
                        />
                        <button
                          onClick={() =>
                            updateData("personalInfo", {
                              ...data.personalInfo,
                              photo: "",
                            })
                          }
                          className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-[#171717] border-2 border-dashed border-[#262626] flex items-center justify-center text-[#a3a3a3]">
                        <ImageIcon size={20} />
                      </div>
                    )}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setShowPhotoModal(true)}
                    >
                      Upload Photo
                    </Button>
                  </div>
                </div>

                {/* Personal Info */}
                <div className="bg-[#111113] border border-[#262626] rounded-lg overflow-hidden">
                  <button
                    className="w-full p-3 flex justify-between text-sm font-bold text-white hover:bg-[#171717]"
                    onClick={() =>
                      setOpenSection(
                        openSection === "personal" ? "" : "personal",
                      )
                    }
                  >
                    Personal Info{" "}
                    <span>{openSection === "personal" ? "−" : "+"}</span>
                  </button>
                  {openSection === "personal" && (
                    <div className="p-3 border-t border-[#262626] space-y-3">
                      <Input
                        name="fullName"
                        placeholder="Full Name"
                        value={data.personalInfo.fullName || ""}
                        onChange={updatePersonalInfo}
                      />
                      <Input
                        name="title"
                        placeholder="Job Title"
                        value={data.personalInfo.title || ""}
                        onChange={updatePersonalInfo}
                      />
                      <Input
                        name="email"
                        placeholder="Email"
                        value={data.personalInfo.email || ""}
                        onChange={updatePersonalInfo}
                      />
                      <Input
                        name="phone"
                        placeholder="Phone"
                        value={data.personalInfo.phone || ""}
                        onChange={updatePersonalInfo}
                      />
                      <textarea
                        name="summary"
                        placeholder="Summary"
                        value={data.personalInfo.summary || ""}
                        onChange={updatePersonalInfo}
                        className="w-full bg-[#0a0a0a] border border-[#262626] rounded-md p-2 text-sm text-white min-h-[80px]"
                      />
                    </div>
                  )}
                </div>

                {/* Experience */}
                <div className="bg-[#111113] border border-[#262626] rounded-lg overflow-hidden">
                  <button
                    className="w-full p-3 flex justify-between text-sm font-bold text-white hover:bg-[#171717]"
                    onClick={() =>
                      setOpenSection(openSection === "exp" ? "" : "exp")
                    }
                  >
                    Experience <span>{openSection === "exp" ? "−" : "+"}</span>
                  </button>
                  {openSection === "exp" && (
                    <div className="p-3 border-t border-[#262626] space-y-4">
                      {data.experience.map((exp, idx) => (
                        <div
                          key={idx}
                          className="bg-[#0a0a0a] p-3 rounded-md border border-[#262626] relative group"
                        >
                          <button
                            onClick={() => removeArrayItem("experience", idx)}
                            className="absolute top-2 right-2 text-red-400 opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 size={14} />
                          </button>
                          <Input
                            placeholder="Company"
                            value={exp.company || ""}
                            onChange={(e) =>
                              updateArrayItem(
                                "experience",
                                idx,
                                "company",
                                e.target.value,
                              )
                            }
                            className="mb-2"
                          />
                          <Input
                            placeholder="Role"
                            value={exp.role || ""}
                            onChange={(e) =>
                              updateArrayItem(
                                "experience",
                                idx,
                                "role",
                                e.target.value,
                              )
                            }
                            className="mb-2"
                          />
                          <Input
                            placeholder="Duration"
                            value={exp.duration || ""}
                            onChange={(e) =>
                              updateArrayItem(
                                "experience",
                                idx,
                                "duration",
                                e.target.value,
                              )
                            }
                            className="mb-2"
                          />
                          <textarea
                            placeholder="Description"
                            value={exp.description || ""}
                            onChange={(e) =>
                              updateArrayItem(
                                "experience",
                                idx,
                                "description",
                                e.target.value,
                              )
                            }
                            className="w-full bg-[#111113] border border-[#262626] rounded-md p-2 text-sm text-white min-h-[80px]"
                          />
                        </div>
                      ))}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          addArrayItem("experience", {
                            company: "",
                            role: "",
                            duration: "",
                            description: "",
                          })
                        }
                        className="w-full"
                      >
                        <Plus size={14} className="mr-1" /> Add Experience
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "design" && (
              <div className="space-y-6">
                {/* Template Selection */}
                <div>
                  <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3 block">
                    Template
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {["elite", "amazon", "startup", "fresher", "academic"].map(
                      (tmpl) => (
                        <div
                          key={tmpl}
                          onClick={() => updateData("template", tmpl)}
                          className={`p-2 border rounded-md text-center text-sm font-medium cursor-pointer capitalize transition-colors ${data.template === tmpl ? "bg-blue-500/20 border-blue-500 text-blue-400" : "bg-[#111113] border-[#262626] text-[#fafafa] hover:border-[#3f3f46]"}`}
                        >
                          {tmpl}
                        </div>
                      ),
                    )}
                  </div>
                </div>

                {/* Typography */}
                <div>
                  <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3 block flex items-center gap-2">
                    <Type size={14} /> Typography
                  </label>
                  <select
                    value={settings.fontFamily}
                    onChange={(e) =>
                      setSettings({ ...settings, fontFamily: e.target.value })
                    }
                    className="w-full bg-[#111113] border border-[#262626] text-white rounded-md p-2 text-sm mb-3 outline-none"
                  >
                    {FONTS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center justify-between text-sm text-white">
                    <span>Font Size</span>
                    <select
                      value={settings.fontSize}
                      onChange={(e) =>
                        setSettings({ ...settings, fontSize: e.target.value })
                      }
                      className="bg-[#111113] border border-[#262626] rounded-md p-1 outline-none"
                    >
                      <option value="12px">Small</option>
                      <option value="14px">Normal</option>
                      <option value="16px">Large</option>
                    </select>
                  </div>
                </div>

                {/* Colors */}
                <div>
                  <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3 block flex items-center gap-2">
                    <Palette size={14} /> Primary Color
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() =>
                          setSettings({ ...settings, primaryColor: c })
                        }
                        className={`w-8 h-8 rounded-full border-2 transition-transform ${settings.primaryColor === c ? "scale-110 border-white shadow-[0_0_10px_rgba(255,255,255,0.3)]" : "border-transparent hover:scale-105"}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                {/* Spacing */}
                <div>
                  <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3 block">
                    Layout Spacing
                  </label>
                  <div className="flex items-center justify-between text-sm text-white mb-2">
                    <span>Line Spacing</span>
                    <select
                      value={settings.spacing}
                      onChange={(e) =>
                        setSettings({ ...settings, spacing: e.target.value })
                      }
                      className="bg-[#111113] border border-[#262626] rounded-md p-1 outline-none"
                    >
                      <option value="tight">Tight</option>
                      <option value="normal">Normal</option>
                      <option value="loose">Loose</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between text-sm text-white">
                    <span>Page Margins</span>
                    <select
                      value={settings.margins}
                      onChange={(e) =>
                        setSettings({ ...settings, margins: e.target.value })
                      }
                      className="bg-[#111113] border border-[#262626] rounded-md p-1 outline-none"
                    >
                      <option value="tight">Tight</option>
                      <option value="normal">Normal</option>
                      <option value="loose">Loose</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
            {activeTab === "ats" && (
              <div className="space-y-6">
                <div className="bg-[#111113] border border-[#262626] rounded-lg p-4">
                  <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                    <Target size={16} className="text-blue-400" /> Target Job Role
                  </h3>
                  <Input 
                    placeholder="e.g. Senior Frontend Developer" 
                    value={atsJobRole}
                    onChange={(e) => setAtsJobRole(e.target.value)}
                    className="mb-3 bg-[#0a0a0a]"
                  />
                  <textarea 
                    placeholder="Paste Job Description (Optional)" 
                    value={atsJobDescription}
                    onChange={(e) => setAtsJobDescription(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-[#262626] rounded-md p-2 text-sm text-white min-h-[80px] mb-3"
                  />
                  <Button 
                    onClick={runAtsAnalysis} 
                    disabled={atsLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {atsLoading ? "Analyzing Resume..." : (atsFeedback ? "Re-Run Analysis" : "Run ATS Analysis")}
                  </Button>
                </div>

                {atsLoading && (
                  <div className="flex flex-col items-center justify-center py-10 space-y-4">
                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm text-[#a3a3a3]">Scanning with AI...</p>
                  </div>
                )}

                {!atsLoading && atsFeedback && (
                  <div className="space-y-6 pb-20">
                    {/* Top Scores */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-[#111113] border border-[#262626] rounded-xl p-4 flex flex-col items-center justify-center text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/10 rounded-bl-full"></div>
                        <svg width="80" height="80" className="transform -rotate-90">
                          <circle cx="40" cy="40" r="36" stroke="#262626" strokeWidth="8" fill="none" />
                          <circle cx="40" cy="40" r="36" stroke={atsFeedback.score > 75 ? "#10b981" : atsFeedback.score > 50 ? "#f59e0b" : "#ef4444"} strokeWidth="8" fill="none" strokeDasharray="226" strokeDashoffset={226 - (226 * atsFeedback.score) / 100} className="transition-all duration-1000 ease-out" />
                        </svg>
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center mt-[-8px]">
                          <span className="text-2xl font-black text-white">{atsFeedback.score}</span>
                        </div>
                        <span className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mt-2">Overall ATS Score</span>
                      </div>
                      
                      <div className="grid grid-rows-2 gap-2">
                         <div className="bg-[#111113] border border-[#262626] rounded-xl p-3 flex flex-col justify-center">
                           <span className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-wider mb-1">Role Match</span>
                           <div className="flex items-end gap-2">
                             <span className="text-xl font-bold text-white">{atsFeedback.roleMatchScore}%</span>
                             <div className="flex-1 h-2 bg-[#262626] rounded-full overflow-hidden mb-1">
                               <div className="h-full bg-indigo-500" style={{ width: `${atsFeedback.roleMatchScore}%` }}></div>
                             </div>
                           </div>
                         </div>
                         <div className="bg-[#111113] border border-[#262626] rounded-xl p-3 flex flex-col justify-center">
                           <span className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-wider mb-1">Resume Health</span>
                           <div className="flex items-end gap-2">
                             <span className="text-xl font-bold text-white">{atsFeedback.healthScore}%</span>
                             <div className="flex-1 h-2 bg-[#262626] rounded-full overflow-hidden mb-1">
                               <div className="h-full bg-emerald-500" style={{ width: `${atsFeedback.healthScore}%` }}></div>
                             </div>
                           </div>
                         </div>
                      </div>
                    </div>

                    {/* Breakdown Progress Bars */}
                    <div className="bg-[#111113] border border-[#262626] rounded-lg p-4 space-y-4">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Category Breakdown</h4>
                      {Object.entries(atsFeedback.breakdown || {}).map(([key, value]) => (
                        <div key={key}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-[#a3a3a3] capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                            <span className="text-white font-medium">{value}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-[#262626] rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${value}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Deterministic Scoring Audit Log */}
                    {atsFeedback.calculationLogs && atsFeedback.calculationLogs.length > 0 && (
                      <div className="bg-[#111113] border border-[#262626] rounded-lg p-4 space-y-3">
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
                          <CheckCircle size={14} className="text-blue-400" /> Scoring Audit Log
                        </h4>
                        <div className="space-y-2">
                          {atsFeedback.calculationLogs.map((log, i) => (
                            <div key={i} className="text-xs text-[#a3a3a3] font-mono leading-tight bg-[#0a0a0a] p-2 rounded border border-[#262626]">
                              {log}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Missing Keywords & Recommended Skills */}
                    <div className="space-y-3">
                       <h4 className="text-xs font-bold text-white uppercase tracking-wider">Critical Missing Keywords</h4>
                       <div className="flex flex-wrap gap-2">
                         {(atsFeedback.missingKeywords || []).map((kw, i) => (
                           <span key={i} className="bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider">
                             {kw}
                           </span>
                         ))}
                       </div>
                    </div>

                    <div className="space-y-3">
                       <h4 className="text-xs font-bold text-white uppercase tracking-wider">Recommended Skills to Add</h4>
                       <div className="flex flex-wrap gap-2">
                         {(atsFeedback.recommendedSkills || []).map((kw, i) => (
                           <span key={i} className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider">
                             + {kw}
                           </span>
                         ))}
                       </div>
                    </div>

                    {/* Strengths & Weaknesses */}
                    <div className="grid grid-cols-1 gap-3">
                      <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-lg p-4">
                        <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2 mb-2">
                          <CheckCircleIcon size={14} /> Strengths
                        </h4>
                        <ul className="space-y-2">
                          {(atsFeedback.strengths || []).map((s, i) => (
                            <li key={i} className="text-sm text-[#a3a3a3] flex items-start gap-2">
                              <span className="text-emerald-500 mt-1">•</span> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="bg-red-500/5 border border-red-500/10 rounded-lg p-4">
                        <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-2 mb-2">
                          <AlertTriangle size={14} /> Areas for Improvement
                        </h4>
                        <ul className="space-y-2">
                          {(atsFeedback.areasForImprovement || []).map((s, i) => (
                            <li key={i} className="text-sm text-[#a3a3a3] flex items-start gap-2">
                              <span className="text-red-500 mt-1">•</span> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Optimization Suggestions */}
                    <div className="bg-blue-500/5 border border-blue-500/10 rounded-lg p-4">
                      <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-2 mb-3">
                        <Bot size={14} /> ATS Optimization Steps
                      </h4>
                      <ul className="space-y-3 text-sm text-[#a3a3a3]">
                        {(atsFeedback.optimizationSuggestions || []).map((s, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold">{i+1}</span>
                            <p className="leading-tight mt-0.5">{s}</p>
                          </li>
                        ))}
                      </ul>
                    </div>

                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Area - Live Preview Canvas */}
        <div className="flex-1 bg-[#171717] overflow-auto flex justify-center items-start pt-10">
          {renderLivePreview()}
        </div>
      </div>

      {/* Photo Crop Modal */}
      {showPhotoModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <Card className="max-w-md w-full bg-[#0a0a0a] border-[#262626]">
            <div className="p-4 border-b border-[#262626] flex justify-between items-center">
              <h2 className="text-lg font-bold text-white">
                Crop Profile Photo
              </h2>
              <button
                onClick={() => setShowPhotoModal(false)}
                className="text-[#a3a3a3] hover:text-white text-xl"
              >
                &times;
              </button>
            </div>
            <div className="p-4 flex flex-col items-center">
              <input
                type="file"
                accept="image/*"
                onChange={onSelectFile}
                className="mb-4 text-sm text-white w-full"
              />
              {imgSrc && (
                <ReactCrop
                  crop={crop}
                  onChange={(_, percentCrop) => setCrop(percentCrop)}
                  onComplete={(c) => setCompletedCrop(c)}
                  aspect={1}
                  circularCrop
                  className="max-h-[300px]"
                >
                  <img
                    ref={imgRef}
                    src={imgSrc}
                    alt="Crop me"
                    className="max-h-[300px] w-auto object-contain"
                  />
                </ReactCrop>
              )}
            </div>
            <div className="p-4 border-t border-[#262626] flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => setShowPhotoModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSavePhoto}
                disabled={!completedCrop?.width || !completedCrop?.height}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Save Photo
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ResumeEditor;
