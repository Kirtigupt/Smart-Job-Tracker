import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Award,
  Flame,
  PlayCircle,
  Code,
  Target,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  BookOpen,
} from "lucide-react";
import api from "../services/api";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";

export default function LearningModule() {
  const { domain, topic } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // Gamification & Progress State
  const [totalXp, setTotalXp] = useState(0);
  const [completedTopics, setCompletedTopics] = useState({});
  const [expandedTopics, setExpandedTopics] = useState({});
  const [mcqAnswers, setMcqAnswers] = useState({}); // tracking if they got it right

  // Load saved progress
  useEffect(() => {
    const savedXp = localStorage.getItem("aihirex_total_xp");
    if (savedXp) setTotalXp(parseInt(savedXp, 10));

    const savedProgress = localStorage.getItem(`aihirex_course_${topic}`);
    if (savedProgress) setCompletedTopics(JSON.parse(savedProgress));
  }, [topic]);

  // Fetch data
  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        const response = await api.post("/roadmap/generate-topic", {
          domain: decodeURIComponent(domain),
          topic: decodeURIComponent(topic),
        });
        setData(response.data);
        if (response.data.subtopics && response.data.subtopics.length > 0) {
          setExpandedTopics({ [response.data.subtopics[0].title]: true });
        }
      } catch (err) {
        setError("Failed to generate learning module.");
      } finally {
        setLoading(false);
      }
    };
    fetchCourseData();
  }, [domain, topic]);

  const toggleTopic = (title) => {
    setExpandedTopics((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const markComplete = (subtopicTitle, xpReward) => {
    if (completedTopics[subtopicTitle]) return; // already complete

    const newCompleted = { ...completedTopics, [subtopicTitle]: true };
    setCompletedTopics(newCompleted);
    localStorage.setItem(
      `aihirex_course_${topic}`,
      JSON.stringify(newCompleted),
    );

    const newXp = totalXp + (xpReward || 50);
    setTotalXp(newXp);
    localStorage.setItem("aihirex_total_xp", newXp.toString());
  };

  const handleMcqSelect = (
    subtopicTitle,
    optionIndex,
    correctIndex,
    xpReward,
  ) => {
    if (mcqAnswers[subtopicTitle]) return; // Already answered

    const isCorrect = optionIndex === correctIndex;
    setMcqAnswers((prev) => ({
      ...prev,
      [subtopicTitle]: { selected: optionIndex, isCorrect },
    }));

    if (isCorrect) {
      const newXp = totalXp + (xpReward || 20);
      setTotalXp(newXp);
      localStorage.setItem("aihirex_total_xp", newXp.toString());
    }
  };

  if (loading) {
    return (
      <div className="w-full h-screen flex flex-col items-center justify-center bg-[#050505]">
        <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
        <h2 className="mt-6 text-xl font-bold text-white animate-pulse">
          Generating your interactive ${decodeURIComponent(topic)} course...
        </h2>
        <p className="text-[#a3a3a3] mt-2">
          Curating videos, challenges, and MCQs...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="w-full h-screen flex flex-col items-center justify-center bg-[#050505]">
        <h2 className="text-xl font-bold text-red-500">
          {error || "Course not found."}
        </h2>
        <Button onClick={() => navigate(-1)} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  const completionPercent =
    Math.round(
      (Object.keys(completedTopics).length / data.subtopics.length) * 100,
    ) || 0;

  return (
    <div className="w-full min-h-screen bg-[#050505] text-[#fafafa] pb-20">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur-md border-b border-[#262626] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/roadmap")}
            className="text-[#a3a3a3] hover:text-white transition-colors bg-transparent border-none cursor-pointer p-0"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-lg font-bold m-0 leading-none">{data.topic}</h1>
            <span className="text-xs text-[#a3a3a3] uppercase tracking-wider">
              {decodeURIComponent(domain)}
            </span>
          </div>
        </div>

        {/* Gamification Stats */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-orange-400 font-bold bg-orange-500/10 px-3 py-1.5 rounded-lg border border-orange-500/20">
            <Flame size={16} /> 12 Day Streak
          </div>
          <div className="flex items-center gap-2 text-purple-400 font-bold bg-purple-500/10 px-3 py-1.5 rounded-lg border border-purple-500/20">
            <Award size={16} /> {totalXp} XP
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-[#fafafa] uppercase tracking-wider">
                Progress
              </div>
              <div className="text-xs text-[#a3a3a3]">
                {completionPercent}% Completed
              </div>
            </div>
            <div className="w-10 h-10 rounded-full border-4 border-[#262626] flex items-center justify-center relative">
              <svg
                className="absolute inset-0 w-full h-full -rotate-90"
                viewBox="0 0 36 36"
              >
                <path
                  className="text-emerald-500"
                  strokeDasharray={`${completionPercent}, 100`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                />
              </svg>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto mt-8 px-4 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar: Course Curriculum */}
        <aside className="lg:col-span-1 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#a3a3a3] mb-4">
            Course Curriculum
          </h2>
          <div className="space-y-2">
            {data.subtopics.map((sub, idx) => {
              const isCompleted = completedTopics[sub.title];
              return (
                <button
                  key={idx}
                  onClick={() => toggleTopic(sub.title)}
                  className={`w-full text-left p-3 rounded-lg border transition-all flex items-start gap-3 bg-transparent cursor-pointer
                    ${expandedTopics[sub.title] ? "border-blue-500 bg-blue-500/5" : "border-[#262626] hover:border-[#3f3f46]"}
                  `}
                >
                  <div
                    className={`mt-0.5 ${isCompleted ? "text-emerald-500" : "text-[#a3a3a3]"}`}
                  >
                    {isCompleted ? (
                      <CheckCircle size={16} />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-current"></div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div
                      className={`text-sm font-semibold ${isCompleted ? "text-[#a3a3a3]" : "text-white"}`}
                    >
                      {sub.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="lg:col-span-3 space-y-8">
          {data.subtopics.map((sub, idx) => {
            if (!expandedTopics[sub.title]) return null;
            const isCompleted = completedTopics[sub.title];

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#111113] border border-[#262626] rounded-2xl overflow-hidden shadow-2xl"
              >
                {/* Topic Header */}
                <div className="bg-[#1a1a1a] p-6 border-b border-[#262626] flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-2">
                      {sub.title}
                    </h2>
                    <div className="flex items-center gap-4 text-sm font-semibold">
                      <span className="text-blue-400 flex items-center gap-1">
                        <Target size={14} /> {data.difficulty}
                      </span>
                      <span className="text-purple-400 flex items-center gap-1">
                        <Award size={14} /> +{sub.xpReward} XP
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-8">
                  {/* Theory / Explanation */}
                  <div className="prose prose-invert max-w-none text-[#a3a3a3] leading-relaxed">
                    {sub.explanation.split("\n\n").map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>

                  {/* Video Embed */}
                  {sub.youtubeEmbedUrl && (
                    <div className="rounded-xl overflow-hidden border border-[#262626] aspect-video">
                      <iframe
                        className="w-full h-full"
                        src={sub.youtubeEmbedUrl}
                        title="YouTube video player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    </div>
                  )}

                  {/* Interactive MCQ */}
                  {sub.mcq && (
                    <div className="bg-[#1a1a1a] rounded-xl border border-[#262626] p-6">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                        <PlayCircle size={18} className="text-blue-500" />{" "}
                        Concept Check
                      </h3>
                      <p className="text-[#e5e5e5] mb-4">{sub.mcq.question}</p>

                      <div className="space-y-2">
                        {sub.mcq.options.map((opt, i) => {
                          const answerState = mcqAnswers[sub.title];
                          let btnClass =
                            "border-[#262626] hover:border-blue-500 bg-[#111113] text-[#a3a3a3]";

                          if (answerState) {
                            if (i === sub.mcq.correctIndex) {
                              btnClass =
                                "border-emerald-500 bg-emerald-500/10 text-emerald-500";
                            } else if (i === answerState.selected) {
                              btnClass =
                                "border-red-500 bg-red-500/10 text-red-500";
                            }
                          }

                          return (
                            <button
                              key={i}
                              disabled={!!answerState}
                              onClick={() =>
                                handleMcqSelect(
                                  sub.title,
                                  i,
                                  sub.mcq.correctIndex,
                                  20,
                                )
                              }
                              className={`w-full text-left p-4 rounded-lg border transition-all cursor-pointer font-medium ${btnClass}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {mcqAnswers[sub.title] && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className={`mt-4 p-4 rounded-lg text-sm font-medium ${mcqAnswers[sub.title].isCorrect ? "bg-emerald-500/10 text-emerald-400" : "bg-orange-500/10 text-orange-400"}`}
                        >
                          <span className="font-bold">
                            {mcqAnswers[sub.title].isCorrect
                              ? "Correct! +20 XP"
                              : "Incorrect."}
                          </span>{" "}
                          {sub.mcq.explanation}
                        </motion.div>
                      )}
                    </div>
                  )}

                  {/* Coding Challenge */}
                  {sub.codingChallenge && (
                    <div className="bg-[#0a0a0a] rounded-xl border border-[#262626] overflow-hidden">
                      <div className="bg-[#1a1a1a] p-4 border-b border-[#262626] flex items-center gap-2">
                        <Code size={16} className="text-purple-500" />
                        <span className="font-bold text-white uppercase tracking-wider text-xs">
                          Coding Exercise
                        </span>
                      </div>
                      <div className="p-6">
                        <h4 className="text-lg font-bold text-white mb-2">
                          {sub.codingChallenge.title}
                        </h4>
                        <p className="text-[#a3a3a3] text-sm mb-4">
                          {sub.codingChallenge.description}
                        </p>

                        <div className="bg-[#111113] p-4 rounded border border-[#262626] font-mono text-xs text-blue-400 mb-4">
                          // Try implementing this in your local environment.
                        </div>

                        <details className="group">
                          <summary className="text-xs font-bold text-purple-400 cursor-pointer outline-none list-none flex items-center gap-1">
                            <ChevronRight
                              size={14}
                              className="group-open:rotate-90 transition-transform"
                            />{" "}
                            View Hint
                          </summary>
                          <div className="mt-2 text-sm text-[#a3a3a3] bg-purple-500/10 p-3 rounded border border-purple-500/20">
                            {sub.codingChallenge.hint}
                          </div>
                        </details>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Action */}
                <div className="bg-[#1a1a1a] p-6 border-t border-[#262626] flex justify-end">
                  <Button
                    size="lg"
                    onClick={() => markComplete(sub.title, sub.xpReward)}
                    disabled={isCompleted}
                    className={`font-bold ${isCompleted ? "bg-emerald-500 text-white hover:bg-emerald-600" : "bg-blue-600 hover:bg-blue-500 text-white"}`}
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircle size={18} className="mr-2" /> Completed
                      </>
                    ) : (
                      "Mark as Complete & Get XP"
                    )}
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
