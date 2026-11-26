import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import * as faceapi from "@vladmandic/face-api";
import api from "../services/api";
import { Card, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import {
  Mic,
  MicOff,
  Lightbulb,
  XSquare,
  ArrowRight,
  Activity,
  Smile,
  Meh,
  Frown,
  AlertCircle,
  Building,
} from "lucide-react";

const InterviewSession = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { questionsData, role } = location.state || {};

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [answerText, setAnswerText] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [userAnswers, setUserAnswers] = useState([]);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [isEvaluatingAnswer, setIsEvaluatingAnswer] = useState(false);
  const { targetCompany } = location.state || {};

  // AI Emotion Tracking State
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [liveEmotion, setLiveEmotion] = useState({
    expression: "neutral",
    confidence: 100,
  });
  const [sessionEmotionData, setSessionEmotionData] = useState([]);

  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const prevAnswerRef = useRef("");

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const faceDetectionInterval = useRef(null);

  // Load Models
  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = "/models";
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
        startWebcam();
      } catch (error) {
        console.error("Failed to load face-api models", error);
      }
    };
    loadModels();

    return () => {
      if (faceDetectionInterval.current)
        clearInterval(faceDetectionInterval.current);
      stopWebcam();
    };
  }, []);

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Webcam access denied", err);
    }
  };

  const stopWebcam = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
    }
  };

  const handleVideoPlay = () => {
    if (faceDetectionInterval.current)
      clearInterval(faceDetectionInterval.current);

    faceDetectionInterval.current = setInterval(async () => {
      if (
        !videoRef.current ||
        videoRef.current.paused ||
        videoRef.current.ended
      )
        return;

      const detections = await faceapi
        .detectSingleFace(
          videoRef.current,
          new faceapi.TinyFaceDetectorOptions(),
        )
        .withFaceLandmarks()
        .withFaceExpressions();

      if (detections) {
        // Draw to canvas overlay (optional for UI)
        if (canvasRef.current) {
          const displaySize = {
            width: videoRef.current.videoWidth,
            height: videoRef.current.videoHeight,
          };
          faceapi.matchDimensions(canvasRef.current, displaySize);
          const resizedDetections = faceapi.resizeResults(
            detections,
            displaySize,
          );
          canvasRef.current
            .getContext("2d")
            .clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          faceapi.draw.drawDetections(canvasRef.current, resizedDetections);
        }

        // Extract primary emotion
        const expressions = detections.expressions;
        const sorted = Object.entries(expressions).sort((a, b) => b[1] - a[1]);
        const primaryExpression = sorted[0][0];

        const confidenceScore =
          Math.round((expressions.neutral + expressions.happy) * 100) || 50;

        setLiveEmotion({
          expression: primaryExpression,
          confidence: confidenceScore,
        });

        setSessionEmotionData((prev) => [
          ...prev,
          { expression: primaryExpression, confidence: confidenceScore },
        ]);
      }
    }, 1000); // Analyze every 1 second
  };

  useEffect(() => {
    if (!questionsData) {
      navigate("/interview-prep");
      return;
    }
    const flatQuestions = [];
    if (questionsData.technical)
      flatQuestions.push(
        ...questionsData.technical.map((q) => ({
          ...q,
          category: "Technical Skills",
          color: "cyan",
        })),
      );
    if (questionsData.systemDesign)
      flatQuestions.push(
        ...questionsData.systemDesign.map((q) => ({
          ...q,
          category: "System Design",
          color: "emerald",
        })),
      );
    if (questionsData.behavioral)
      flatQuestions.push(
        ...questionsData.behavioral.map((q) => ({
          ...q,
          category: "Behavioral",
          color: "blue",
        })),
      );
    if (questionsData.hr)
      flatQuestions.push(
        ...questionsData.hr.map((q) => ({
          ...q,
          category: "HR / Cultural Fit",
          color: "indigo",
        })),
      );
    setQuestions(flatQuestions);
  }, [questionsData, navigate]);

  useEffect(() => {
    let timer;
    if (!isFinished && questions.length > 0) {
      timer = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isFinished, questions]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const calculateFinalEmotionStats = () => {
    if (sessionEmotionData.length === 0) return null;

    let happyCount = 0;
    let neutralCount = 0;
    let fearfulCount = 0;
    let totalConfidence = 0;

    sessionEmotionData.forEach((data) => {
      if (data.expression === "happy") happyCount++;
      if (data.expression === "neutral") neutralCount++;
      if (data.expression === "fearful" || data.expression === "sad")
        fearfulCount++;
      totalConfidence += data.confidence;
    });

    const total = sessionEmotionData.length;
    return {
      smileFrequency: Math.round((happyCount / total) * 100),
      focusLevel: Math.round(((happyCount + neutralCount) / total) * 100),
      nervousness: Math.round((fearfulCount / total) * 100),
      avgConfidence: Math.round(totalConfidence / total),
    };
  };

  const handleSubmitAnswer = async () => {
    if (!answerText.trim()) return;
    if (isRecording) handleStopRecording();

    setIsEvaluatingAnswer(true);
    const currentQ = questions[currentIndex];
    const currentQuestionText =
      conversationHistory.length === 0
        ? currentQ.question
        : conversationHistory[conversationHistory.length - 1].followUpQuestion;

    try {
      const response = await api.post("/interview/evaluate-and-followup", {
        conversationHistory,
        currentQuestion: currentQuestionText,
        userAnswer: answerText,
        targetCompany, jobDescription: location.state?.jobDescription || "", interviewMode: location.state?.interviewMode || "",
      });

      setConversationHistory([
        ...conversationHistory,
        {
          question: currentQuestionText,
          answer: answerText,
          evaluation: response.data.evaluation,
          isAcceptable: response.data.isAcceptable,
          followUpQuestion: response.data.followUpQuestion,
        },
      ]);
      setAnswerText("");
    } catch (err) {
      console.error("Failed to evaluate answer", err);
    } finally {
      setIsEvaluatingAnswer(false);
    }
  };

  const handleNextQuestion = async () => {
    if (isRecording) handleStopRecording();

    const currentQ = questions[currentIndex];
    const finalAnswerText =
      answerText ||
      (conversationHistory.length > 0
        ? "See conversation history"
        : "No answer provided.");
    const updatedAnswers = [
      ...userAnswers,
      {
        question: currentQ.question,
        difficulty: currentQ.difficulty,
        answer: finalAnswerText,
        conversationHistory: [...conversationHistory],
      },
    ];

    setUserAnswers(updatedAnswers);
    setAnswerText("");
    setShowHint(false);
    setConversationHistory([]);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsFinished(true);
      await submitEvaluation(updatedAnswers);
    }
  };

  const handleFinishEarly = async () => {
    if (isRecording) handleStopRecording();

    const currentQ = questions[currentIndex];
    const finalAnswerText =
      answerText ||
      (conversationHistory.length > 0
        ? "See conversation history"
        : "No answer provided.");
    const updatedAnswers = [
      ...userAnswers,
      {
        question: currentQ.question,
        difficulty: currentQ.difficulty,
        answer: finalAnswerText,
        conversationHistory: [...conversationHistory],
      },
    ];

    setUserAnswers(updatedAnswers);
    setIsFinished(true);
    await submitEvaluation(updatedAnswers);
  };

  const submitEvaluation = async (finalAnswers) => {
    setIsEvaluating(true);
    stopWebcam();
    if (faceDetectionInterval.current)
      clearInterval(faceDetectionInterval.current);

    const emotionStats = calculateFinalEmotionStats();

    try {
      const response = await api.post("/interview/evaluate", {
        answers: finalAnswers, interviewMode: location.state?.interviewMode || "",
      });
      navigate("/interview-feedback", {
        state: {
          evaluation: response.data,
          role,
          timeElapsed,
          emotionStats,
          companyAttributedCount: questionsData?.companyAttributedCount || 0,
          genericCuratedCount: questionsData?.genericCuratedCount || 0,
          aiQuestionCount: questionsData?.aiQuestionCount || 0
        },
      });
    } catch (err) {
      console.error("Evaluation failed", err);
      alert("Failed to evaluate answers. Returning to dashboard.");
      navigate("/interview-prep");
    }
  };

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();

      prevAnswerRef.current = answerText;

      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onresult = (event) => {
          let currentTranscript = Array.from(event.results)
            .map((result) => result[0].transcript)
            .join("");

          setAnswerText(
            prevAnswerRef.current +
              (prevAnswerRef.current && !prevAnswerRef.current.endsWith(" ")
                ? " "
                : "") +
              currentTranscript,
          );
        };

        recognition.start();
        recognitionRef.current = recognition;
      } else {
        console.warn("Speech recognition is not supported in this browser.");
      }

      setIsRecording(true);
    } catch (err) {
      alert("Microphone access denied or unavailable.");
      console.error(err);
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream
        .getTracks()
        .forEach((track) => track.stop());
    }
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  };

  if (isFinished) {
    return (
      <div className="w-full min-h-[80vh] flex flex-col items-center justify-center p-6 animate-fade-in-up">
        <Card className="p-12 text-center max-w-2xl w-full">
          <div className="w-24 h-24 bg-blue-500/20 text-blue-400 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <Activity size={40} className="text-blue-500" />
          </div>
          <h1 className="text-3xl font-extrabold mb-4 text-[#fafafa] m-0">
            Analyzing Your Interview...
          </h1>
          <p className="text-[#a3a3a3] mb-8">
            AIHireX is currently grading your responses and analyzing your
            behavioral patterns.
          </p>
          <div className="w-full bg-[#262626] rounded-full h-2 overflow-hidden">
            <div className="bg-blue-500 h-2 rounded-full w-full animate-pulse"></div>
          </div>
        </Card>
      </div>
    );
  }

  if (questions.length === 0) return null;

  const currentQ = questions[currentIndex];
  const progressPercentage = ((currentIndex + 1) / questions.length) * 100;

  const getBadgeVariant = (difficulty) => {
    switch (difficulty) {
      case "Advanced":
        return "destructive";
      case "Intermediate":
        return "warning";
      default:
        return "primary";
    }
  };

  return (
    <div className="w-full pb-12 pt-6">
      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Webcam & Emotion AI */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-4 relative shadow-sm">
            <div className="absolute top-6 left-6 z-10 flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${modelsLoaded ? "bg-emerald-500 animate-pulse" : "bg-yellow-500 animate-bounce"}`}
              ></span>
              <span className="text-[10px] font-bold bg-[#0a0a0a]/80 px-2 py-1 rounded backdrop-blur-md text-[#fafafa] border border-[#262626]">
                {modelsLoaded ? "AI ACTIVE" : "LOADING AI..."}
              </span>
            </div>

            <div className="relative rounded-xl overflow-hidden bg-[#0a0a0a] aspect-video flex items-center justify-center border border-[#262626]">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                onPlay={handleVideoPlay}
                className="w-full h-full object-cover"
                style={{ transform: "scaleX(-1)" }}
              />
              <canvas
                ref={canvasRef}
                className="absolute top-0 left-0 w-full h-full pointer-events-none"
              />
              {!modelsLoaded && (
                <div className="absolute inset-0 flex items-center justify-center text-[#a3a3a3] text-sm font-medium">
                  Initializing Neural Networks...
                </div>
              )}
            </div>

            {/* Live Metrics UI */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-[#111113] border border-[#262626] rounded-xl p-3">
                <p className="text-[10px] text-[#a3a3a3] font-bold uppercase tracking-wider mb-1 m-0">
                  Emotion State
                </p>
                <div className="flex items-center gap-2 text-sm font-bold text-[#fafafa] capitalize">
                  {liveEmotion.expression === "happy" && (
                    <Smile size={16} className="text-emerald-500" />
                  )}
                  {liveEmotion.expression === "neutral" && (
                    <Meh size={16} className="text-blue-500" />
                  )}
                  {liveEmotion.expression === "sad" && (
                    <Frown size={16} className="text-indigo-500" />
                  )}
                  {liveEmotion.expression === "fearful" && (
                    <AlertCircle size={16} className="text-red-500" />
                  )}
                  {liveEmotion.expression === "angry" && (
                    <AlertCircle size={16} className="text-orange-500" />
                  )}
                  {liveEmotion.expression}
                </div>
              </div>
              <div className="bg-[#111113] border border-[#262626] rounded-xl p-3">
                <p className="text-[10px] text-[#a3a3a3] font-bold uppercase tracking-wider mb-1 m-0">
                  Confidence
                </p>
                <div className="flex items-center gap-2">
                  <div className="w-full bg-[#262626] rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full transition-all duration-300 ${liveEmotion.confidence > 70 ? "bg-emerald-500" : liveEmotion.confidence > 40 ? "bg-yellow-500" : "bg-red-500"}`}
                      style={{ width: `${liveEmotion.confidence}%` }}
                    ></div>
                  </div>
                  <span className="text-xs font-bold text-[#fafafa]">
                    {liveEmotion.confidence}%
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Question & Answer Area */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Top Bar: Progress and Timer */}
          <Card className="flex items-center justify-between p-4 px-6 rounded-xl">
            <div className="flex-1 mr-8">
              <div className="flex justify-between text-xs font-semibold text-[#a3a3a3] mb-2 uppercase tracking-wide">
                <span>
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span>{Math.round(progressPercentage)}%</span>
              </div>
              <div className="w-full bg-[#262626] rounded-full h-2 overflow-hidden">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-lg font-mono bg-[#0a0a0a] px-4 py-2 rounded-lg border border-[#262626] text-[#fafafa]">
              <Activity size={18} className="text-blue-500" />
              {formatTime(timeElapsed)}
            </div>
          </Card>

          {/* Question Card */}
          <Card className="p-8 relative overflow-hidden" key={currentIndex}>
            <div className="flex flex-wrap gap-3 mb-6">
              <Badge variant="outline" className="text-xs">
                {currentQ.category}
              </Badge>
              <Badge variant={getBadgeVariant(currentQ.difficulty)}>
                {currentQ.difficulty}
              </Badge>
              {location.state?.interviewMode && (<Badge variant="outline" className="flex items-center gap-1 uppercase tracking-wider text-[10px] border-blue-500/50 text-blue-400">{location.state.interviewMode} MODE</Badge>)}{currentQ.company && currentQ.company !== 'General' && currentQ.company !== 'General Interview' && (
                <Badge
                  variant="outline"
                  className="flex items-center gap-1 uppercase tracking-wider text-[10px]"
                >
                  <Building size={10} /> {currentQ.company}
                  {location.state?.isPreparationMode ? ' - PREPARATION MODE' : ''}
                </Badge>
              )}
              {currentQ.sourceType && (
                <Badge
                  variant="outline"
                  className={`flex items-center gap-1 uppercase tracking-wider text-[10px] ${currentQ.sourceType.includes('Verified') ? 'border-emerald-500/50 text-emerald-400' : currentQ.sourceType.includes('Curated') ? 'border-blue-500/50 text-blue-400' : 'border-purple-500/50 text-purple-400'}`}
                >
                  {currentQ.sourceType}
                </Badge>
              )}
            </div>

            <h2 className="text-xl font-semibold leading-relaxed text-[#fafafa] mb-8 m-0">
              {currentQ.question}
            </h2>

            {/* Conversation History */}
            {conversationHistory.length > 0 && (
              <div className="mb-6 space-y-4">
                {conversationHistory.map((item, idx) => (
                  <div key={idx} className="space-y-3">
                    <div className="p-4 bg-[#171717] rounded-xl border border-[#262626]">
                      <span className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-1 block">
                        Your Answer:
                      </span>
                      <p className="text-[#fafafa] text-sm">{item.answer}</p>
                    </div>
                    <div className="p-4 bg-blue-900/10 border border-blue-500/20 rounded-xl">
                      <span className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-1 block">
                        AI Feedback:
                      </span>
                      <p className="text-[#fafafa] text-sm">
                        {item.evaluation}
                      </p>
                    </div>
                    <h3 className="text-lg font-semibold leading-relaxed text-yellow-400 m-0">
                      <span className="text-xs font-bold uppercase tracking-wider block mb-1">
                        Follow-up Question:
                      </span>
                      {item.followUpQuestion}
                    </h3>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-6">
              {/* Action Bar */}
              <div className="flex flex-wrap items-center gap-4">
                <Button
                  onClick={
                    isRecording ? handleStopRecording : handleStartRecording
                  }
                  variant={isRecording ? "destructive" : "default"}
                  className={`gap-2 ${isRecording ? "animate-pulse" : ""}`}
                >
                  {isRecording ? (
                    <>
                      <MicOff size={18} />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic size={18} />
                      Record Audio
                    </>
                  )}
                </Button>

                <Button
                  onClick={() => setShowHint(!showHint)}
                  variant="outline"
                  className="gap-2 text-[#a3a3a3] hover:text-yellow-400"
                >
                  <Lightbulb size={18} />
                  {showHint ? "Hide Hint" : "Show Hint"}
                </Button>
              </div>

              {/* Hint Box */}
              {showHint && (
                <div className="p-4 bg-[#111113] border border-[#262626] rounded-xl text-[#a3a3a3] text-sm animate-fade-in-up">
                  <span className="font-semibold text-yellow-500 mr-2">
                    💡 Hint:
                  </span>
                  {currentQ.hint}
                </div>
              )}

              {/* Textarea */}
              <div>
                <label className="block text-xs font-semibold text-[#a3a3a3] mb-2 uppercase tracking-wide">
                  Or type your answer manually:
                </label>
                <textarea
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Start typing your answer here..."
                  className="w-full h-32 px-5 py-4 bg-[#0a0a0a] border border-[#262626] rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all text-[#fafafa] text-sm resize-none"
                ></textarea>
              </div>
            </div>
          </Card>

          {/* Footer Actions */}
          <div className="flex justify-between items-center mt-2">
            {currentIndex < questions.length - 1 ? (
              <Button
                onClick={handleFinishEarly}
                variant="ghost"
                className="text-[#a3a3a3] hover:text-red-400 gap-2"
              >
                <XSquare size={18} />
                End Early
              </Button>
            ) : (
              <div></div>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleSubmitAnswer}
                disabled={!answerText.trim() || isEvaluatingAnswer}
                className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
              >
                {isEvaluatingAnswer ? "Evaluating..." : "Submit Answer"}
              </Button>
              <Button
                onClick={handleNextQuestion}
                variant="outline"
                className="gap-2"
              >
                {currentIndex < questions.length - 1
                  ? "Skip / Next Main Question"
                  : "Finish Interview"}
                <ArrowRight size={18} />
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default InterviewSession;
