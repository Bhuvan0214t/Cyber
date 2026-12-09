(function () {
  window.LearnMate = window.LearnMate || {};
  var demo = window.LearnMate.demoData;

  async function postJson(url, payload) {
    var res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok && !data.fallbackRequired) {
      throw new Error(data.error || ('Request failed with status ' + res.status));
    }
    return data;
  }

  async function getStatus() {
    try {
      var res = await fetch('/api/status');
      if (!res.ok) throw new Error('Status check failed');
      return await res.json();
    } catch (_) {
      return {
        ok: true,
        backend: 'offline-browser',
        aiMode: 'demo',
        model: 'LearnMate Demo Engine',
        message: 'Running locally in Demo Mode (no API key required).'
      };
    }
  }

  async function askTutor(params) {
    try {
      var data = await postJson('/api/tutor', params);
      if (data && data.mode === 'ai' && data.reply) {
        return {
          mode: 'ai',
          provider: data.provider || 'Gemini API',
          model: data.model || 'Gemini',
          reply: data.reply
        };
      }
    } catch (err) {
      if (err && err.message && err.message.indexOf('Please enter') !== -1) {
        throw err;
      }
    }
    await new Promise(function (r) { setTimeout(r, 380); });
    return {
      mode: 'demo',
      provider: 'Demo Mode',
      model: 'Sample AI Tutor',
      reply: demo.buildTutorDemoReply(
        params.subject,
        params.topic,
        params.level,
        params.question,
        params.history
      )
    };
  }

  async function analyzeMaterial(params) {
    try {
      var data = await postJson('/api/materials/analyze', params);
      if (data && data.mode === 'ai' && data.summary) {
        return {
          mode: 'ai',
          provider: data.provider || 'Gemini API',
          summary: data.summary,
          importantPoints: data.importantPoints || [],
          definitions: data.definitions || []
        };
      }
    } catch (err) {
      if (err && err.message && err.message.indexOf('extractable text') !== -1) {
        throw err;
      }
    }
    await new Promise(function (r) { setTimeout(r, 400); });
    return demo.analyzeMaterialDemo(params.title, params.content);
  }

  async function askMaterial(params) {
    try {
      var data = await postJson('/api/materials/ask', params);
      if (data && data.mode === 'ai' && data.answer) {
        return {
          mode: 'ai',
          provider: data.provider || 'Gemini API',
          sourceType: data.sourceType === 'general' ? 'general' : 'document',
          answer: data.answer,
          evidence: Array.isArray(data.evidence) ? data.evidence : []
        };
      }
    } catch (err) {
      if (err && err.message && err.message.indexOf('Please enter') !== -1) {
        throw err;
      }
    }
    await new Promise(function (r) { setTimeout(r, 340); });
    return demo.askMaterialDemo(params.title, params.content, params.question);
  }

  async function generateQuiz(params) {
    if (params.quizType !== 'Short Answer') {
      try {
        var data = await postJson('/api/quiz/generate', params);
        if (data && data.mode === 'ai' && Array.isArray(data.questions) && data.questions.length > 0) {
          return {
            mode: 'ai',
            provider: data.provider || 'Gemini API',
            model: data.model || 'Gemini',
            questions: data.questions.map(function (q, i) { return Object.assign({ id: i + 1, type: 'mcq' }, q); })
          };
        }
      } catch (err) {
        if (err && err.message && err.message.indexOf('required') !== -1) {
          throw err;
        }
      }
    }
    await new Promise(function (r) { setTimeout(r, 400); });
    return {
      mode: 'demo',
      provider: 'Demo Mode',
      model: 'Sample Quiz Engine',
      questions: demo.generateDemoQuiz(params.subject, params.topic, params.difficulty, params.count, params.quizType)
    };
  }

  window.LearnMate.api = {
    getStatus: getStatus,
    askTutor: askTutor,
    analyzeMaterial: analyzeMaterial,
    askMaterial: askMaterial,
    generateQuiz: generateQuiz
  };
})();
