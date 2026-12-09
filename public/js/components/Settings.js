(function () {
  window.LearnMate = window.LearnMate || {};
  var h = React.createElement;

  function Settings(props) {
    var state = props.state;
    var aiStatus = props.aiStatus;
    var onUpdateProfile = props.onUpdateProfile;
    var onAddSubjectTopic = props.onAddSubjectTopic;
    var onResetDemo = props.onResetDemo;
    var onClearAll = props.onClearAll;
    var onRefreshStatus = props.onRefreshStatus;

    var _name = React.useState(state.profile.name || '');
    var name = _name[0], setName = _name[1];

    var _semester = React.useState(state.profile.semester || '');
    var semester = _semester[0], setSemester = _semester[1];

    var _goal = React.useState(String(state.profile.dailyGoalHours || 2.5));
    var goal = _goal[0], setGoal = _goal[1];

    var _newSubj = React.useState('');
    var newSubj = _newSubj[0], setNewSubj = _newSubj[1];

    var _newTopic = React.useState('');
    var newTopic = _newTopic[0], setNewTopic = _newTopic[1];

    var _savedMsg = React.useState('');
    var savedMsg = _savedMsg[0], setSavedMsg = _savedMsg[1];

    function handleSaveProfile(e) {
      e.preventDefault();
      if (!name.trim()) {
        setSavedMsg('Please enter your name.');
        return;
      }
      onUpdateProfile({
        name: name.trim(),
        semester: semester.trim() || 'College Student',
        dailyGoalHours: Math.max(0.5, Number(goal) || 2)
      });
      setSavedMsg('Profile preferences saved!');
    }

    function handleAddSubject(e) {
      e.preventDefault();
      if (!newSubj.trim() || !newTopic.trim()) {
        setSavedMsg('Please enter both a subject name and an initial topic.');
        return;
      }
      onAddSubjectTopic(newSubj.trim(), newTopic.trim());
      setNewSubj('');
      setNewTopic('');
      setSavedMsg('Added subject & topic to your syllabus!');
    }

    function handleExport() {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'learnmate-ai-progress.json';
      a.click();
      URL.revokeObjectURL(url);
      setSavedMsg('Exported progress backup JSON.');
    }

    return h('div', { className: 'max-w-4xl space-y-5 lm-fade-in' },
      savedMsg ? h('div', { className: 'px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-medium text-emerald-200' }, savedMsg) : null,

      // Student Profile
      h('section', { className: 'lm-card p-5 space-y-4' },
        h('h1', { className: 'text-xl font-bold text-white' }, 'Settings'),
        h('form', { onSubmit: handleSaveProfile, className: 'grid grid-cols-1 md:grid-cols-3 gap-4 items-end' },
          h('div', null,
            h('label', { className: 'block text-xs text-slate-400 mb-1', htmlFor: 'set-name' }, 'Student Name'),
            h('input', {
              id: 'set-name',
              type: 'text',
              value: name,
              onChange: function (e) { setName(e.target.value); },
              className: 'lm-input w-full px-3 py-2 text-sm'
            })
          ),
          h('div', null,
            h('label', { className: 'block text-xs text-slate-400 mb-1', htmlFor: 'set-sem' }, 'Course / Semester'),
            h('input', {
              id: 'set-sem',
              type: 'text',
              value: semester,
              onChange: function (e) { setSemester(e.target.value); },
              className: 'lm-input w-full px-3 py-2 text-sm'
            })
          ),
          h('div', { className: 'flex gap-2 items-end' },
            h('div', { className: 'flex-1' },
              h('label', { className: 'block text-xs text-slate-400 mb-1', htmlFor: 'set-goal' }, 'Daily Goal (hrs)'),
              h('input', {
                id: 'set-goal',
                type: 'number',
                step: '0.5',
                min: '0.5',
                max: '12',
                value: goal,
                onChange: function (e) { setGoal(e.target.value); },
                className: 'lm-input w-full px-3 py-2 text-sm'
              })
            ),
            h('button', {
              type: 'submit',
              className: 'lm-gradient-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer h-[38px]'
            }, 'Save')
          )
        )
      ),

      // Gemini API & Demo Mode Status
      h('section', { className: 'lm-card p-5 space-y-3' },
        h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
          h('div', null,
            h('h2', { className: 'text-sm font-bold text-white' }, 'AI Engine Configuration'),
            h('p', { className: 'text-xs text-slate-400' }, 'API keys are strictly read server-side from environment variables — never exposed in frontend code.')
          ),
          h('button', {
            type: 'button',
            onClick: onRefreshStatus,
            className: 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer'
          }, 'Recheck Backend')
        ),
        h('div', { className: 'p-4 rounded-xl bg-slate-900/75 border border-slate-800 space-y-2' },
          h('div', { className: 'flex items-center gap-2' },
            h('span', { className: 'w-2.5 h-2.5 rounded-full ' + (aiStatus.aiMode === 'ai' ? 'bg-emerald-400' : 'bg-amber-400') }),
            h('span', { className: 'text-xs font-bold text-white' },
              aiStatus.aiMode === 'ai' ? 'Live Gemini API Connected (' + aiStatus.model + ')' : 'Demo Mode Active (Realistic Sample AI)'
            )
          ),
          h('p', { className: 'text-xs text-slate-300' }, aiStatus.message),
          h('pre', { className: 'p-3 rounded-lg bg-slate-950/90 border border-slate-800 text-[11px] text-slate-300 overflow-x-auto' },
            '# To enable live Gemini AI on your local server:\nGEMINI_API_KEY=your_key_here\nGEMINI_MODEL=gemini-2.5-flash'
          )
        )
      ),

      // Add Custom Subject / Topic
      h('section', { className: 'lm-card p-5 space-y-3' },
        h('h2', { className: 'text-sm font-bold text-white' }, 'Syllabus Subjects & Topics'),
        h('form', { onSubmit: handleAddSubject, className: 'grid grid-cols-1 sm:grid-cols-3 gap-3 items-end' },
          h('input', {
            type: 'text',
            value: newSubj,
            onChange: function (e) { setNewSubj(e.target.value); },
            placeholder: 'Subject (e.g., Data Structures)',
            className: 'lm-input px-3 py-2 text-xs'
          }),
          h('input', {
            type: 'text',
            value: newTopic,
            onChange: function (e) { setNewTopic(e.target.value); },
            placeholder: 'Topic (e.g., Binary Trees)',
            className: 'lm-input px-3 py-2 text-xs'
          }),
          h('button', {
            type: 'submit',
            className: 'lm-gradient-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer'
          }, '+ Add Subject / Topic')
        )
      ),

      // Data Management
      h('section', { className: 'lm-card p-5 space-y-3' },
        h('h2', { className: 'text-sm font-bold text-white' }, 'Progress & Data Management'),
        h('div', { className: 'flex flex-wrap gap-3' },
          h('button', {
            type: 'button',
            onClick: handleExport,
            className: 'px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-100 border border-indigo-400/30 cursor-pointer'
          }, 'Export Progress JSON'),
          h('button', {
            type: 'button',
            onClick: function () {
              onResetDemo();
              setSavedMsg('Restored sample hackathon demo data.');
            },
            className: 'px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer'
          }, 'Reset to Demo Data'),
          h('button', {
            type: 'button',
            onClick: function () {
              onClearAll();
              setSavedMsg('Cleared quiz results, tasks, and uploaded materials.');
            },
            className: 'px-4 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/30 cursor-pointer'
          }, 'Clear All Progress')
        )
      )
    );
  }

  window.LearnMate.Settings = Settings;
})();
