(function () {
  window.LearnMate = window.LearnMate || {};
  var STORAGE_KEY = 'learnmate_ai_state_v1';

  function mergeWithDefaults(parsed) {
    var defaults = window.LearnMate.demoData.createInitialState();
    return {
      profile: Object.assign({}, defaults.profile, parsed.profile || {}),
      preferences: Object.assign({}, defaults.preferences, parsed.preferences || {}),
      subjects: Array.isArray(parsed.subjects) && parsed.subjects.length ? parsed.subjects : defaults.subjects,
      quizResults: Array.isArray(parsed.quizResults) ? parsed.quizResults : defaults.quizResults,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : defaults.tasks,
      materials: Array.isArray(parsed.materials) ? parsed.materials : defaults.materials,
      flashcards: Array.isArray(parsed.flashcards) ? parsed.flashcards : defaults.flashcards,
      feedbackLog: Array.isArray(parsed.feedbackLog) ? parsed.feedbackLog : [],
      weeklyActivity: Array.isArray(parsed.weeklyActivity) ? parsed.weeklyActivity : defaults.weeklyActivity,
      totalStudyMinutes: typeof parsed.totalStudyMinutes === 'number' ? parsed.totalStudyMinutes : defaults.totalStudyMinutes,
      completedSessionsCount: typeof parsed.completedSessionsCount === 'number' ? parsed.completedSessionsCount : defaults.completedSessionsCount,
      tutorSessions: parsed.tutorSessions || {}
    };
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          var merged = mergeWithDefaults(parsed);
          saveState(merged);
          return merged;
        }
      }
    } catch (_) {
      // Fall back to fresh demo data
    }
    var fresh = window.LearnMate.demoData.createInitialState();
    saveState(fresh);
    return fresh;
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota errors gracefully
    }
  }

  function resetDemoState() {
    var fresh = window.LearnMate.demoData.createInitialState();
    saveState(fresh);
    return fresh;
  }

  function clearAllState() {
    var defaults = window.LearnMate.demoData.createInitialState();
    var blank = {
      profile: Object.assign({}, defaults.profile, { name: 'Student', streakDays: 0 }),
      preferences: defaults.preferences,
      subjects: defaults.subjects,
      quizResults: [],
      tasks: [],
      materials: [],
      flashcards: [],
      feedbackLog: [],
      weeklyActivity: [
        { day: 'Mon', minutes: 0, quizzes: 0, tasks: 0 },
        { day: 'Tue', minutes: 0, quizzes: 0, tasks: 0 },
        { day: 'Wed', minutes: 0, quizzes: 0, tasks: 0 },
        { day: 'Thu', minutes: 0, quizzes: 0, tasks: 0 },
        { day: 'Fri', minutes: 0, quizzes: 0, tasks: 0 },
        { day: 'Sat', minutes: 0, quizzes: 0, tasks: 0 },
        { day: 'Sun', minutes: 0, quizzes: 0, tasks: 0 }
      ],
      totalStudyMinutes: 0,
      completedSessionsCount: 0,
      tutorSessions: {}
    };
    saveState(blank);
    return blank;
  }

  function daysBetween(dateA, dateB) {
    if (!dateA || !dateB) return null;
    var ms = new Date(dateB + 'T00:00:00').getTime() - new Date(dateA + 'T00:00:00').getTime();
    if (isNaN(ms)) return null;
    return Math.round(ms / 86400000);
  }

  function computeAnalytics(state) {
    var quizzes = state.quizResults || [];
    var tasks = state.tasks || [];
    var subjects = state.subjects || [];
    var profile = state.profile || {};
    var todayStr = new Date().toISOString().slice(0, 10);

    // Exam countdown
    var daysUntilExam = profile.examDate ? daysBetween(todayStr, profile.examDate) : null;
    var examApproaching = daysUntilExam !== null && daysUntilExam >= 0 && daysUntilExam <= 14;

    // Subjects studied
    var studiedSet = {};
    quizzes.forEach(function (q) { if (q.subject) studiedSet[q.subject] = true; });
    tasks.forEach(function (t) { if (t.subject) studiedSet[t.subject] = true; });
    (state.materials || []).forEach(function (m) { if (m.subject) studiedSet[m.subject] = true; });

    var totalSubjectsStudied = Object.keys(studiedSet).length || subjects.length;

    var averageQuizScore = quizzes.length
      ? Math.round(quizzes.reduce(function (sum, q) { return sum + (Number(q.scorePercent) || 0); }, 0) / quizzes.length)
      : 0;

    var studyHours = Math.round(((state.totalStudyMinutes || 0) / 60) * 10) / 10;

    // Group quiz performance by subject
    var subjectStatsMap = {};
    subjects.forEach(function (s) {
      subjectStatsMap[s.name] = { name: s.name, color: s.color || '#8b5cf6', scores: [], attempts: 0, completedTasks: 0, totalTasks: 0 };
    });

    quizzes.forEach(function (q) {
      if (!subjectStatsMap[q.subject]) {
        subjectStatsMap[q.subject] = { name: q.subject, color: '#a78bfa', scores: [], attempts: 0, completedTasks: 0, totalTasks: 0 };
      }
      subjectStatsMap[q.subject].scores.push(Number(q.scorePercent) || 0);
      subjectStatsMap[q.subject].attempts += 1;
    });

    tasks.forEach(function (t) {
      if (!subjectStatsMap[t.subject]) {
        subjectStatsMap[t.subject] = { name: t.subject, color: '#38bdf8', scores: [], attempts: 0, completedTasks: 0, totalTasks: 0 };
      }
      subjectStatsMap[t.subject].totalTasks += 1;
      if (t.status === 'Completed') subjectStatsMap[t.subject].completedTasks += 1;
    });

    var subjectMastery = Object.keys(subjectStatsMap).map(function (key) {
      var item = subjectStatsMap[key];
      var avg = item.scores.length
        ? Math.round(item.scores.reduce(function (a, b) { return a + b; }, 0) / item.scores.length)
        : null;
      return {
        name: item.name,
        color: item.color,
        avgScore: avg,
        attempts: item.attempts,
        completedTasks: item.completedTasks,
        totalTasks: item.totalTasks
      };
    });

    var strongSubjects = subjectMastery
      .filter(function (s) { return s.avgScore !== null && s.avgScore >= 75; })
      .sort(function (a, b) { return b.avgScore - a.avgScore; });

    var weakSubjects = subjectMastery
      .filter(function (s) { return s.avgScore !== null && s.avgScore < 70; })
      .sort(function (a, b) { return a.avgScore - b.avgScore; });

    // Topic-level aggregation
    var topicMap = {};
    quizzes.forEach(function (q) {
      var key = q.subject + '::' + q.topic;
      if (!topicMap[key]) {
        topicMap[key] = { subject: q.subject, topic: q.topic, scores: [], latestScore: 0, latestDate: q.date, lowCount: 0 };
      }
      var sc = Number(q.scorePercent) || 0;
      topicMap[key].scores.push(sc);
      if (sc < 65) topicMap[key].lowCount += 1;
      if (!topicMap[key].latestDate || String(q.date) >= String(topicMap[key].latestDate)) {
        topicMap[key].latestScore = sc;
        topicMap[key].latestDate = q.date;
      }
    });

    var topicSummaries = Object.keys(topicMap).map(function (k) {
      var t = topicMap[k];
      var avg = Math.round(t.scores.reduce(function (a, b) { return a + b; }, 0) / t.scores.length);
      var daysSince = daysBetween(t.latestDate, todayStr);
      return {
        subject: t.subject,
        topic: t.topic,
        avgScore: avg,
        latestScore: t.latestScore,
        attempts: t.scores.length,
        lowCount: t.lowCount,
        latestDate: t.latestDate,
        daysSince: daysSince === null ? 0 : daysSince
      };
    });

    var strongTopics = topicSummaries
      .filter(function (t) { return t.latestScore >= 75; })
      .sort(function (a, b) { return b.latestScore - a.latestScore; });

    var topicsRequiringRevision = topicSummaries
      .filter(function (t) { return t.latestScore < 75 || t.avgScore < 75; })
      .sort(function (a, b) { return a.latestScore - b.latestScore; });

    var staleTopics = topicSummaries
      .filter(function (t) { return t.daysSince >= 3; })
      .sort(function (a, b) { return b.daysSince - a.daysSince; });

    // Completed topics
    var completedMap = {};
    topicSummaries.forEach(function (t) {
      if (t.latestScore >= 75) {
        completedMap[t.subject + '::' + t.topic] = { subject: t.subject, topic: t.topic, source: 'Quiz Mastery (' + t.latestScore + '%)' };
      }
    });
    tasks.forEach(function (t) {
      if (t.status === 'Completed' && t.topic) {
        var k = t.subject + '::' + t.topic;
        if (!completedMap[k]) {
          completedMap[k] = { subject: t.subject, topic: t.topic, source: 'Completed Study Task' };
        }
      }
    });
    var completedTopics = Object.keys(completedMap).map(function (k) { return completedMap[k]; });

    // Overdue / missed deadline tasks
    var overdueTasks = tasks.filter(function (t) {
      return t.status !== 'Completed' && t.dueDate && t.dueDate < todayStr;
    });

    var todaysTasks = tasks.filter(function (t) { return t.dueDate === todayStr; });
    if (todaysTasks.length === 0) {
      todaysTasks = tasks.filter(function (t) { return t.status !== 'Completed'; }).slice(0, 4);
    }

    // Rule-Based Adaptive Learning Recommendations (strictly driven by actual activity & quiz history)
    var recommendations = [];
    var seenKeys = {};

    // Rule 1: Repeatedly incorrect / very low score -> recommend simpler Beginner explanation
    topicSummaries.forEach(function (ts) {
      if ((ts.lowCount >= 2 || ts.latestScore < 50) && !seenKeys['simple-' + ts.topic]) {
        seenKeys['simple-' + ts.topic] = true;
        recommendations.push({
          id: 'rule-simple-' + ts.topic,
          ruleTag: 'Simpler Explanation Rule',
          priority: 'High',
          subject: ts.subject,
          topic: ts.topic,
          title: 'Switch to Beginner Explanation for ' + ts.topic,
          reason: 'Recorded ' + ts.latestScore + '% on ' + ts.topic + ' (' + ts.attempts + ' attempt' + (ts.attempts > 1 ? 's' : '') + '). Start with a simpler analogy-driven walkthrough in AI Tutor.',
          actionLabel: 'Explain Simpler in AI Tutor',
          targetView: 'tutor',
          preferredLevel: 'Beginner'
        });
      }
    });

    // Rule 5: Approaching Exam -> prioritize focus subjects & weak topics
    if (examApproaching) {
      var focusList = profile.focusSubjects || [];
      var examWeak = topicsRequiringRevision.find(function (w) {
        return focusList.length === 0 || focusList.indexOf(w.subject) !== -1;
      }) || topicsRequiringRevision[0];
      if (examWeak && !seenKeys['exam-' + examWeak.topic]) {
        seenKeys['exam-' + examWeak.topic] = true;
        recommendations.push({
          id: 'rule-exam-' + examWeak.topic,
          ruleTag: 'Exam Countdown (' + daysUntilExam + 'd left)',
          priority: 'High',
          subject: examWeak.subject,
          topic: examWeak.topic,
          title: 'Exam Priority: Master ' + examWeak.topic,
          reason: 'Your exam is in ' + daysUntilExam + ' day' + (daysUntilExam === 1 ? '' : 's') + ' and ' + examWeak.topic + ' currently stands at ' + examWeak.latestScore + '%. Prioritize timed practice now.',
          actionLabel: 'Start Timed Practice',
          targetView: 'timed'
        });
      }
    }

    // Rule 3: Poor performance in a subject (<70%) -> targeted practice
    weakSubjects.forEach(function (ws) {
      var weakTopicObj = topicsRequiringRevision.find(function (t) { return t.subject === ws.name; });
      var targetTopic = weakTopicObj ? weakTopicObj.topic : ((subjects.find(function (s) { return s.name === ws.name; }) || {}).topics || [])[0] || ws.name;
      if (!seenKeys['subj-' + ws.name]) {
        seenKeys['subj-' + ws.name] = true;
        recommendations.push({
          id: 'rule-subj-' + ws.name,
          ruleTag: 'Subject Practice Rule',
          priority: 'High',
          subject: ws.name,
          topic: targetTopic,
          title: 'Targeted Practice: ' + ws.name,
          reason: 'Your average in ' + ws.name + ' is ' + ws.avgScore + '% across ' + ws.attempts + ' quiz' + (ws.attempts > 1 ? 'zes' : '') + '. Practice ' + targetTopic + ' with step-by-step feedback.',
          actionLabel: 'Practice Quiz Now',
          targetView: 'quiz'
        });
      }
    });

    // Rule 4: Not revised recently (>= 3 days old or never quizzed) -> recommend revision
    staleTopics.forEach(function (st) {
      if (!seenKeys['stale-' + st.topic]) {
        seenKeys['stale-' + st.topic] = true;
        recommendations.push({
          id: 'rule-stale-' + st.topic,
          ruleTag: 'Spaced Revision Rule',
          priority: 'Medium',
          subject: st.subject,
          topic: st.topic,
          title: 'Refresh ' + st.topic + ' (Last studied ' + st.daysSince + 'd ago)',
          reason: 'You have not tested ' + st.topic + ' in ' + st.daysSince + ' days. Quick flashcard review or a 5-question quiz prevents forgetting.',
          actionLabel: 'Review Flashcards',
          targetView: 'flashcards'
        });
      }
    });

    // Rule 2: Scored well (>= 85%) -> recommend Advanced questions
    strongTopics.forEach(function (strong) {
      if (strong.latestScore >= 85 && !seenKeys['adv-' + strong.topic]) {
        seenKeys['adv-' + strong.topic] = true;
        recommendations.push({
          id: 'rule-adv-' + strong.topic,
          ruleTag: 'Mastery Challenge Rule',
          priority: 'Medium',
          subject: strong.subject,
          topic: strong.topic,
          title: 'Level Up to Advanced ' + strong.topic,
          reason: 'You scored ' + strong.latestScore + '% on ' + strong.topic + '! Challenge yourself with Advanced-difficulty questions.',
          actionLabel: 'Take Advanced Quiz',
          targetView: 'quiz',
          preferredDifficulty: 'Advanced'
        });
      }
    });

    // Rule 6: Missed deadlines -> suggest breaking into smaller tasks
    if (overdueTasks.length > 0) {
      var missed = overdueTasks[0];
      recommendations.push({
        id: 'rule-missed-' + missed.id,
        ruleTag: 'Missed Deadline Recovery',
        priority: 'High',
        subject: missed.subject,
        topic: missed.topic,
        title: 'Split Overdue Task: ' + missed.topic,
        reason: '"' + missed.title + '" missed its ' + missed.dueDate + ' deadline. Break it into a smaller 20-minute study block in Study Planner.',
        actionLabel: 'Fix in Study Planner',
        targetView: 'planner'
      });
    }

    return {
      totalSubjectsStudied: totalSubjectsStudied,
      averageQuizScore: averageQuizScore,
      studyHours: studyHours,
      totalStudyMinutes: state.totalStudyMinutes || 0,
      totalQuizzes: quizzes.length,
      completedSessionsCount: (state.completedSessionsCount || 0) + tasks.filter(function (t) { return t.status === 'Completed'; }).length,
      daysUntilExam: daysUntilExam,
      examApproaching: examApproaching,
      subjectMastery: subjectMastery,
      strongSubjects: strongSubjects,
      weakSubjects: weakSubjects,
      strongTopics: strongTopics,
      topicsRequiringRevision: topicsRequiringRevision,
      staleTopics: staleTopics,
      completedTopics: completedTopics,
      overdueTasks: overdueTasks,
      todaysTasks: todaysTasks,
      recommendations: recommendations
    };
  }

  window.LearnMate.store = {
    loadState: loadState,
    saveState: saveState,
    resetDemoState: resetDemoState,
    clearAllState: clearAllState,
    computeAnalytics: computeAnalytics
  };
})();
