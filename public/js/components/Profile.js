(function () {
  window.LearnMate = window.LearnMate || {};
  var h = React.createElement;

  var COURSE_OPTIONS = [
    'B.Tech Computer Science & Engineering',
    'B.Tech Electronics & Communication Engineering',
    'B.Tech Electrical Engineering',
    'B.Sc Physics',
    'B.Sc Mathematics',
    'BCA / MCA'
  ];

  function Profile(props) {
    var state = props.state;
    var analytics = props.analytics;
    var onUpdateProfile = props.onUpdateProfile;
    var Icons = window.LearnMate.Icons;

    var prof = state.profile || {};

    var _name = React.useState(prof.name || '');
    var name = _name[0], setName = _name[1];

    var _course = React.useState(prof.course || COURSE_OPTIONS[0]);
    var course = _course[0], setCourse = _course[1];

    var _focusSubjects = React.useState(prof.focusSubjects || []);
    var focusSubjects = _focusSubjects[0], setFocusSubjects = _focusSubjects[1];

    var _level = React.useState(prof.learningLevel || 'Intermediate');
    var learningLevel = _level[0], setLearningLevel = _level[1];

    var _examDate = React.useState(prof.examDate || '');
    var examDate = _examDate[0], setExamDate = _examDate[1];

    var _goals = React.useState(prof.learningGoals || '');
    var learningGoals = _goals[0], setLearningGoals = _goals[1];

    var _dailyHours = React.useState(String(prof.dailyGoalHours || 2.5));
    var dailyGoalHours = _dailyHours[0], setDailyGoalHours = _dailyHours[1];

    var _error = React.useState('');
    var error = _error[0], setError = _error[1];

    var _saved = React.useState('');
    var saved = _saved[0], setSaved = _saved[1];

    function toggleSubject(subjName) {
      setFocusSubjects(function (prev) {
        if (prev.indexOf(subjName) !== -1) {
          return prev.filter(function (s) { return s !== subjName; });
        }
        return prev.concat([subjName]);
      });
    }

    function handleSubmit(e) {
      e.preventDefault();
      if (!name.trim()) {
        setError('Please enter your student name.');
        setSaved('');
        return;
      }
      if (focusSubjects.length === 0) {
        setError('Please select at least one subject to focus on.');
        setSaved('');
        return;
      }
      var hrs = Number(dailyGoalHours);
      if (isNaN(hrs) || hrs < 0.5 || hrs > 14) {
        setError('Daily study time must be between 0.5 and 14 hours.');
        setSaved('');
        return;
      }
      setError('');
      onUpdateProfile({
        name: name.trim(),
        course: course,
        semester: course,
        focusSubjects: focusSubjects,
        learningLevel: learningLevel,
        examDate: examDate,
        learningGoals: learningGoals.trim(),
        dailyGoalHours: hrs
      });
      setSaved('Student profile and learning goals saved to local storage!');
    }

    return h('div', { className: 'max-w-4xl space-y-5 lm-fade-in' },
      // Profile Summary Header
      h('section', { className: 'lm-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4' },
        h('div', { className: 'flex items-center gap-4' },
          h('div', {
            className: 'w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-extrabold text-white shrink-0 shadow-lg',
            style: { background: 'linear-gradient(135deg, #7c3aed, #38bdf8)' }
          }, (name || 'S').slice(0, 1).toUpperCase()),
          h('div', null,
            h('h1', { className: 'text-xl font-bold text-white' }, 'Student Profile & Learning Goals'),
            h('p', { className: 'text-xs text-slate-400 mt-0.5' },
              'Personalize your course, exam countdown, learning level, and daily study goals.'
            )
          )
        ),
        analytics.daysUntilExam !== null && analytics.daysUntilExam >= 0 ? h('div', {
          className: 'px-3.5 py-2 rounded-xl border text-xs font-semibold shrink-0 ' +
            (analytics.examApproaching
              ? 'bg-rose-500/15 text-rose-200 border-rose-500/35'
              : 'bg-violet-500/15 text-violet-200 border-violet-500/35')
        }, 'Exam in ' + analytics.daysUntilExam + ' day' + (analytics.daysUntilExam === 1 ? '' : 's')) : null
      ),

      // Edit Profile Form
      h('section', { className: 'lm-card p-6' },
        h('form', { onSubmit: handleSubmit, className: 'space-y-5' },
          h('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-4' },
            h('div', null,
              h('label', { className: 'block text-xs font-medium text-slate-400 mb-1.5', htmlFor: 'prof-name' }, 'Student Name'),
              h('input', {
                id: 'prof-name',
                type: 'text',
                value: name,
                onChange: function (e) { setName(e.target.value); },
                placeholder: 'Enter your name...',
                className: 'lm-input w-full px-3.5 py-2.5 text-sm'
              })
            ),
            h('div', null,
              h('label', { className: 'block text-xs font-medium text-slate-400 mb-1.5', htmlFor: 'prof-course' }, 'Course Selection'),
              h('select', {
                id: 'prof-course',
                value: COURSE_OPTIONS.indexOf(course) !== -1 ? course : COURSE_OPTIONS[0],
                onChange: function (e) { setCourse(e.target.value); },
                className: 'lm-input w-full px-3.5 py-2.5 text-sm'
              }, COURSE_OPTIONS.map(function (c) {
                return h('option', { key: c, value: c }, c);
              }))
            )
          ),

          // Subject Selection
          h('div', null,
            h('label', { className: 'block text-xs font-medium text-slate-400 mb-2' }, 'Active Subjects'),
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-2.5' },
              state.subjects.map(function (s) {
                var checked = focusSubjects.indexOf(s.name) !== -1;
                return h('button', {
                  key: s.id,
                  type: 'button',
                  onClick: function () { toggleSubject(s.name); },
                  className: 'p-3 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer transition-all ' +
                    (checked
                      ? 'bg-violet-600/25 border-violet-400/50 text-white'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700')
                },
                  h('span', { className: 'truncate' }, s.name),
                  h('span', {
                    className: 'w-4 h-4 rounded flex items-center justify-center text-[10px] shrink-0 ' +
                      (checked ? 'bg-violet-500 text-white' : 'bg-slate-800 text-slate-500')
                  }, checked ? '✓' : '')
                );
              })
            )
          ),

          // Learning Level, Exam Date, Daily Study Time
          h('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-4' },
            h('div', null,
              h('label', { className: 'block text-xs font-medium text-slate-400 mb-1.5' }, 'Current Learning Level'),
              h('div', { className: 'grid grid-cols-3 gap-1.5' },
                ['Beginner', 'Intermediate', 'Advanced'].map(function (lvl) {
                  var active = learningLevel === lvl;
                  return h('button', {
                    key: lvl,
                    type: 'button',
                    onClick: function () { setLearningLevel(lvl); },
                    className: 'py-2 px-2 rounded-xl text-xs font-semibold border cursor-pointer ' +
                      (active ? 'lm-gradient-btn' : 'bg-slate-900/70 text-slate-300 border-slate-700')
                  }, lvl);
                })
              )
            ),
            h('div', null,
              h('label', { className: 'block text-xs font-medium text-slate-400 mb-1.5', htmlFor: 'prof-exam-date' }, 'Upcoming Exam Date'),
              h('input', {
                id: 'prof-exam-date',
                type: 'date',
                value: examDate,
                onChange: function (e) { setExamDate(e.target.value); },
                className: 'lm-input w-full px-3.5 py-2 text-sm'
              })
            ),
            h('div', null,
              h('label', { className: 'block text-xs font-medium text-slate-400 mb-1.5', htmlFor: 'prof-daily-hours' }, 'Available Daily Study Time (hrs)'),
              h('input', {
                id: 'prof-daily-hours',
                type: 'number',
                step: '0.5',
                min: '0.5',
                max: '14',
                value: dailyGoalHours,
                onChange: function (e) { setDailyGoalHours(e.target.value); },
                className: 'lm-input w-full px-3.5 py-2 text-sm'
              })
            )
          ),

          // Personal Learning Goals
          h('div', null,
            h('label', { className: 'block text-xs font-medium text-slate-400 mb-1.5', htmlFor: 'prof-goals' }, 'Personal Learning Goals'),
            h('textarea', {
              id: 'prof-goals',
              rows: 3,
              value: learningGoals,
              onChange: function (e) { setLearningGoals(e.target.value); },
              placeholder: 'e.g., Master C pointers and score 85%+ in Linear Algebra mid-terms...',
              className: 'lm-input w-full px-3.5 py-2.5 text-sm'
            })
          ),

          error ? h('div', { className: 'px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200 flex items-center gap-2' },
            h(Icons.AlertCircle, { className: 'w-4 h-4 shrink-0' }), error
          ) : null,

          saved ? h('div', { className: 'px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-200 flex items-center gap-2' },
            h(Icons.CheckCircle, { className: 'w-4 h-4 shrink-0' }), saved
          ) : null,

          h('div', { className: 'flex items-center justify-between pt-1' },
            h('span', { className: 'text-[11px] text-slate-400 flex items-center gap-1.5' },
              h(Icons.Shield, { className: 'w-3.5 h-3.5 text-violet-300' }),
              'Profile stays strictly in your browser local storage.'
            ),
            h('button', {
              type: 'submit',
              className: 'lm-gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer'
            }, 'Save Student Profile')
          )
        )
      )
    );
  }

  window.LearnMate.Profile = Profile;
})();
