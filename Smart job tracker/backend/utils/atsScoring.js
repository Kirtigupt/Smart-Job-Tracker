
/**
 * Flesch-Kincaid Readability Formula
 * 206.835 - 1.015 * (Total Words / Total Sentences) - 84.6 * (Total Syllables / Total Words)
 */
function calculateReadability(text) {
  if (!text || text.length === 0) return 0;
  
  const sentences = text.split(/[.!?]+/).filter(Boolean).length || 1;
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length || 1;
  
  let syllableCount = 0;
  words.forEach(word => {
    word = word.toLowerCase().replace(/[^a-z]/g, '');
    if (word.length <= 3) {
      syllableCount += 1;
      return;
    }
    word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
    word = word.replace(/^y/, '');
    const syllables = word.match(/[aeiouy]{1,2}/g);
    syllableCount += syllables ? syllables.length : 1;
  });

  const score = 206.835 - 1.015 * (wordCount / sentences) - 84.6 * (syllableCount / wordCount);
  // Scale score to 0-100 where 60-70 is standard plain english
  let scaledScore = Math.max(0, Math.min(100, score));
  return Math.floor(scaledScore);
}

/**
 * Deterministic keyword matching using simple overlap and frequency
 */
function calculateKeywordMatch(resumeText, jdText, extractedSkills = []) {
  if (!jdText) return { score: 70, matched: [] }; // Baseline if no JD
  
  const cleanJD = jdText.toLowerCase().replace(/[^a-z0-9\s]/g, '');
  const cleanResume = resumeText.toLowerCase();
  
  const jdWords = new Set(cleanJD.split(/\s+/).filter(w => w.length > 3));
  
  let matchedCount = 0;
  const matchedSkills = [];
  
  extractedSkills.forEach(skill => {
    if (cleanJD.includes(skill.toLowerCase())) {
      matchedCount++;
      matchedSkills.push(skill);
    }
  });

  let rawScore = Math.min(100, (matchedCount / Math.max(1, extractedSkills.length)) * 100 + 30);
  return {
    score: Math.floor(rawScore),
    matched: matchedSkills
  };
}

/**
 * Formatting Check based on raw text abnormalities
 */
function checkFormatting(text) {
  let score = 90; // Default good
  const lines = text.split('\n');
  let emptyLines = 0;
  let strangeCharacters = (text.match(/[^a-zA-Z0-9\s.,!?()-]/g) || []).length;
  
  lines.forEach(line => {
    if (line.trim() === '') emptyLines++;
  });

  // Too many strange characters usually means table/image parsing failed
  if (strangeCharacters > 50) score -= 20;
  // Too many empty lines usually means column parsing failed
  if (emptyLines / lines.length > 0.4) score -= 15;
  // Text too short
  if (text.length < 500) score -= 30;

  return Math.max(0, score);
}

/**
 * Master Deterministic Scoring Function
 */
exports.calculateDeterministicATS = function(resumeText, jdText, aiExtractedData) {
  const text = resumeText.toLowerCase();
  const calculationLogs = [];
  
  // Weights out of 100
  const WEIGHTS = {
    keywords: 30,
    experience: 20,
    sections: 20,
    formatting: 15,
    verbs: 15
  };

  // 1. Keyword Optimization (30%)
  const { score: keywordRawScore, matched: matchedKeywords } = calculateKeywordMatch(resumeText, jdText, aiExtractedData.skills || []);
  const keywordScoreWeighted = Math.floor(keywordRawScore * (WEIGHTS.keywords / 100));
  calculationLogs.push(`Keywords [${WEIGHTS.keywords}%]: Found ${matchedKeywords.length} matching keywords. Base Score: ${keywordRawScore}/100 -> Weighted: ${keywordScoreWeighted} pts.`);

  // 2. Experience Quality & Quantified Metrics (20%)
  // Target: 5 quantifiable metrics for 100%
  const metricsCount = (aiExtractedData.metrics || []).length;
  const metricsTarget = 5;
  const metricsRawScore = Math.min(100, Math.floor((metricsCount / metricsTarget) * 100));
  const metricsScoreWeighted = Math.floor(metricsRawScore * (WEIGHTS.experience / 100));
  calculationLogs.push(`Experience [${WEIGHTS.experience}%]: Found ${metricsCount} quantified metrics (target: ${metricsTarget}). Base Score: ${metricsRawScore}/100 -> Weighted: ${metricsScoreWeighted} pts.`);

  // 3. Section Completeness (20%)
  // Target: 4 key sections (Education, Experience, Skills, Projects)
  const sectionsToCheck = ['education', 'experience', 'skills', 'project'];
  let sectionsFound = 0;
  const foundSectionsList = [];
  sectionsToCheck.forEach(sec => {
    if (text.includes(sec) || text.includes(sec + 's')) {
      sectionsFound++;
      foundSectionsList.push(sec);
    }
  });
  const sectionsRawScore = Math.floor((sectionsFound / 4) * 100);
  const sectionsScoreWeighted = Math.floor(sectionsRawScore * (WEIGHTS.sections / 100));
  calculationLogs.push(`Sections [${WEIGHTS.sections}%]: Found ${sectionsFound}/4 critical sections (${foundSectionsList.join(', ')}). Base Score: ${sectionsRawScore}/100 -> Weighted: ${sectionsScoreWeighted} pts.`);

  // 4. Formatting & Readability (15%)
  const readabilityRawScore = calculateReadability(resumeText);
  const formCheckRawScore = checkFormatting(resumeText);
  const formattingCombinedRawScore = Math.floor((readabilityRawScore + formCheckRawScore) / 2);
  const formattingScoreWeighted = Math.floor(formattingCombinedRawScore * (WEIGHTS.formatting / 100));
  calculationLogs.push(`Formatting [${WEIGHTS.formatting}%]: Flesch-Kincaid Readability: ${readabilityRawScore}/100, Structural Formatting: ${formCheckRawScore}/100. Base Score: ${formattingCombinedRawScore}/100 -> Weighted: ${formattingScoreWeighted} pts.`);

  // 5. Action Verbs (15%)
  // Target: 10 action verbs for 100%
  const verbsCount = (aiExtractedData.actionVerbs || []).length;
  const verbsTarget = 10;
  const verbsRawScore = Math.min(100, Math.floor((verbsCount / verbsTarget) * 100));
  const verbsScoreWeighted = Math.floor(verbsRawScore * (WEIGHTS.verbs / 100));
  calculationLogs.push(`Action Verbs [${WEIGHTS.verbs}%]: Found ${verbsCount} strong action verbs (target: ${verbsTarget}). Base Score: ${verbsRawScore}/100 -> Weighted: ${verbsScoreWeighted} pts.`);

  // ----------------------------------------------------
  // Final Score Calculation
  // ----------------------------------------------------
  const finalScore = keywordScoreWeighted + metricsScoreWeighted + sectionsScoreWeighted + formattingScoreWeighted + verbsScoreWeighted;
  calculationLogs.push(`=> FINAL ATS SCORE: ${keywordScoreWeighted} + ${metricsScoreWeighted} + ${sectionsScoreWeighted} + ${formattingScoreWeighted} + ${verbsScoreWeighted} = ${finalScore}%`);

  const breakdown = {
    keywords: keywordRawScore,
    experience: metricsRawScore,
    sections: sectionsRawScore,
    formatting: formattingCombinedRawScore,
    actionVerbs: verbsRawScore
  };

  // Section Completeness metadata for dashboard UI
  const sectionCompleteness = [
    { section: "Experience", status: metricsCount >= 3 ? "Good" : text.includes('experience') ? "Weak" : "Missing", score: metricsRawScore, comment: `Found ${metricsCount} quantifiable metrics.` },
    { section: "Projects", status: text.includes('project') ? "Good" : "Missing", score: text.includes('project') ? 100 : 0, comment: text.includes('project') ? "Projects section found." : "Add a projects section." },
    { section: "Education", status: text.includes('education') || text.includes('degree') ? "Good" : "Missing", score: text.includes('education') ? 100 : 0, comment: "Education check." }
  ];

  return {
    score: finalScore,
    roleMatchScore: finalScore, // Using strict ATS score as role match indicator
    healthScore: Math.floor((formattingCombinedRawScore + sectionsRawScore) / 2),
    breakdown,
    calculationLogs,
    missingKeywords: aiExtractedData.missingKeywords || [],
    recommendedSkills: aiExtractedData.recommendedSkills || [],
    strengths: aiExtractedData.strengths || ["Analyzed automatically via deterministic algorithm"],
    areasForImprovement: aiExtractedData.areasForImprovement || ["Review calculation logs for point deductions"],
    optimizationSuggestions: aiExtractedData.optimizationSuggestions || ["Focus on quantifiable metrics and action verbs"],
    sectionCompleteness
  };
};
