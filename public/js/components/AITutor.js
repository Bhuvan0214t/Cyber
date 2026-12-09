(function () {
  window.LearnMate = window.LearnMate || {};
  var h = React.createElement;

  var SUGGESTED_PROMPTS = [
    { label: 'Explain C programming loops.', subject: 'C Programming', topic: 'Loops in C' },
    { label: "What is Ohm's law?", subject: 'Basic Electrical and Electronics Engineering', topic: "Ohm's Law" },
    { label: 'Explain matrices with examples.', subject: 'Mathematics', topic: 'Matrices' }
  ];

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function formatTutorMarkdown(text) {
    var codeBlocks = [];
    var raw = String(text || '').replace(/```(\w*)\n([\s\S]*?)```/g, function (_, lang, code) {
      var idx = codeBlocks.length;
      codeBlocks.push('<pre><code>' + escapeHtml(code.trim()) + '</code></pre>');
      return '@@CODEBLOCK_' + idx + '@@';
    });

    var lines = raw.split('\n');
    var html = [];
    var inUl = false;
    var inOl = false;

    function closeLists() {
      if (inUl) { html.push('</ul>'); inUl = false; }
      if (inOl) { html.push('</ol>'); inOl = false; }
    }

    function inlineFormat(line) {
      return escapeHtml(line)
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');
    }

    lines.forEach(function (line) {
      var trimmed = line.trim();
      if (!trimmed) {
        closeLists();
        return;
      }
      if (trimmed.indexOf('@@CODEBLOCK_') === 0) {
        closeLists();
        var cbIdx = Number(trimmed.replace(/[^0-9]/g, ''));
        html.push(codeBlocks[cbIdx] || '');
        return;
      }
      if (trimmed.indexOf('### ') === 0) {
        closeLists();
        html.push('<h3>' + inlineFormat(trimmed.slice(4)) + '</h3>');
        return;
      }
      if (trimmed.indexOf('#### ') === 0) {
        closeLists();
        html.push('<h4>' + inlineFormat(trimmed.slice(5)) + '</h4>');
        return;
      }
      if (/^[-*]\s+/.test(trimmed)) {
        if (inOl) { html.push('</ol>'); inOl = false; }
        if (!inUl) { html.push('<ul>'); inUl = true; }
        html.push('<li>' + inlineFormat(trimmed.replace(/^[-*]\s+/, '')) + '</li>');
        return;
      }
      if (/^\d+\.\s+/.test(trimmed)) {
        if (inUl) { html.push('</ul>'); inUl = false; }
        if (!inOl) { html.push('<ol>'); inOl = true; }
        html.push('<li>' + inlineFormat(trimmed.replace(/^\d+\.\s+/, '')) + '</li>');
        return;
      }
      closeLists();
      html.push('<p>' + inlineFormat(trimmed) + '</p>');
    });
    closeLists();
    return html.join('');
  }

  function AITutor(props) {
    var state = props.state;
    var preset = props.preset || {};
    var onRecordStudy = props.onRecordStudy;
    var onLaunchQuiz = props.onLaunchQuiz;

    var Icons = window.LearnMate.Icons;
    var api = window.LearnMate.api;

    var defaultSubj = preset.subject || (state.subjects[0] && state.subjects[0].name) || 'C Programming';
    var foundSubjObj = state.subjects.find(function (s) { return s.name === defaultSubj; });
    var defaultTopic = preset.topic || (foundSubjObj && foundSubjObj.topics[0]) || 'Loops in C';

    var _subj = React.useState(defaultSubj);
    var subject = _subj[0], setSubject = _subj[1];

    var _topic = React.useState(defaultTopic);
    var topic = _topic[0], setTopic = _topic[1];

    var _level = React.useState('Beginner');
    var level = _level[0], setLevel = _level[1];

    var _input = React.useState('');
    var input = _input[0], setInput = _input[1];

    var _messages = React.useState([]);
    var messages = _messages[0], setMessages = _messages[1];

    var _loading = React.useState(false);
    var loading = _loading[0], setLoading = _loading[1];

    var _error = React.useState('');
    var error = _error[0], setError = _error[1];

    var endRef = React.useRef(null);

    React.useEffect(function () {
      if (preset && preset.subject) setSubject(preset.subject);
      if (preset && preset.topic) setTopic(preset.topic);
    }, [preset.subject, preset.topic]);

    React.useEffect(function () {
      if (endRef.current && typeof endRef.current.scrollIntoView === 'function') {
        endRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, [messages.length, loading]);

    var currentSubjectObj = state.subjects.find(function (s) { return s.name === subject; });
    var suggestedTopics = currentSubjectObj ? currentSubjectObj.topics : [];

    async function sendMessage(overridePrompt, overrideSubj, overrideTopic) {
      var text = String(overridePrompt !== undefined ? overridePrompt : input).trim();
      var activeSubj = overrideSubj || subject.trim();
      var activeTopic = overrideTopic || topic.trim();

      if (!activeSubj) {
        setError('Please enter or select a subject.');
        return;
      }
      if (!activeTopic) {
        setError('Please enter or select a topic.');
        return;
      }
      if (!text) {
        setError('Please type a question or pick a suggested prompt.');
        return;
      }

      setError('');
      if (overridePrompt === undefined) setInput('');

      var userMsg = {
        id: 'u-' + Date.now(),
        role: 'user',
        text: text,
        subject: activeSubj,
        topic: activeTopic,
        level: level
      };

      var nextHistory = messages.concat([userMsg]);
      setMessages(nextHistory);
      setLoading(true);

      try {
        var res = await api.askTutor({
          subject: activeSubj,
          topic: activeTopic,
          level: level,
          question: text,
          history: nextHistory
        });

        var aiMsg = {
          id: 'a-' + Date.now(),
          role: 'assistant',
          text: res.reply,
          mode: res.mode,
          provider: res.provider || (res.mode === 'ai' ? 'Gemini API' : 'Demo Mode'),
          subject: activeSubj,
          topic: activeTopic,
          level: level
        };
        setMessages(function (prev) { return prev.concat([aiMsg]); });
        if (onRecordStudy) onRecordStudy(5);
      } catch (err) {
        setError(err.message || 'Unable to get a tutor response right now.');
      } finally {
        setLoading(false);
      }
    }

    function handleSubjectChange(nextSubj) {
      setSubject(nextSubj);
      var match = state.subjects.find(function (s) { return s.name === nextSubj; });
      if (match && match.topics.length > 0) {
        setTopic(match.topics[0]);
      }
    }

    return h('div', { className: 'space-y-5 lm-fade-in' },
      // Controls Card
      h('section', { className: 'lm-card p-5' },
        h('div', { className: 'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4' },
          h('div', null,
            h('h1', { className: 'text-xl font-bold text-white' }, 'AI Tutor'),
            h('p', { className: 'text-xs text-slate-400' }, 'Step-by-step explanations, real-world analogies, and interactive follow-ups')
          ),
          h('div', { className: 'flex flex-wrap items-center gap-2' },
            ['Beginner', 'Intermediate', 'Advanced'].map(function (lvl) {
              var active = level === lvl;
              return h('button', {
                key: lvl,
                type: 'button',
                onClick: function () { setLevel(lvl); },
                className: 'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ' +
                  (active
                    ? 'lm-gradient-btn'
                    : 'bg-slate-900/70 text-slate-300 border border-slate-700 hover:border-violet-500/40')
              }, lvl);
            }),
            h('button', {
              type: 'button',
              onClick: function () { onLaunchQuiz(subject, topic); },
              className: 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-500/30 transition-colors cursor-pointer'
            }, 'Quiz Me on This Topic →')
          )
        ),

        h('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-3' },
          h('div', null,
            h('label', { className: 'block text-xs font-medium text-slate-400 mb-1.5', htmlFor: 'tutor-subject' }, 'Subject'),
            h('select', {
              id: 'tutor-subject',
              value: suggestedTopics.length ? subject : '__custom__',
              onChange: function (e) {
                if (e.target.value !== '__custom__') handleSubjectChange(e.target.value);
              },
              className: 'lm-input w-full px-3 py-2 text-sm mb-2'
            },
              state.subjects.map(function (s) {
                return h('option', { key: s.id, value: s.name }, s.name);
              }),
              h('option', { value: '__custom__' }, 'Custom Subject...')
            ),
            h('input', {
              id: 'tutor-subject-input',
              type: 'text',
              value: subject,
              onChange: function (e) { setSubject(e.target.value); },
              placeholder: 'Or type any subject...',
              className: 'lm-input w-full px-3 py-2 text-sm'
            })
          ),
          h('div', null,
            h('label', { className: 'block text-xs font-medium text-slate-400 mb-1.5', htmlFor: 'tutor-topic' }, 'Topic'),
            suggestedTopics.length > 0 ? h('select', {
              id: 'tutor-topic',
              value: suggestedTopics.indexOf(topic) !== -1 ? topic : '__custom__',
              onChange: function (e) {
                if (e.target.value !== '__custom__') setTopic(e.target.value);
              },
              className: 'lm-input w-full px-3 py-2 text-sm mb-2'
            },
              suggestedTopics.map(function (t) {
                return h('option', { key: t, value: t }, t);
              }),
              h('option', { value: '__custom__' }, 'Custom Topic...')
            ) : null,
            h('input', {
              id: 'tutor-topic-input',
              type: 'text',
              value: topic,
              onChange: function (e) { setTopic(e.target.value); },
              placeholder: 'Type any topic (e.g., Pointers, Eigenvalues)...',
              className: 'lm-input w-full px-3 py-2 text-sm'
            })
          )
        ),

        // Suggested Prompts
        h('div', { className: 'mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2' },
          h('span', { className: 'text-xs font-medium text-slate-400 mr-1' }, 'Suggested prompts:'),
          SUGGESTED_PROMPTS.map(function (sp) {
            return h('button', {
              key: sp.label,
              type: 'button',
              onClick: function () {
                setSubject(sp.subject);
                setTopic(sp.topic);
                sendMessage(sp.label, sp.subject, sp.topic);
              },
              className: 'px-3 py-1.5 rounded-full text-xs font-medium bg-violet-500/12 hover:bg-violet-500/25 text-violet-200 border border-violet-500/25 transition-colors cursor-pointer'
            }, sp.label);
          }),
          messages.length > 0 ? h('button', {
            type: 'button',
            onClick: function () { setMessages([]); setError(''); },
            className: 'ml-auto px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer'
          }, 'Clear Session') : null
        )
      ),

      // Chat Window
      h('section', { className: 'lm-card p-5 flex flex-col min-h-[380px] max-h-[580px]' },
        h('div', { className: 'flex-1 overflow-y-auto space-y-4 pr-1' },
          messages.length === 0
            ? h('div', { className: 'h-full py-10 flex flex-col items-center justify-center text-center max-w-lg mx-auto' },
                h('div', { className: 'w-14 h-14 rounded-2xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center mb-3 text-violet-300' },
                  h(Icons.Bot, { className: 'w-7 h-7' })
                ),
                h('h2', { className: 'text-base font-bold text-white' }, 'Ready to learn ' + (topic || 'a new topic') + '?'),
                h('p', { className: 'text-xs text-slate-400 mt-1.5 leading-relaxed' },
                  'Ask any question below or click one of the suggested prompts above. You can ask follow-up questions like "Give me a worked example" or "Explain simpler".'
                ),
                h('button', {
                  type: 'button',
                  onClick: function () { sendMessage('Explain ' + topic + ' with a real-world analogy and step-by-step examples.'); },
                  className: 'mt-4 lm-gradient-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer'
                }, 'Explain "' + topic + '" Now')
              )
            : messages.map(function (msg) {
                var isUser = msg.role === 'user';
                return h('div', {
                  key: msg.id,
                  className: 'flex ' + (isUser ? 'justify-end' : 'justify-start')
                },
                  h('div', {
                    className: 'max-w-[88%] sm:max-w-[78%] rounded-2xl p-4 ' +
                      (isUser
                        ? 'bg-gradient-to-br from-violet-600/35 to-indigo-600/30 border border-violet-400/35 text-white'
                        : 'bg-slate-900/85 border border-slate-700/70 text-slate-200')
                  },
                    h('div', { className: 'flex items-center justify-between gap-3 mb-1.5' },
                      h('span', { className: 'text-[11px] font-semibold uppercase tracking-wide ' + (isUser ? 'text-violet-200' : 'text-slate-400') },
                        isUser ? ('You · ' + msg.level) : ('LearnMate Tutor · ' + msg.topic)
                      ),
                      !isUser ? h('span', {
                        className: 'px-2 py-0.5 rounded-full text-[10px] font-semibold border ' +
                          (msg.mode === 'ai'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border-amber-500/30')
                      }, msg.mode === 'ai' ? 'Live Gemini AI' : 'Demo Mode') : null
                    ),
                    isUser
                      ? h('p', { className: 'text-sm leading-relaxed' }, msg.text)
                      : h('div', {
                          className: 'lm-prose text-sm',
                          dangerouslySetInnerHTML: { __html: formatTutorMarkdown(msg.text) }
                        })
                  )
                );
              }),
          loading ? h('div', { className: 'flex justify-start' },
            h('div', { className: 'rounded-2xl px-4 py-3 bg-slate-900/85 border border-slate-700/70 inline-flex items-center gap-2' },
              h('span', { className: 'w-2 h-2 rounded-full bg-violet-400 lm-pulse-dot' }),
              h('span', { className: 'w-2 h-2 rounded-full bg-violet-400 lm-pulse-dot' }),
              h('span', { className: 'w-2 h-2 rounded-full bg-violet-400 lm-pulse-dot' }),
              h('span', { className: 'text-xs text-slate-400 ml-1' }, 'Thinking step by step...')
            )
          ) : null,
          h('div', { ref: endRef })
        ),

        error ? h('div', { className: 'mt-3 px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200 flex items-center gap-2' },
          h(Icons.AlertCircle, { className: 'w-4 h-4 shrink-0' }),
          error
        ) : null,

        // Input Composer
        h('form', {
          onSubmit: function (e) {
            e.preventDefault();
            sendMessage();
          },
          className: 'mt-4 pt-3 border-t border-slate-800/80 flex gap-2.5'
        },
          h('input', {
            id: 'tutor-chat-input',
            type: 'text',
            value: input,
            onChange: function (e) { setInput(e.target.value); },
            placeholder: messages.length > 0 ? 'Ask a follow-up question...' : 'Ask anything about ' + (topic || 'this subject') + '...',
            disabled: loading,
            className: 'lm-input flex-1 px-4 py-2.5 text-sm'
          }),
          h('button', {
            type: 'submit',
            disabled: loading,
            className: 'lm-gradient-btn px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer'
          }, h(Icons.Send, { className: 'w-4 h-4' }), h('span', { className: 'hidden sm:inline' }, 'Ask AI'))
        )
      )
    );
  }

  window.LearnMate.AITutor = AITutor;
})();
