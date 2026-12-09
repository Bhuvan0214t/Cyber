(function () {
  window.LearnMate = window.LearnMate || {};
  var h = React.createElement;

  var VIEW_TITLES = {
    dashboard: 'Student Dashboard',
    tutor: 'AI Tutor',
    materials: 'My Materials',
    quiz: 'Smart Quiz',
    planner: 'Study Planner',
    progress: 'My Progress',
    settings: 'Settings'
  };

  function getTodayDayLabel() {
    var names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return names[new Date().getDay()];
  }

  function App() {
    var store = window.LearnMate.store;
    var api = window.LearnMate.api;
    var Icons = window.LearnMate.Icons;

    var _state = React.useState(function () { return store.loadState(); });
    var state = _state[0], setState = _state[1];

    var _view = React.useState(function () {
      var hash = (window.location.hash || '').replace('#', '');
      return VIEW_TITLES[hash] ? hash : 'dashboard';
    });
    var activeView = _view[0], setActiveView = _view[1];

    var _collapsed = React.useState(false);
    var sidebarCollapsed = _collapsed[0], setSidebarCollapsed = _collapsed[1];

    var _mobileOpen = React.useState(false);
    var mobileOpen = _mobileOpen[0], setMobileOpen = _mobileOpen[1];

    var _preset = React.useState({ subject: '', topic: '' });
    var preset = _preset[0], setPreset = _preset[1];

    var _aiStatus = React.useState({
      aiMode: 'demo',
      model: 'LearnMate Demo Engine',
      message: 'Checking AI connection...'
    });
    var aiStatus = _aiStatus[0], setAiStatus = _aiStatus[1];

    var _toast = React.useState('');
    var toast = _toast[0], setToast = _toast[1];

    function showToast(msg) {
      setToast(msg);
      setTimeout(function () { setToast(''); }, 3200);
    }

    function refreshAiStatus() {
      api.getStatus().then(function (status) {
        setAiStatus(status);
      });
    }

    React.useEffect(function () {
      refreshAiStatus();
    }, []);

    React.useEffect(function () {
      store.saveState(state);
    }, [state]);

    function navigate(viewId) {
      if (!VIEW_TITLES[viewId]) return;
      setActiveView(viewId);
      window.location.hash = viewId;
    }

    function launchTutor(subject, topic) {
      setPreset({ subject: subject || '', topic: topic || '' });
      navigate('tutor');
    }

    function launchQuiz(subject, topic) {
      setPreset({ subject: subject || '', topic: topic || '' });
      navigate('quiz');
    }

    function recordStudyMinutes(mins, extraQuizCount, extraTaskCount) {
      var dayLabel = getTodayDayLabel();
      setState(function (prev) {
        var nextWeekly = (prev.weeklyActivity || []).map(function (d) {
          if (d.day !== dayLabel) return d;
          return {
            day: d.day,
            minutes: (d.minutes || 0) + (mins || 0),
            quizzes: (d.quizzes || 0) + (extraQuizCount || 0),
            tasks: (d.tasks || 0) + (extraTaskCount || 0)
          };
        });
        return Object.assign({}, prev, {
          totalStudyMinutes: (prev.totalStudyMinutes || 0) + (mins || 0),
          weeklyActivity: nextWeekly
        });
      });
    }

    function handleSaveQuizResult(record) {
      var mins = Math.max(5, Math.round((record.durationSec || 120) / 60));
      var dayLabel = getTodayDayLabel();
      setState(function (prev) {
        var nextWeekly = (prev.weeklyActivity || []).map(function (d) {
          if (d.day !== dayLabel) return d;
          return {
            day: d.day,
            minutes: (d.minutes || 0) + mins,
            quizzes: (d.quizzes || 0) + 1,
            tasks: d.tasks || 0
          };
        });
        // Ensure subject/topic exist in syllabus
        var hasSubj = prev.subjects.some(function (s) { return s.name === record.subject; });
        var nextSubjects = hasSubj
          ? prev.subjects.map(function (s) {
              if (s.name !== record.subject) return s;
              if (s.topics.indexOf(record.topic) !== -1) return s;
              return Object.assign({}, s, { topics: s.topics.concat([record.topic]) });
            })
          : prev.subjects.concat([{ id: 'subj-' + Date.now(), name: record.subject, color: '#a78bfa', topics: [record.topic] }]);

        return Object.assign({}, prev, {
          subjects: nextSubjects,
          quizResults: prev.quizResults.concat([record]),
          totalStudyMinutes: (prev.totalStudyMinutes || 0) + mins,
          weeklyActivity: nextWeekly
        });
      });
      showToast('Quiz score (' + record.scorePercent + '%) saved to Dashboard & Progress!');
    }

    function handleAddTask(task) {
      setState(function (prev) {
        return Object.assign({}, prev, {
          tasks: [task].concat(prev.tasks)
        });
      });
      showToast('Study task added to Planner.');
    }

    function handleUpdateTaskStatus(taskId, nextStatus) {
      var dayLabel = getTodayDayLabel();
      setState(function (prev) {
        var gainedComplete = false;
        var nextTasks = prev.tasks.map(function (t) {
          if (t.id !== taskId) return t;
          if (t.status !== 'Completed' && nextStatus === 'Completed') gainedComplete = true;
          return Object.assign({}, t, { status: nextStatus });
        });
        var nextWeekly = gainedComplete
          ? (prev.weeklyActivity || []).map(function (d) {
              return d.day === dayLabel ? Object.assign({}, d, { tasks: (d.tasks || 0) + 1, minutes: (d.minutes || 0) + 15 }) : d;
            })
          : prev.weeklyActivity;
        return Object.assign({}, prev, {
          tasks: nextTasks,
          totalStudyMinutes: (prev.totalStudyMinutes || 0) + (gainedComplete ? 15 : 0),
          weeklyActivity: nextWeekly
        });
      });
    }

    function handleToggleTaskCycle(taskId) {
      var order = ['Not Started', 'In Progress', 'Completed'];
      var target = state.tasks.find(function (t) { return t.id === taskId; });
      if (!target) return;
      var nextStatus = order[(order.indexOf(target.status) + 1) % order.length];
      handleUpdateTaskStatus(taskId, nextStatus);
    }

    function handleDeleteTask(taskId) {
      setState(function (prev) {
        return Object.assign({}, prev, {
          tasks: prev.tasks.filter(function (t) { return t.id !== taskId; })
        });
      });
    }

    function handleAddMaterial(doc) {
      setState(function (prev) {
        return Object.assign({}, prev, {
          materials: [doc].concat(prev.materials)
        });
      });
      showToast('Uploaded "' + doc.fileName + '" successfully.');
    }

    function handleUpdateMaterial(docId, patch) {
      setState(function (prev) {
        return Object.assign({}, prev, {
          materials: prev.materials.map(function (m) {
            return m.id === docId ? Object.assign({}, m, patch) : m;
          })
        });
      });
    }

    function handleDeleteMaterial(docId) {
      setState(function (prev) {
        return Object.assign({}, prev, {
          materials: prev.materials.filter(function (m) { return m.id !== docId; })
        });
      });
    }

    function handleUpdateProfile(profilePatch) {
      setState(function (prev) {
        return Object.assign({}, prev, {
          profile: Object.assign({}, prev.profile, profilePatch)
        });
      });
    }

    function handleAddSubjectTopic(subjectName, topicName) {
      setState(function (prev) {
        var exists = prev.subjects.some(function (s) { return s.name.toLowerCase() === subjectName.toLowerCase(); });
        var nextSubjects = exists
          ? prev.subjects.map(function (s) {
              if (s.name.toLowerCase() !== subjectName.toLowerCase()) return s;
              if (s.topics.indexOf(topicName) !== -1) return s;
              return Object.assign({}, s, { topics: s.topics.concat([topicName]) });
            })
          : prev.subjects.concat([{
              id: 'subj-' + Date.now(),
              name: subjectName,
              color: '#a78bfa',
              topics: [topicName]
            }]);
        return Object.assign({}, prev, { subjects: nextSubjects });
      });
    }

    var analytics = React.useMemo(function () {
      return store.computeAnalytics(state);
    }, [state]);

    function renderActiveView() {
      switch (activeView) {
        case 'tutor':
          return h(window.LearnMate.AITutor, {
            state: state,
            preset: preset,
            onRecordStudy: function (mins) { recordStudyMinutes(mins, 0, 0); },
            onLaunchQuiz: launchQuiz
          });
        case 'materials':
          return h(window.LearnMate.MyMaterials, {
            state: state,
            onAddMaterial: handleAddMaterial,
            onUpdateMaterial: handleUpdateMaterial,
            onDeleteMaterial: handleDeleteMaterial,
            onRecordStudy: function (mins) { recordStudyMinutes(mins, 0, 0); }
          });
        case 'quiz':
          return h(window.LearnMate.SmartQuiz, {
            state: state,
            preset: preset,
            onSaveQuizResult: handleSaveQuizResult,
            onLaunchTutor: launchTutor,
            onNavigate: navigate
          });
        case 'planner':
          return h(window.LearnMate.StudyPlanner, {
            state: state,
            analytics: analytics,
            onAddTask: handleAddTask,
            onUpdateTaskStatus: handleUpdateTaskStatus,
            onDeleteTask: handleDeleteTask,
            onLaunchTutor: launchTutor
          });
        case 'progress':
          return h(window.LearnMate.ProgressTracker, {
            state: state,
            analytics: analytics,
            onLaunchTutor: launchTutor,
            onLaunchQuiz: launchQuiz,
            onNavigate: navigate
          });
        case 'settings':
          return h(window.LearnMate.Settings, {
            state: state,
            aiStatus: aiStatus,
            onUpdateProfile: handleUpdateProfile,
            onAddSubjectTopic: handleAddSubjectTopic,
            onResetDemo: function () { setState(store.resetDemoState()); },
            onClearAll: function () { setState(store.clearAllState()); },
            onRefreshStatus: refreshAiStatus
          });
        case 'dashboard':
        default:
          return h(window.LearnMate.Dashboard, {
            state: state,
            analytics: analytics,
            onNavigate: navigate,
            onToggleTaskStatus: handleToggleTaskCycle,
            onLaunchTutor: launchTutor,
            onLaunchQuiz: launchQuiz
          });
      }
    }

    return h('div', { className: 'lm-backdrop min-h-screen flex text-slate-100' },
      h(window.LearnMate.Sidebar, {
        activeView: activeView,
        onSelect: navigate,
        collapsed: sidebarCollapsed,
        onToggleCollapse: function () { setSidebarCollapsed(!sidebarCollapsed); },
        mobileOpen: mobileOpen,
        onCloseMobile: function () { setMobileOpen(false); },
        aiStatus: aiStatus
      }),

      h('div', { className: 'flex-1 flex flex-col min-w-0' },
        // Top Header Bar
        h('header', { className: 'sticky top-0 z-30 border-b border-violet-500/15 bg-[#060b1d]/85 backdrop-blur-xl px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3' },
          h('div', { className: 'flex items-center gap-3 min-w-0' },
            h('button', {
              type: 'button',
              onClick: function () { setMobileOpen(true); },
              'aria-label': 'Open menu',
              className: 'lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer'
            }, h(Icons.Menu, { className: 'w-5 h-5' })),
            h('div', { className: 'min-w-0' },
              h('h2', { className: 'text-sm sm:text-base font-bold text-white truncate' }, VIEW_TITLES[activeView]),
              h('p', { className: 'text-[11px] text-slate-400 hidden sm:block' }, 'LearnMate AI · Learn Smarter. Understand Better.')
            )
          ),

          h('div', { className: 'flex items-center gap-2.5 shrink-0' },
            h('button', {
              type: 'button',
              onClick: function () { navigate('settings'); },
              className: 'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ' +
                (aiStatus.aiMode === 'ai'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-200 border-amber-500/30')
            },
              h('span', { className: 'w-2 h-2 rounded-full ' + (aiStatus.aiMode === 'ai' ? 'bg-emerald-400' : 'bg-amber-400') }),
              h('span', null, aiStatus.aiMode === 'ai' ? 'Gemini AI' : 'Demo Mode')
            ),
            h('div', { className: 'hidden sm:flex items-center gap-2 pl-2 border-l border-slate-800' },
              h('div', {
                className: 'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white',
                style: { background: 'linear-gradient(135deg, #7c3aed, #38bdf8)' }
              }, (state.profile.name || 'S').slice(0, 1).toUpperCase()),
              h('span', { className: 'text-xs font-medium text-slate-300 max-w-[120px] truncate' }, state.profile.name || 'Student')
            )
          )
        ),

        // Main View Content
        h('main', { className: 'flex-1 p-4 sm:p-6 max-w-[1380px] w-full mx-auto' },
          renderActiveView()
        )
      ),

      // Toast notification
      toast ? h('div', {
        className: 'fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#0f1734] border border-violet-400/45 shadow-2xl text-xs font-semibold text-white flex items-center gap-2 lm-fade-in'
      },
        h(Icons.CheckCircle, { className: 'w-4 h-4 text-emerald-400 shrink-0' }),
        toast
      ) : null
    );
  }

  var rootEl = document.getElementById('root');
  if (rootEl && window.ReactDOM && window.ReactDOM.createRoot) {
    window.ReactDOM.createRoot(rootEl).render(h(App));
  }
})();
