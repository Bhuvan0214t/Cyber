(function () {
  window.LearnMate = window.LearnMate || {};
  var h = React.createElement;

  function SmartQuiz(props) {
    var state = props.state;
    var preset = props.preset || {};
    var onSaveQuizResult = props.onSaveQuizResult;
    var onLaunchTutor = props.onLaunchTutor;
    var onNavigate = props.onNavigate;

    var Icons = window.LearnMate.Icons;
    var api = window.LearnMate.api;

    var defaultSubj = preset.subject || (state.subjects[0] && state.subjects[0].name) || 'C Programming';
    var foundSubj = state.subjects.find(function (s) { return s.name === defaultSubj; });
    var defaultTopic = preset.topic || (foundSubj && foundSubj.topics[0]) || 'Loops in C';

    var _subj = React.useState(defaultSubj);
    var subject = _subj[0], setSubject = _subj[1];

    var _topic = React.useState(defaultTopic);
    var topic = _topic[0], setTopic = _topic[1];

    var _diff = React.useState('Intermediate');
    var difficulty = _diff[0], setDifficulty = _diff[1];

    var _count = React.useState(5);
    var count = _count[0], setCount = _count[1];

    var _phase = React.useState('setup'); // 'setup' | 'active' | 'results'
    var phase = _phase[0], setPhase = _phase[1];

    var _questions = React.useState([]);
    var questions = _questions[0], setQuestions = _questions[1];

    var _mode = React.useState('demo');
    var quizMode = _mode[0], setQuizMode = _mode[1];

    var _idx = React.useState(0);
    var currentIdx = _idx[0], setCurrentIdx = _idx[1];

    var _answers = React.useState({}); // { [qIndex]: selectedOptionIdx }
    var answers = _answers[0], setAnswers = _answers[1];

    var _startedAt = React.useState(0);
    var startedAt = _startedAt[0], setStartedAt = _startedAt[1];

    var _lastResult = React.useState(null);
    var lastResult = _lastResult[0], setLastResult = _lastResult[1];

    var _loading = React.useState(false);
    var loading = _loading[0], setLoading = _loading[1];

    var _error = React.useState('');
    var error = _error[0], setError = _error[1];

    React.useEffect(function () {
      if (preset && preset.subject) setSubject(preset.subject);
      if (preset && preset.topic) setTopic(preset.topic);
    }, [preset.subject, preset.topic]);

    var currentSubjObj = state.subjects.find(function (s) { return s.name === subject; });
    var topicOptions = currentSubjObj ? currentSubjObj.topics : [];

    async function startQuiz(e) {
      if (e) e.preventDefault();
      if (!subject.trim() || !topic.trim()) {
        setError('Please select or enter both a subject and a topic.');
        return;
      }
      setError('');
      setLoading(true);
      try {
        var res = await api.generateQuiz({
          subject: subject.trim(),
          topic: topic.trim(),
          difficulty: difficulty,
          count: count
        });
        setQuestions(res.questions || []);
        setQuizMode(res.mode || 'demo');
        setCurrentIdx(0);
        setAnswers({});
        setStartedAt(Date.now());
        setLastResult(null);
        setPhase('active');
      } catch (err) {
        setError(err.message || 'Failed to generate quiz.');
      } finally {
        setLoading(false);
      }
    }

    function selectOption(optIdx) {
      if (answers[currentIdx] !== undefined) return; // Lock once answered to show immediate feedback
      setAnswers(function (prev) {
        var next = Object.assign({}, prev);
        next[currentIdx] = optIdx;
        return next;
      });
    }

    function nextOrFinish() {
      if (currentIdx + 1 < questions.length) {
        setCurrentIdx(currentIdx + 1);
        return;
      }
      // Compute final score and save to dashboard/progress
      var correct = 0;
      questions.forEach(function (q, i) {
        if (answers[i] === q.correctIndex) correct += 1;
      });
      var total = questions.length || 1;
      var scorePercent = Math.round((correct / total) * 100);
      var durationSec = Math.max(15, Math.round((Date.now() - startedAt) / 1000));

      var record = {
        id: 'q-' + Date.now(),
        subject: subject.trim(),
        topic: topic.trim(),
        difficulty: difficulty,
        totalQuestions: total,
        correctAnswers: correct,
        scorePercent: scorePercent,
        date: new Date().toISOString().slice(0, 10),
        durationSec: durationSec
      };
      setLastResult(record);
      onSaveQuizResult(record);
      setPhase('results');
    }

    if (phase === 'setup') {
      return h('div', { className: 'max-w-3xl mx-auto space-y-5 lm-fade-in' },
        h('section', { className: 'lm-card p-6' },
          h('div', { className: 'flex items-center justify-between gap-3 mb-5' },
            h('div', null,
              h('h1', { className: 'text-xl font-bold text-white' }, 'Smart Quiz'),
              h('p', { className: 'text-xs text-slate-400 mt-0.5' }, 'Generate a 5 or 10-question MCQ quiz with instant explanations and dashboard score tracking')
            ),
            h('div', { className: 'w-11 h-11 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-300' },
              h(Icons.Zap, { className: 'w-5 h-5' })
            )
          ),

          h('form', { onSubmit: startQuiz, className: 'space-y-4' },
            h('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-4' },
              h('div', null,
                h('label', { className: 'block text-xs font-medium text-slate-400 mb-1.5', htmlFor: 'quiz-subject-select' }, 'Subject'),
                h('select', {
                  id: 'quiz-subject-select',
                  value: topicOptions.length ? subject : '__custom__',
                  onChange: function (e) {
                    var val = e.target.value;
                    if (val !== '__custom__') {
                      setSubject(val);
                      var found = state.subjects.find(function (s) { return s.name === val; });
                      if (found && found.topics[0]) setTopic(found.topics[0]);
                    }
                  },
                  className: 'lm-input w-full px-3 py-2 text-sm mb-2'
                },
                  state.subjects.map(function (s) {
                    return h('option', { key: s.id, value: s.name }, s.name);
                  }),
                  h('option', { value: '__custom__' }, 'Custom Subject...')
                ),
                h('input', {
                  id: 'quiz-subject-input',
                  type: 'text',
                  value: subject,
                  onChange: function (e) { setSubject(e.target.value); },
                  placeholder: 'Subject name...',
                  className: 'lm-input w-full px-3 py-2 text-sm'
                })
              ),
              h('div', null,
                h('label', { className: 'block text-xs font-medium text-slate-400 mb-1.5', htmlFor: 'quiz-topic-select' }, 'Topic'),
                topicOptions.length > 0 ? h('select', {
                  id: 'quiz-topic-select',
                  value: topicOptions.indexOf(topic) !== -1 ? topic : '__custom__',
                  onChange: function (e) {
                    if (e.target.value !== '__custom__') setTopic(e.target.value);
                  },
                  className: 'lm-input w-full px-3 py-2 text-sm mb-2'
                },
                  topicOptions.map(function (t) {
                    return h('option', { key: t, value: t }, t);
                  }),
                  h('option', { value: '__custom__' }, 'Custom Topic...')
                ) : null,
                h('input', {
                  id: 'quiz-topic-input',
                  type: 'text',
                  value: topic,
                  onChange: function (e) { setTopic(e.target.value); },
                  placeholder: 'Topic name...',
                  className: 'lm-input w-full px-3 py-2 text-sm'
                })
              )
            ),

            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-4' },
              h('div', null,
                h('label', { className: 'block text-xs font-medium text-slate-400 mb-1.5' }, 'Difficulty Level'),
                h('div', { className: 'grid grid-cols-3 gap-2' },
                  ['Beginner', 'Intermediate', 'Advanced'].map(function (d) {
                    var active = difficulty === d;
                    return h('button', {
                      key: d,
                      type: 'button',
                      onClick: function () { setDifficulty(d); },
                      className: 'py-2 px-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ' +
                        (active ? 'lm-gradient-btn' : 'bg-slate-900/70 text-slate-300 border-slate-700 hover:border-violet-500/40')
                    }, d);
                  })
                )
              ),
              h('div', null,
                h('label', { className: 'block text-xs font-medium text-slate-400 mb-1.5' }, 'Number of Questions'),
                h('div', { className: 'grid grid-cols-2 gap-2' },
                  [5, 10].map(function (num) {
                    var active = count === num;
                    return h('button', {
                      key: num,
                      type: 'button',
                      onClick: function () { setCount(num); },
                      className: 'py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ' +
                        (active ? 'lm-gradient-btn' : 'bg-slate-900/70 text-slate-300 border-slate-700 hover:border-violet-500/40')
                    }, num + ' Questions');
                  })
                )
              )
            ),

            error ? h('div', { className: 'px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200' }, error) : null,

            h('button', {
              type: 'submit',
              disabled: loading,
              className: 'w-full lm-gradient-btn py-3 rounded-xl text-sm font-bold cursor-pointer'
            }, loading ? 'Generating ' + count + ' Questions...' : 'Start ' + count + '-Question Smart Quiz')
          )
        )
      );
    }

    if (phase === 'active') {
      var q = questions[currentIdx];
      var selectedOpt = answers[currentIdx];
      var hasAnswered = selectedOpt !== undefined;
      var progressPct = Math.round(((currentIdx + 1) / questions.length) * 100);

      return h('div', { className: 'max-w-3xl mx-auto space-y-5 lm-fade-in' },
        h('section', { className: 'lm-card p-6 space-y-5' },
          h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
            h('div', null,
              h('span', { className: 'text-xs font-semibold text-violet-300' }, subject + ' · ' + topic),
              h('h2', { className: 'text-sm font-bold text-white mt-0.5' }, 'Question ' + (currentIdx + 1) + ' of ' + questions.length + ' (' + difficulty + ')')
            ),
            h('span', {
              className: 'px-2.5 py-1 rounded-full text-[11px] font-semibold border ' +
                (quizMode === 'ai'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30')
            }, quizMode === 'ai' ? 'Live Gemini AI Quiz' : 'Demo Mode Quiz')
          ),

          h('div', { className: 'h-2 rounded-full bg-slate-900 overflow-hidden' },
            h('div', {
              className: 'h-full rounded-full transition-all duration-300',
              style: { width: progressPct + '%', background: 'linear-gradient(90deg, #7c3aed, #38bdf8)' }
            })
          ),

          h('p', { className: 'text-base sm:text-lg font-semibold text-white leading-relaxed pt-1' }, q.question),

          h('div', { className: 'space-y-2.5' },
            q.options.map(function (opt, idx) {
              var isSelected = selectedOpt === idx;
              var isCorrect = idx === q.correctIndex;
              var cls = 'bg-slate-900/70 border-slate-700/80 text-slate-200 hover:border-violet-400/50';
              if (hasAnswered) {
                if (isCorrect) {
                  cls = 'bg-emerald-500/18 border-emerald-400/60 text-emerald-100';
                } else if (isSelected && !isCorrect) {
                  cls = 'bg-rose-500/18 border-rose-400/60 text-rose-100';
                } else {
                  cls = 'bg-slate-900/40 border-slate-800 text-slate-500';
                }
              }

              return h('button', {
                key: idx,
                type: 'button',
                disabled: hasAnswered,
                onClick: function () { selectOption(idx); },
                className: 'w-full text-left p-3.5 rounded-xl border text-sm font-medium transition-all flex items-center justify-between gap-3 cursor-pointer ' + cls
              },
                h('span', null,
                  h('span', { className: 'inline-block w-6 font-bold text-violet-300' }, String.fromCharCode(65 + idx) + '.'),
                  opt
                ),
                hasAnswered && isCorrect ? h('span', { className: 'text-xs font-bold text-emerald-300 shrink-0' }, 'Correct ✓') : null,
                hasAnswered && isSelected && !isCorrect ? h('span', { className: 'text-xs font-bold text-rose-300 shrink-0' }, 'Incorrect ✗') : null
              );
            })
          ),

          hasAnswered ? h('div', {
            className: 'p-4 rounded-xl border lm-fade-in ' +
              (selectedOpt === q.correctIndex
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : 'bg-amber-500/10 border-amber-500/30')
          },
            h('p', { className: 'text-xs font-bold uppercase tracking-wider mb-1 ' + (selectedOpt === q.correctIndex ? 'text-emerald-300' : 'text-amber-300') },
              selectedOpt === q.correctIndex ? 'Great job! Explanation:' : 'Review Explanation:'
            ),
            h('p', { className: 'text-sm text-slate-200 leading-relaxed' }, q.explanation)
          ) : null,

          h('div', { className: 'flex items-center justify-between pt-2' },
            h('button', {
              type: 'button',
              onClick: function () { setPhase('setup'); },
              className: 'px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white bg-slate-900/60 border border-slate-800 cursor-pointer'
            }, 'Cancel Quiz'),
            h('button', {
              type: 'button',
              disabled: !hasAnswered,
              onClick: nextOrFinish,
              className: 'lm-gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer'
            }, currentIdx + 1 < questions.length ? 'Next Question →' : 'Finish & Save Score')
          )
        )
      );
    }

    // Results Phase
    var scorePct = lastResult ? lastResult.scorePercent : 0;
    var passed = scorePct >= 75;

    return h('div', { className: 'max-w-3xl mx-auto space-y-5 lm-fade-in' },
      h('section', { className: 'lm-card p-6 text-center space-y-4' },
        h('div', {
          className: 'w-16 h-16 mx-auto rounded-2xl flex items-center justify-center border ' +
            (passed ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300' : 'bg-amber-500/15 border-amber-500/35 text-amber-300')
        }, h(Icons.Award, { className: 'w-8 h-8' })),
        h('div', null,
          h('p', { className: 'text-xs font-semibold uppercase tracking-wider text-violet-300' }, subject + ' · ' + topic),
          h('h2', { className: 'text-3xl font-extrabold text-white mt-1' }, scorePct + '% Score'),
          h('p', { className: 'text-sm text-slate-300 mt-1' },
            'You answered ' + (lastResult ? lastResult.correctAnswers : 0) + ' out of ' + (lastResult ? lastResult.totalQuestions : 0) + ' correctly in ' + (lastResult ? lastResult.durationSec : 0) + 's. Result saved to Dashboard & Progress Tracker!'
          )
        ),
        h('div', { className: 'flex flex-wrap justify-center gap-3 pt-2' },
          h('button', {
            type: 'button',
            onClick: function () { onLaunchTutor(subject, topic); },
            className: 'lm-gradient-btn px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer'
          }, passed ? 'Explore Advanced Concepts in AI Tutor' : 'Revise "' + topic + '" in AI Tutor'),
          h('button', {
            type: 'button',
            onClick: function () { setPhase('setup'); },
            className: 'px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 cursor-pointer'
          }, 'Take Another Quiz'),
          h('button', {
            type: 'button',
            onClick: function () { onNavigate('progress'); },
            className: 'px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-100 border border-indigo-400/30 cursor-pointer'
          }, 'View My Progress →')
        )
      ),

      // Question-by-question review
      h('section', { className: 'lm-card p-5 space-y-3' },
        h('h3', { className: 'text-sm font-bold text-white' }, 'Answer Breakdown'),
        questions.map(function (item, idx) {
          var userChoice = answers[idx];
          var correct = userChoice === item.correctIndex;
          return h('div', { key: idx, className: 'p-3.5 rounded-xl bg-slate-900/65 border border-slate-800 space-y-1.5' },
            h('div', { className: 'flex items-start justify-between gap-2' },
              h('p', { className: 'text-xs font-semibold text-white' }, (idx + 1) + '. ' + item.question),
              h('span', {
                className: 'px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ' +
                  (correct ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300')
              }, correct ? 'Correct' : 'Missed')
            ),
            h('p', { className: 'text-xs text-slate-400' },
              'Your answer: ',
              h('span', { className: correct ? 'text-emerald-300' : 'text-rose-300' }, item.options[userChoice] || '—'),
              !correct ? h('span', null, ' · Correct: ', h('span', { className: 'text-emerald-300' }, item.options[item.correctIndex])) : null
            ),
            h('p', { className: 'text-xs text-slate-300' }, item.explanation)
          );
        })
      )
    );
  }

  window.LearnMate.SmartQuiz = SmartQuiz;
})();
