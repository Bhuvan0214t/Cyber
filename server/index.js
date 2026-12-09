require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();

app.use(cors());
app.use(express.json({ limit: '4mb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

function hasValidApiKey() {
  return Boolean(GEMINI_API_KEY && GEMINI_API_KEY !== 'your_gemini_api_key_here');
}

async function callGemini(prompt, systemInstruction, expectJson = false) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`;
  const body = {
    system_instruction: systemInstruction
      ? { parts: [{ text: systemInstruction }] }
      : undefined,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: expectJson ? 0.35 : 0.65,
      ...(expectJson ? { responseMimeType: 'application/json' } : {})
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': GEMINI_API_KEY
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Gemini API returned ${response.status}: ${errText.slice(0, 220)}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n').trim();
  if (!text) {
    throw new Error('Empty response received from Gemini API.');
  }
  return text;
}

app.get('/api/status', (_req, res) => {
  res.json({
    ok: true,
    app: 'LearnMate AI',
    backend: 'node-express',
    aiMode: hasValidApiKey() ? 'ai' : 'demo',
    model: hasValidApiKey() ? GEMINI_MODEL : 'LearnMate Demo Engine',
    message: hasValidApiKey()
      ? 'Connected to Gemini API via server environment variable.'
      : 'GEMINI_API_KEY not configured. Running in Demo Mode with realistic sample AI responses.'
  });
});

app.post('/api/tutor', async (req, res) => {
  const { subject, topic, level = 'Beginner', question, history = [] } = req.body || {};
  if (!question || !String(question).trim()) {
    return res.status(400).json({ error: 'Please enter a question or prompt.' });
  }

  if (!hasValidApiKey()) {
    return res.json({ mode: 'demo', fallbackRequired: true });
  }

  try {
    const recentHistory = Array.isArray(history)
      ? history.slice(-6).map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text}`).join('\n')
      : '';

    const systemInstruction = [
      'You are LearnMate AI, a warm, crystal-clear college tutor.',
      'Always explain in simple language, include at least one concrete real-world analogy, and break complex ideas into numbered step-by-step explanations.',
      'Adapt depth to the requested level: Beginner (intuition first, minimal jargon), Intermediate (practical mechanisms and worked examples), Advanced (rigor, edge cases, formal reasoning).',
      'Use clean markdown headings and bullet points.'
    ].join(' ');

    const prompt = [
      `Subject: ${subject || 'General'}`,
      `Topic: ${topic || 'General Concept'}`,
      `Explanation Level: ${level}`,
      recentHistory ? `Recent Conversation:\n${recentHistory}` : '',
      `Student Question: ${String(question).trim()}`
    ].filter(Boolean).join('\n\n');

    const reply = await callGemini(prompt, systemInstruction, false);
    return res.json({
      mode: 'ai',
      provider: 'Gemini API',
      model: GEMINI_MODEL,
      reply
    });
  } catch (err) {
    return res.status(502).json({
      error: err.message || 'Failed to reach Gemini API.',
      mode: 'demo',
      fallbackRequired: true
    });
  }
});

app.post('/api/materials/analyze', async (req, res) => {
  const { title, content } = req.body || {};
  if (!content || String(content).trim().length < 20) {
    return res.status(400).json({ error: 'Uploaded material must contain extractable text to analyze.' });
  }

  if (!hasValidApiKey()) {
    return res.json({ mode: 'demo', fallbackRequired: true });
  }

  try {
    const trimmedContent = String(content).slice(0, 24000);
    const systemInstruction = [
      'You are LearnMate AI study material analyzer.',
      'Analyze ONLY the provided document text.',
      'NEVER invent page numbers, section numbers, or external citations that do not exist verbatim in the text.',
      'Return valid JSON with keys: "summary" (string), "importantPoints" (array of 4-6 concise strings), "definitions" (array of objects with "term" and "definition").'
    ].join(' ');

    const prompt = `Document Title: ${title || 'Student Notes'}\n\nExtracted Text:\n${trimmedContent}`;
    const raw = await callGemini(prompt, systemInstruction, true);
    const parsed = JSON.parse(raw);

    return res.json({
      mode: 'ai',
      provider: 'Gemini API',
      model: GEMINI_MODEL,
      summary: parsed.summary || '',
      importantPoints: Array.isArray(parsed.importantPoints) ? parsed.importantPoints : [],
      definitions: Array.isArray(parsed.definitions) ? parsed.definitions : []
    });
  } catch (err) {
    return res.status(502).json({
      error: err.message || 'Material analysis failed.',
      mode: 'demo',
      fallbackRequired: true
    });
  }
});

app.post('/api/materials/ask', async (req, res) => {
  const { title, content, question } = req.body || {};
  if (!question || !String(question).trim()) {
    return res.status(400).json({ error: 'Please enter a question about your notes.' });
  }
  if (!content || String(content).trim().length < 10) {
    return res.status(400).json({ error: 'No extracted text available for this document.' });
  }

  if (!hasValidApiKey()) {
    return res.json({ mode: 'demo', fallbackRequired: true });
  }

  try {
    const trimmedContent = String(content).slice(0, 24000);
    const systemInstruction = [
      'You are LearnMate AI document Q&A assistant.',
      'First check whether the answer is directly supported by the provided document text.',
      'NEVER invent page numbers or fabricated references.',
      'If answered from the document, set sourceType to "document" and include 1-2 short verbatim evidence snippets in "evidence".',
      'If the document does NOT cover the question, provide a helpful general explanation, explicitly state that it was not found in the uploaded notes, and set sourceType to "general" with an empty "evidence" array.',
      'Return valid JSON with keys: "sourceType" ("document" | "general"), "answer" (string), "evidence" (array of verbatim short quotes).'
    ].join(' ');

    const prompt = `Document Title: ${title || 'Student Notes'}\n\nDocument Text:\n${trimmedContent}\n\nStudent Question: ${String(question).trim()}`;
    const raw = await callGemini(prompt, systemInstruction, true);
    const parsed = JSON.parse(raw);

    return res.json({
      mode: 'ai',
      provider: 'Gemini API',
      model: GEMINI_MODEL,
      sourceType: parsed.sourceType === 'general' ? 'general' : 'document',
      answer: parsed.answer || '',
      evidence: Array.isArray(parsed.evidence) ? parsed.evidence : []
    });
  } catch (err) {
    return res.status(502).json({
      error: err.message || 'Document Q&A failed.',
      mode: 'demo',
      fallbackRequired: true
    });
  }
});

app.post('/api/quiz/generate', async (req, res) => {
  const { subject, topic, difficulty = 'Intermediate', count = 5 } = req.body || {};
  const questionCount = Number(count) === 10 ? 10 : 5;

  if (!subject || !topic) {
    return res.status(400).json({ error: 'Subject and topic are required to generate a quiz.' });
  }

  if (!hasValidApiKey()) {
    return res.json({ mode: 'demo', fallbackRequired: true });
  }

  try {
    const systemInstruction = [
      'You are LearnMate AI quiz generator for college students.',
      'Generate clear, accurate multiple-choice questions with exactly 4 options each, 1 correct index (0-3), and a concise educational explanation.',
      'Return valid JSON with key "questions": an array of objects { "question": string, "options": [string, string, string, string], "correctIndex": number, "explanation": string }.'
    ].join(' ');

    const prompt = `Generate exactly ${questionCount} ${difficulty}-level MCQ questions for Subject: "${subject}", Topic: "${topic}".`;
    const raw = await callGemini(prompt, systemInstruction, true);
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      throw new Error('Quiz JSON did not contain questions.');
    }

    return res.json({
      mode: 'ai',
      provider: 'Gemini API',
      model: GEMINI_MODEL,
      questions: parsed.questions.slice(0, questionCount)
    });
  } catch (err) {
    return res.status(502).json({
      error: err.message || 'Quiz generation failed.',
      mode: 'demo',
      fallbackRequired: true
    });
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`LearnMate AI server running at http://localhost:${PORT} (AI Mode: ${hasValidApiKey() ? 'Gemini API' : 'Demo Mode'})`);
});
