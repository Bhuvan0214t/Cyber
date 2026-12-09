(function () {
  window.LearnMate = window.LearnMate || {};
  var h = React.createElement;

  var STATUS_OPTIONS = ['Not Started', 'In Progress', 'Completed'];

  function StudyPlanner(props) {
    var state = props.state;
    var analytics = props.analytics;
    var onAddTask = props.onAddTask;
    var onUpdateTaskStatus = props.onUpdateTaskStatus;
    var onDeleteTask = props.onDeleteTask;
    var onLaunchTutor = props.onLaunchTutor;

    var Icons = window.LearnMate.Icons;

    var defaultSubj = (state.subjects[0] && state.subjects[0].name) || 'C Programming';
    var _subj = React.useState(defaultSubj);
    var subject = _subj[0], setSubject = _subj[1];

    var _topic = React.useState((state.subjects[0] && state.subjects[0].topics[0]) || 'Loops in C');
    var topic = _topic[0], setTopic = _topic[1];

    var _title = React.useState('');
    var title = _title[0], setTitle = _title[1];

    var _dueDate = React.useState(new Date().toISOString().slice(0, 10));
    var dueDate = _dueDate[0], setDueDate = _dueDate[1];

    var _priority = React.useState('Medium');
    var priority = _priority[0], setPriority = _priority[1];

    var _mins = React.useState(35);
    var estimatedMinutes = _mins[0], setEstimatedMinutes = _mins[1];

    var _viewMode = React.useState('list'); // 'list' | 'calendar'
    var viewMode = _viewMode[0], setViewMode = _viewMode[1];

    var _filterStatus = React.useState('All');
    var filterStatus = _filterStatus[0], setFilterStatus = _filterStatus[1];

    var _error = React.useState('');
    var error = _error[0], setError = _error[1];

    var now = new Date();
    var _calYear = React.useState(now.getFullYear());
    var calYear = _calYear[0], setCalYear = _calYear[1];
    var _calMonth = React.useState(now.getMonth());
    var calMonth = _calMonth[0], setCalMonth = _calMonth[1];

    function handleCreateTask(e) {
      e.preventDefault();
      if (!subject.trim() || !topic.trim() || !title.trim()) {
        setError('Please enter subject, topic, and task description.');
        return;
      }
      if (!dueDate) {
        setError('Please select a deadline date.');
        return;
      }
      setError('');
      onAddTask({
        id: 't-' + Date.now(),
        subject: subject.trim(),
        topic: topic.trim(),
        title: title.trim(),
        dueDate: dueDate,
        status: 'Not Started',
        priority: priority,
        estimatedMinutes: Math.max(10, Number(estimatedMinutes) || 30)
      });
      setTitle('');
    }

    function scheduleWeakRevision(weak) {
      onAddTask({
        id: 't-rev-' + Date.now(),
        subject: weak.subject,
        topic: weak.topic,
        title: 'Revise ' + weak.topic + ' (last score: ' + weak.latestScore + '%)',
        dueDate: new Date().toISOString().slice(0, 10),
        status: 'Not Started',
        priority: 'High',
        estimatedMinutes: 40
      });
    }

    var filteredTasks = state.tasks.filter(function (t) {
      return filterStatus === 'All' || t.status === filterStatus;
    }).slice().sort(function (a, b) {
      return String(a.dueDate).localeCompare(String(b.dueDate));
    });

    function statusStyle(st) {
      if (st === 'Completed') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
      if (st === 'In Progress') return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
      return 'bg-slate-800 text-slate-300 border-slate-700';
    }

    function renderCalendar() {
      var firstDay = new Date(calYear, calMonth, 1).getDay();
      var daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
      var monthName = new Date(calYear, calMonth, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
      var cells = [];
      for (var blank = 0; blank < firstDay; blank++) cells.push(null);
      for (var d = 1; d <= daysInMonth; d++) cells.push(d);

      var tasksByDate = {};
      state.tasks.forEach(function (t) {
        if (!tasksByDate[t.dueDate]) tasksByDate[t.dueDate] = [];
        tasksByDate[t.dueDate].push(t);
      });

      return h('div', { className: 'space-y-3' },
        h('div', { className: 'flex items-center justify-between' },
          h('h3', { className: 'text-sm font-bold text-white' }, monthName),
          h('div', { className: 'flex gap-1.5' },
            h('button', {
              type: 'button',
              onClick: function () {
                if (calMonth === 0) { setCalMonth(11); setCalYear(calYear - 1); }
                else setCalMonth(calMonth - 1);
              },
              className: 'px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-300 cursor-pointer'
            }, '←'),
            h('button', {
              type: 'button',
              onClick: function () {
                if (calMonth === 11) { setCalMonth(0); setCalYear(calYear + 1); }
                else setCalMonth(calMonth + 1);
              },
              className: 'px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-300 cursor-pointer'
            }, '→')
          )
        ),
        h('div', { className: 'grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-400' },
          ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (wd) {
            return h('div', { key: wd, className: 'py-1' }, wd);
          })
        ),
        h('div', { className: 'grid grid-cols-7 gap-1.5' },
          cells.map(function (dayNum, idx) {
            if (!dayNum) {
              return h('div', { key: 'b-' + idx, className: 'min-h-[78px] rounded-xl bg-slate-950/30 border border-slate-900/60' });
            }
            var mm = String(calMonth + 1).padStart(2, '0');
            var dd = String(dayNum).padStart(2, '0');
            var dateStr = calYear + '-' + mm + '-' + dd;
            var dayTasks = tasksByDate[dateStr] || [];
            var isToday = dateStr === new Date().toISOString().slice(0, 10);

            return h('div', {
              key: dateStr,
              className: 'min-h-[78px] p-1.5 rounded-xl border text-left ' +
                (isToday ? 'bg-violet-500/12 border-violet-400/50' : 'bg-slate-900/55 border-slate-800/80')
            },
              h('div', { className: 'text-[11px] font-bold mb-1 ' + (isToday ? 'text-violet-300' : 'text-slate-400') }, dayNum),
              h('div', { className: 'space-y-1' },
                dayTasks.slice(0, 2).map(function (dt) {
                  return h('div', {
                    key: dt.id,
                    title: dt.title + ' (' + dt.status + ')',
                    className: 'px-1.5 py-0.5 rounded text-[10px] truncate ' +
                      (dt.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-200' : 'bg-violet-500/25 text-violet-100')
                  }, dt.topic);
                }),
                dayTasks.length > 2 ? h('div', { className: 'text-[10px] text-slate-400' }, '+' + (dayTasks.length - 2) + ' more') : null
              )
            );
          })
        )
      );
    }

    return h('div', { className: 'space-y-5 lm-fade-in' },
      // Add Study Task Form
      h('section', { className: 'lm-card p-5' },
        h('div', { className: 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4' },
          h('div', null,
            h('h1', { className: 'text-xl font-bold text-white' }, 'Study Planner'),
            h('p', { className: 'text-xs text-slate-400' }, 'Schedule deadlines, manage daily study tasks, and add revision for weak topics')
          ),
          h('div', { className: 'flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800' },
            ['list', 'calendar'].map(function (vm) {
              var active = viewMode === vm;
              return h('button', {
                key: vm,
                type: 'button',
                onClick: function () { setViewMode(vm); },
                className: 'px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ' +
                  (active ? 'lm-gradient-btn' : 'text-slate-400 hover:text-white')
              }, vm + ' View');
            })
          )
        ),

        h('form', { onSubmit: handleCreateTask, className: 'grid grid-cols-1 md:grid-cols-12 gap-3 items-end' },
          h('div', { className: 'md:col-span-3' },
            h('label', { className: 'block text-xs text-slate-400 mb-1', htmlFor: 'planner-subj' }, 'Subject'),
            h('select', {
              id: 'planner-subj',
              value: subject,
              onChange: function (e) {
                setSubject(e.target.value);
                var found = state.subjects.find(function (s) { return s.name === e.target.value; });
                if (found && found.topics[0]) setTopic(found.topics[0]);
              },
              className: 'lm-input w-full px-3 py-2 text-xs'
            }, state.subjects.map(function (s) { return h('option', { key: s.id, value: s.name }, s.name); }))
          ),
          h('div', { className: 'md:col-span-2' },
            h('label', { className: 'block text-xs text-slate-400 mb-1', htmlFor: 'planner-topic' }, 'Topic'),
            h('input', {
              id: 'planner-topic',
              type: 'text',
              value: topic,
              onChange: function (e) { setTopic(e.target.value); },
              placeholder: 'Topic...',
              className: 'lm-input w-full px-3 py-2 text-xs'
            })
          ),
          h('div', { className: 'md:col-span-3' },
            h('label', { className: 'block text-xs text-slate-400 mb-1', htmlFor: 'planner-title' }, 'Study Task'),
            h('input', {
              id: 'planner-title',
              type: 'text',
              value: title,
              onChange: function (e) { setTitle(e.target.value); },
              placeholder: 'e.g., Solve 5 mesh analysis problems',
              className: 'lm-input w-full px-3 py-2 text-xs'
            })
          ),
          h('div', { className: 'md:col-span-2' },
            h('label', { className: 'block text-xs text-slate-400 mb-1', htmlFor: 'planner-date' }, 'Deadline'),
            h('input', {
              id: 'planner-date',
              type: 'date',
              value: dueDate,
              onChange: function (e) { setDueDate(e.target.value); },
              className: 'lm-input w-full px-3 py-2 text-xs'
            })
          ),
          h('div', { className: 'md:col-span-2 flex gap-2' },
            h('select', {
              'aria-label': 'Priority',
              value: priority,
              onChange: function (e) { setPriority(e.target.value); },
              className: 'lm-input px-2 py-2 text-xs flex-1'
            }, ['High', 'Medium', 'Low'].map(function (p) { return h('option', { key: p, value: p }, p); })),
            h('button', {
              type: 'submit',
              className: 'lm-gradient-btn px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0'
            }, h(Icons.Plus, { className: 'w-3.5 h-3.5' }), 'Add')
          )
        ),
        error ? h('p', { className: 'mt-2 text-xs text-rose-300' }, error) : null
      ),

      // Main Content: Tasks (List/Calendar) + Weak Topic Revision Recommendations
      h('section', { className: 'grid grid-cols-1 xl:grid-cols-12 gap-5' },
        h('div', { className: 'lm-card p-5 xl:col-span-8 space-y-4' },
          viewMode === 'list' ? h(React.Fragment, null,
            h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
              h('h2', { className: 'text-sm font-bold text-white' }, 'Study Tasks (' + filteredTasks.length + ')'),
              h('div', { className: 'flex flex-wrap gap-1.5' },
                ['All'].concat(STATUS_OPTIONS).map(function (st) {
                  var active = filterStatus === st;
                  return h('button', {
                    key: st,
                    type: 'button',
                    onClick: function () { setFilterStatus(st); },
                    className: 'px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ' +
                      (active ? 'bg-violet-500/25 text-violet-100 border-violet-400/50' : 'bg-slate-900/60 text-slate-400 border-slate-800')
                  }, st);
                })
              )
            ),
            filteredTasks.length === 0
              ? h('p', { className: 'text-sm text-slate-400 py-8 text-center' }, 'No tasks match this filter. Create a study task above!')
              : h('div', { className: 'space-y-2.5' },
                  filteredTasks.map(function (task) {
                    return h('div', {
                      key: task.id,
                      className: 'p-3.5 rounded-xl bg-slate-900/65 border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3'
                    },
                      h('div', { className: 'min-w-0' },
                        h('div', { className: 'flex items-center gap-2 flex-wrap' },
                          h('span', { className: 'text-sm font-semibold ' + (task.status === 'Completed' ? 'line-through text-slate-500' : 'text-white') }, task.title),
                          h('span', {
                            className: 'px-2 py-0.5 rounded text-[10px] font-bold ' +
                              (task.priority === 'High' ? 'bg-rose-500/15 text-rose-300' : task.priority === 'Medium' ? 'bg-sky-500/15 text-sky-300' : 'bg-slate-700/50 text-slate-300')
                          }, task.priority)
                        ),
                        h('p', { className: 'text-xs text-slate-400 mt-1' },
                          task.subject + ' · ' + task.topic + ' · Due ' + task.dueDate + ' · ' + (task.estimatedMinutes || 30) + 'm'
                        )
                      ),
                      h('div', { className: 'flex items-center gap-2 shrink-0' },
                        h('select', {
                          'aria-label': 'Status for ' + task.title,
                          value: task.status,
                          onChange: function (e) { onUpdateTaskStatus(task.id, e.target.value); },
                          className: 'px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ' + statusStyle(task.status)
                        }, STATUS_OPTIONS.map(function (opt) {
                          return h('option', { key: opt, value: opt }, opt);
                        })),
                        h('button', {
                          type: 'button',
                          onClick: function () { onDeleteTask(task.id); },
                          'aria-label': 'Delete task',
                          className: 'p-1.5 rounded-lg text-slate-500 hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer'
                        }, h(Icons.Trash, { className: 'w-4 h-4' }))
                      )
                    );
                  })
                )
          ) : renderCalendar()
        ),

        // Weak Topic Revision Recommendations
        h('div', { className: 'lm-card p-5 xl:col-span-4 space-y-4' },
          h('div', null,
            h('h2', { className: 'text-sm font-bold text-white' }, 'Recommended Revisions'),
            h('p', { className: 'text-xs text-slate-400 mt-0.5' }, 'Topics scoring under 75% in your quizzes')
          ),
          analytics.topicsRequiringRevision.length === 0
            ? h('p', { className: 'text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-3.5' },
                'No weak topics flagged right now! Keep taking quizzes to monitor mastery.'
              )
            : h('div', { className: 'space-y-3' },
                analytics.topicsRequiringRevision.map(function (weak) {
                  return h('div', { key: weak.subject + weak.topic, className: 'p-3.5 rounded-xl bg-slate-900/75 border border-rose-500/25 space-y-2' },
                    h('div', { className: 'flex items-center justify-between gap-2' },
                      h('span', { className: 'text-xs font-bold text-white' }, weak.topic),
                      h('span', { className: 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-300' }, weak.latestScore + '% score')
                    ),
                    h('p', { className: 'text-[11px] text-slate-400' }, weak.subject),
                    h('div', { className: 'flex gap-2 pt-1' },
                      h('button', {
                        type: 'button',
                        onClick: function () { scheduleWeakRevision(weak); },
                        className: 'flex-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-violet-600/25 hover:bg-violet-600/40 text-violet-100 border border-violet-500/35 cursor-pointer'
                      }, '+ Add Revision Task'),
                      h('button', {
                        type: 'button',
                        onClick: function () { onLaunchTutor(weak.subject, weak.topic); },
                        className: 'px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer'
                      }, 'AI Tutor')
                    )
                  );
                })
              )
        )
      )
    );
  }

  window.LearnMate.StudyPlanner = StudyPlanner;
})();
