const fs = require('fs');

let content = fs.readFileSync('frontend/src/pages/ResumeEditor.jsx', 'utf8');

// 1. Update fetchResume to load ATS data
const fetchResumeTarget = `if (fetched.settings) setSettings(fetched.settings);`;
const fetchResumeReplacement = `if (fetched.settings) setSettings(fetched.settings);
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
              sectionCompleteness: fetched.sectionCompleteness || []
           });
           setAtsJobRole(fetched.jobRole || "");
           setAtsJobDescription(fetched.jobDescription || "");
        }`;

content = content.replace(fetchResumeTarget, fetchResumeReplacement);

// 2. Add silent background run capability to runAtsAnalysis
const runAtsRegex = /const runAtsAnalysis = async \(\) => \{[\s\S]*?setAtsLoading\(true\);[\s\S]*?setAtsFeedback\(null\);/;
const newRunAts = `const runAtsAnalysis = async (isSilent = false) => {
    if (!isSilent) {
      setAtsLoading(true);
      setAtsFeedback(null);
    }`;
content = content.replace(runAtsRegex, newRunAts);

const runAtsEndRegex = /setAtsFeedback\(res\.data\.feedback\);\s*\} catch \(error\) \{/;
const newRunAtsEnd = `setAtsFeedback(res.data.feedback);
      if (!isSilent) setAtsLoading(false);
    } catch (error) {`;
content = content.replace(runAtsEndRegex, newRunAtsEnd);

const finalFinallyRegex = /finally \{\s*setAtsLoading\(false\);\s*\}/;
const newFinally = `finally {
      setAtsLoading(false);
    }`;
content = content.replace(finalFinallyRegex, newFinally);


// 3. Add auto-update effect
const autoSaveRegex = /\/\/ Debounced Auto-Save[\s\S]*?\}, \[data, settings, id, loading\]\);/;
const newEffects = `// Debounced Auto-Save
  useEffect(() => {
    if (loading) return;
    setSaveStatus("Saving...");
    const timer = setTimeout(async () => {
      try {
        await api.put(\`/resume/\${id}\`, { ...data, settings });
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
  }, [data, atsJobRole]);`;

content = content.replace(autoSaveRegex, newEffects);

fs.writeFileSync('frontend/src/pages/ResumeEditor.jsx', content, 'utf8');
console.log('Successfully updated ResumeEditor state logic');
