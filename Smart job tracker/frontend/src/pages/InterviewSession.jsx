import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as faceapi from '@vladmandic/face-api';
import api from '../services/api';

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
  
  // AI Emotion Tracking State
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [liveEmotion, setLiveEmotion] = useState({ expression: 'neutral', confidence: 100 });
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
        const MODEL_URL = '/models';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
        ]);
        setModelsLoaded(true);
        startWebcam();
      } catch (error) {
        console.error("Failed to load face-api models", error);
      }
    };
    loadModels();
    
    return () => {
      if (faceDetectionInterval.current) clearInterval(faceDetectionInterval.current);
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
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
  };

  const handleVideoPlay = () => {
    if (faceDetectionInterval.current) clearInterval(faceDetectionInterval.current);
    
    faceDetectionInterval.current = setInterval(async () => {
      if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) return;

      const detections = await faceapi.detectSingleFace(
        videoRef.current, 
        new faceapi.TinyFaceDetectorOptions()
      ).withFaceLandmarks().withFaceExpressions();

      if (detections) {
        // Draw to canvas overlay (optional for UI)
        if (canvasRef.current) {
          const displaySize = { width: videoRef.current.videoWidth, height: videoRef.current.videoHeight };
          faceapi.matchDimensions(canvasRef.current, displaySize);
          const resizedDetections = faceapi.resizeResults(detections, displaySize);
          canvasRef.current.getContext('2d').clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          faceapi.draw.drawDetections(canvasRef.current, resizedDetections);
        }

        // Extract primary emotion
        const expressions = detections.expressions;
        const sorted = Object.entries(expressions).sort((a, b) => b[1] - a[1]);
        const primaryExpression = sorted[0][0];
        
        const confidenceScore = Math.round((expressions.neutral + expressions.happy) * 100) || 50;
        
        setLiveEmotion({
          expression: primaryExpression,
          confidence: confidenceScore
        });

        setSessionEmotionData(prev => [...prev, { expression: primaryExpression, confidence: confidenceScore }]);
      }
    }, 1000); // Analyze every 1 second
  };

  useEffect(() => {
    if (!questionsData) {
      navigate('/interview-prep');
      return;
    }
    const flatQuestions = [];
    if (questionsData.technical) flatQuestions.push(...questionsData.technical.map(q => ({ ...q, category: 'Technical Skills', color: 'cyan' })));
    if (questionsData.systemDesign) flatQuestions.push(...questionsData.systemDesign.map(q => ({ ...q, category: 'System Design', color: 'emerald' })));
    if (questionsData.behavioral) flatQuestions.push(...questionsData.behavioral.map(q => ({ ...q, category: 'Behavioral', color: 'blue' })));
    if (questionsData.hr) flatQuestions.push(...questionsData.hr.map(q => ({ ...q, category: 'HR / Cultural Fit', color: 'indigo' })));
    setQuestions(flatQuestions);
  }, [questionsData, navigate]);

  useEffect(() => {
    let timer;
    if (!isFinished && questions.length > 0) {
      timer = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isFinished, questions]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const calculateFinalEmotionStats = () => {
    if (sessionEmotionData.length === 0) return null;
    
    let happyCount = 0;
    let neutralCount = 0;
    let fearfulCount = 0;
    let totalConfidence = 0;

    sessionEmotionData.forEach(data => {
      if (data.expression === 'happy') happyCount++;
      if (data.expression === 'neutral') neutralCount++;
      if (data.expression === 'fearful' || data.expression === 'sad') fearfulCount++;
      totalConfidence += data.confidence;
    });

    const total = sessionEmotionData.length;
    return {
      smileFrequency: Math.round((happyCount / total) * 100),
      focusLevel: Math.round(((happyCount + neutralCount) / total) * 100),
      nervousness: Math.round((fearfulCount / total) * 100),
      avgConfidence: Math.round(totalConfidence / total)
    };
  };

  const handleNextQuestion = async () => {
    if (isRecording) handleStopRecording();
    
    const currentQ = questions[currentIndex];
    const updatedAnswers = [...userAnswers, {
      question: currentQ.question,
      difficulty: currentQ.difficulty,
      answer: answerText || "No answer provided."
    }];
    
    setUserAnswers(updatedAnswers);
    setAnswerText("");
    setShowHint(false);
    
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setIsFinished(true);
      await submitEvaluation(updatedAnswers);
    }
  };

  const handleFinishEarly = async () => {
    if (isRecording) handleStopRecording();
    
    const currentQ = questions[currentIndex];
    const updatedAnswers = [...userAnswers, {
      question: currentQ.question,
      difficulty: currentQ.difficulty,
      answer: answerText || "No answer provided."
    }];
    
    setUserAnswers(updatedAnswers);
    setIsFinished(true);
    await submitEvaluation(updatedAnswers);
  };

  const submitEvaluation = async (finalAnswers) => {
    setIsEvaluating(true);
    stopWebcam();
    if (faceDetectionInterval.current) clearInterval(faceDetectionInterval.current);

    const emotionStats = calculateFinalEmotionStats();

    try {
      const response = await api.post('/interview/evaluate', { answers: finalAnswers });
      navigate('/interview-feedback', { 
        state: { 
          evaluation: response.data, 
          role, 
          timeElapsed,
          emotionStats 
        } 
      });
    } catch (err) {
      console.error("Evaluation failed", err);
      alert("Failed to evaluate answers. Returning to dashboard.");
      navigate('/interview-prep');
    }
  };

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      
      prevAnswerRef.current = answerText;
      
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        
        recognition.onresult = (event) => {
          let currentTranscript = Array.from(event.results)
            .map(result => result[0].transcript)
            .join("");
            
          setAnswerText(prevAnswerRef.current + (prevAnswerRef.current && !prevAnswerRef.current.endsWith(" ") ? " " : "") + currentTranscript);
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
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  };

  if (isFinished) {
    return (
      <div className="w-full min-h-[80vh] flex flex-col items-center justify-center font-sans text-white p-6 animate-fade-in-up">
        <div className="bg-slate-800/60 backdrop-blur-xl border border-slate-700/50 p-12 rounded-3xl shadow-2xl text-center max-w-2xl w-full">
          <div className="w-24 h-24 bg-blue-500/20 text-blue-400 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <svg className="animate-spin h-10 w-10 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <h1 className="text-4xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">Analyzing Your Interview...</h1>
          <p className="text-xl text-slate-300 mb-8">AIHireX is currently grading your responses and analyzing your behavioral patterns.</p>
          <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-cyan-500 h-2 rounded-full w-full animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  if (questions.length === 0) return null;

  const currentQ = questions[currentIndex];
  const progressPercentage = ((currentIndex + 1) / questions.length) * 100;

  const badgeVariants = {
    Beginner: "bg-green-500/20 text-green-300 border-green-500/30",
    Intermediate: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    Advanced: "bg-red-500/20 text-red-300 border-red-500/30",
  };

  const colorMap = {
    cyan: "text-cyan-400 border-cyan-500/30 bg-cyan-500/10",
    emerald: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
    blue: "text-blue-400 border-blue-500/30 bg-blue-500/10",
    indigo: "text-indigo-400 border-indigo-500/30 bg-indigo-500/10",
  };

  return (
    <div className="w-full font-sans text-white pb-12 pt-6">
      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Webcam & Emotion AI */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-800/40 border border-slate-700/50 rounded-3xl p-4 overflow-hidden relative shadow-2xl">
            <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${modelsLoaded ? 'bg-emerald-500 animate-pulse' : 'bg-yellow-500 animate-bounce'}`}></span>
              <span className="text-xs font-bold bg-black/50 px-2 py-1 rounded backdrop-blur-md text-white shadow">
                {modelsLoaded ? 'AI ACTIVE' : 'LOADING AI...'}
              </span>
            </div>
            
            <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video shadow-inner flex items-center justify-center">
              <video 
                ref={videoRef} 
                autoPlay 
                muted 
                playsInline 
                onPlay={handleVideoPlay}
                className="w-full h-full object-cover"
                style={{ transform: 'scaleX(-1)' }}
              />
              <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full pointer-events-none" />
              {!modelsLoaded && <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm font-medium">Initializing Neural Networks...</div>}
            </div>

            {/* Live Metrics UI */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-3">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Emotion State</p>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-200 capitalize">
                  {liveEmotion.expression === 'happy' && <span className="text-emerald-400">😊</span>}
                  {liveEmotion.expression === 'neutral' && <span className="text-blue-400">😐</span>}
                  {liveEmotion.expression === 'sad' && <span className="text-indigo-400">😔</span>}
                  {liveEmotion.expression === 'fearful' && <span className="text-red-400">😟</span>}
                  {liveEmotion.expression === 'angry' && <span className="text-orange-400">😠</span>}
                  {liveEmotion.expression}
                </div>
              </div>
              <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-3">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Confidence</p>
                <div className="flex items-center gap-2">
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className={`h-1.5 rounded-full transition-all duration-300 ${liveEmotion.confidence > 70 ? 'bg-emerald-500' : liveEmotion.confidence > 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                      style={{ width: `${liveEmotion.confidence}%` }}
                    ></div>
                  </div>
                  <span className="text-xs font-bold text-slate-300">{liveEmotion.confidence}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Question & Answer Area */}
        <div className="lg:col-span-2">
          {/* Top Bar: Progress and Timer */}
          <div className="flex items-center justify-between mb-8 bg-slate-800/40 border border-slate-700/50 p-4 rounded-2xl backdrop-blur-md">
            <div className="flex-1 mr-8">
              <div className="flex justify-between text-sm font-medium text-slate-300 mb-2">
                <span>Question {currentIndex + 1} of {questions.length}</span>
                <span>{Math.round(progressPercentage)}%</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden border border-slate-700/50">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-cyan-500 h-2.5 rounded-full transition-all duration-500 ease-out" 
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xl font-mono bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-700/50 text-slate-200 shadow-inner">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              {formatTime(timeElapsed)}
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-slate-800/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl mb-8 relative overflow-hidden animate-fade-in-up" key={currentIndex}>
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500 opacity-50"></div>
            
            <div className="flex flex-wrap gap-3 mb-6">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${colorMap[currentQ.color]}`}>
                {currentQ.category}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${badgeVariants[currentQ.difficulty]}`}>
                {currentQ.difficulty}
              </span>
              {currentQ.company && (
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-800 text-slate-300 border border-slate-600 uppercase tracking-wider flex items-center gap-1 shadow-inner">
                  🏢 {currentQ.company}
                </span>
              )}
            </div>

            <h2 className="text-2xl font-semibold leading-relaxed text-slate-100 mb-8">
              {currentQ.question}
            </h2>

            <div className="space-y-6">
              {/* Action Bar */}
              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={isRecording ? handleStopRecording : handleStartRecording}
                  className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold transition-all border ${
                    isRecording 
                    ? 'bg-red-500/20 text-red-400 border-red-500/50 hover:bg-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.3)] animate-pulse' 
                    : 'bg-slate-900/50 text-slate-300 border-slate-700/50 hover:bg-slate-800'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <span className="w-3 h-3 bg-red-500 rounded-full animate-ping mr-1"></span>
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>
                      Record Audio
                    </>
                  )}
                </button>

                <button
                  onClick={() => setShowHint(!showHint)}
                  className="flex items-center gap-2 px-5 py-3 bg-slate-900/50 text-yellow-400/90 border border-slate-700/50 hover:bg-slate-800 hover:text-yellow-400 rounded-xl font-medium transition-all"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>
                  {showHint ? "Hide Hint" : "Show Hint"}
                </button>
              </div>

              {/* Hint Box */}
              {showHint && (
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-yellow-200/80 text-sm italic animate-fade-in-up">
                  💡 {currentQ.hint}
                </div>
              )}

              {/* Textarea */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Or type your answer manually:</label>
                <textarea
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Start typing your answer here..."
                  className="w-full h-32 px-5 py-4 bg-slate-900/60 border border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-slate-200 placeholder-slate-600 resize-none"
                ></textarea>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-between items-center">
            {currentIndex < questions.length - 1 ? (
              <button
                onClick={handleFinishEarly}
                className="px-5 py-3 bg-slate-800/80 hover:bg-slate-700 border border-slate-700/50 rounded-xl font-semibold text-slate-400 hover:text-slate-200 transition-all flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-400"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect><line x1="9" x2="15" y1="9" y2="15"></line><line x1="15" x2="9" y1="9" y2="15"></line></svg>
                End Interview Early
              </button>
            ) : (
              <div></div>
            )}
            
            <button
              onClick={handleNextQuestion}
              className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-600 hover:to-cyan-700 rounded-2xl font-bold text-white shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all transform hover:-translate-y-1 flex items-center gap-2"
            >
              {currentIndex < questions.length - 1 ? 'Next Question' : 'Finish Interview'}
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
            </button>
          </div>
        </div>

      </main>
    </div>
  );
};

export default InterviewSession;
