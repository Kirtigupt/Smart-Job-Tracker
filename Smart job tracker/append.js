const fs = require('fs');

const func = `
exports.evaluateAndFollowup = async (req, res) => {
  const { conversationHistory, currentQuestion, userAnswer, targetCompany } = req.body;

  if (!userAnswer || !currentQuestion) {
    return res.status(400).json({ error: 'Missing question or answer.' });
  }

  try {
    const historyText = (conversationHistory || []).map(entry => \`Q: \${entry.question}\\nA: \${entry.answer}\`).join('\\n\\n');
    
    const prompt = \`You are a strict, professional technical interviewer for \${targetCompany || 'a top tech company'}. 
    
    Previous Conversation for context:
    \${historyText}

    Current Question: "\${currentQuestion}"
    Candidate's Answer: "\${userAnswer}"
    
    Task 1: Evaluate the candidate's answer. If it is poor or missing critical info, mention what was missing.
    Task 2: Generate exactly ONE follow-up question that drills deeper into their answer, asks for clarification, or tests the edge cases of what they just said. Do not ask a completely unrelated question.

    Return a strictly formatted JSON object:
    {
      "evaluation": "Brief feedback on their answer, noting any missing concepts or praising good points.",
      "isAcceptable": true/false, // whether the answer was generally acceptable to move on
      "followUpQuestion": "Your next follow-up question..."
    }\`;

    if (!process.env.OPENAI_API_KEY) {
      throw { status: 429, error: { code: 'missing_key' } };
    }

    const { OpenAI } = require('openai');
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await openai.chat.completions.create({
      messages: [
        { role: "system", content: "You are an expert technical interviewer evaluating candidates dynamically. Return strictly structured JSON." },
        { role: "user", content: prompt }
      ],
      model: "gpt-3.5-turbo",
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(completion.choices[0].message.content);
    res.json(result);
  } catch (error) {
    console.error('Error in evaluateAndFollowup:', error);
    res.json({
      evaluation: "Your answer had some good points but lacked depth. (Mock Fallback)",
      isAcceptable: userAnswer.length > 20,
      followUpQuestion: \`Can you elaborate more on how that would work at scale in a \${targetCompany || 'large'} environment?\`
    });
  }
};
`;

const content = fs.readFileSync('backend/controllers/interviewController.js', 'utf8');
fs.writeFileSync('backend/controllers/interviewController.js', content + '\n' + func, 'utf8');
console.log('Appended function');
