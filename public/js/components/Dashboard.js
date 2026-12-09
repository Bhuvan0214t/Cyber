(function () {
  window.LearnMate = window.LearnMate || {};
  var h = React.createElement;

  function Dashboard(props) {
    var state = props.state;
    var analytics = props.analytics;
    var onNavigate = props.onNavigate;
    var onToggleTaskStatus = props.onToggleTaskStatus;
    var onLaunchTutor = props.onLaunchTutor;
    var onLaunchQuiz = props.onLaunchQuiz;

    var Icons = window.LearnMate.Icons;
    var Charts = window.LearnMate.Charts;

    var statCards = [
      {
        label: 'Total Subjects Studied',
        value: String(analytics.totalSubjectsStudied),
        sub: state.subjects.map(function (s) { return s.name.split(' ')[0]; }).slice(0, 3).join(' · ') + (state.subjects.length > 3 ? ' +' + (state.subjects.length - 3) : ''),
        icon: 'BookOpen',
        gradient: 'from-violet-500/20 to-indigo-500/10 border-violet-500/30',
        iconColor: 'text-violet-300'
      },
      {
        label: 'Average Quiz Score',
        value: analytics.totalQuizzes > 0 ? analytics.averageQuizScore + '%' : '—',
        sub: analytics.totalQuizzes + ' quiz' + (analytics.totalQuizzes === 1 ? '' : 'zes') + ' completed',
        icon: 'Award',
        gradient: 'from-emerald-500/15 to-teal-500/5 border-emerald-500/30',
        iconColor: 'text-emerald-300'
      },
      {
        label: 'Study Hours',
        value: analytics.studyHours + ' hrs',
        sub: (state.profile.streakDays || 0) + '-day active streak',
        icon: 'Clock',
        gradient: 'from-sky-500/15 to-blue-500/5 border-sky-500/30',
        iconColor: 'text-sky-300'
      }
    ];

    function statusBadgeClass(status) {
      if (status === 'Completed') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      if (status === 'In Progress') return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      return 'bg-slate-700/40 text-slate-300 border-slate-600/40';
    }

    return h('div', { className: 'space-y-6 lm-fade-in' },
      // Welcome Hero + Quick Actions
      h('section', { className: 'lm-card p-6 relative overflow-hidden' },
        h('div', { className: 'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5' },
          h('div', { className: 'space-y-2' },
            h('div', { className: 'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-violet-500/15 text-violet-200 border border-violet-500/30' },
              h(Icons.Sparkles, { className: 'w-3.5 h-3.5 text-violet-300' }),
              'LearnMate AI · Learn Smarter. Understand Better.'
            ),
            h('h1', { className: 'text-2xl sm:text-3xl font-bold text-white tracking-tight' },
              'Welcome back, ' + (state.profile.name || 'Student') + '!'
            ),
            h('p', { className: 'text-sm text-slate-300 max-w-2xl' },
              state.profile.semester + ' · Daily goal: ' + state.profile.dailyGoalHours + ' hrs. Pick a topic, learn with AI analogies, test yourself with a Smart Quiz, and track mastery.'
            )
          ),
          h('div', { className: 'flex flex-wrap gap-2.5' },
            h('button', {
              type: 'button',
              onClick: function () { onNavigate('tutor'); },
              className: 'lm-gradient-btn px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer'
            }, h(Icons.Bot, { className: 'w-4 h-4' }), 'AI Tutor'),
            h('button', {
              type: 'button',
              onClick: function () { onNavigate('quiz'); },
              className: 'px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-100 border border-indigo-400/30 transition-colors cursor-pointer'
            }, h(Icons.Zap, { className: 'w-4 h-4 text-indigo-300' }), 'Smart Quiz'),
            h('button', {
              type: 'button',
              onClick: function () { onNavigate('planner'); },
              className: 'px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 bg-slate-800/80 hover:bg-slate-700/80 text-slate-100 border border-slate-700 transition-colors cursor-pointer'
            }, h(Icons.Calendar, { className: 'w-4 h-4 text-sky-300' }), 'Study Planner')
          )
        )
      ),

      // Top KPI Cards
      h('section', { className: 'grid grid-cols-1 md:grid-cols-3 gap-4' },
        statCards.map(function (card) {
          var IconComp = Icons[card.icon];
          return h('div', { key: card.label, className: 'lm-card lm-card-hover p-5 bg-gradient-to-br ' + card.gradient },
            h('div', { className: 'flex items-start justify-between gap-3' },
              h('div', null,
                h('p', { className: 'text-xs font-medium uppercase tracking-wider text-slate-400' }, card.label),
                h('p', { className: 'text-3xl font-extrabold text-white mt-2' }, card.value),
                h('p', { className: 'text-xs text-slate-400 mt-1.5' }, card.sub)
              ),
              h('div', { className: 'w-11 h-11 rounded-xl bg-slate-900/70 border border-white/10 flex items-center justify-center ' + card.iconColor },
                h(IconComp, { className: 'w-5 h-5' })
              )
            )
          );
        })
      ),

      // Middle Row: Learning Progress Chart + Today's Study Tasks
      h('section', { className: 'grid grid-cols-1 xl:grid-cols-5 gap-5' },
        // Learning Progress Chart
        h('div', { className: 'lm-card p-5 xl:col-span-3 flex flex-col justify-between' },
          h('div', { className: 'flex items-center justify-between gap-3 mb-3' },
            h('div', null,
              h('h2', { className: 'text-base font-bold text-white' }, 'Learning Progress'),
              h('p', { className: 'text-xs text-slate-400' }, 'Recent quiz scores across your studied topics')
            ),
            h('button', {
              type: 'button',
              onClick: function () { onNavigate('progress'); },
              className: 'text-xs font-semibold text-violet-300 hover:text-violet-200 cursor-pointer'
            }, 'Full Analytics →')
          ),
          h(Charts.QuizTrendChart, { quizzes: state.quizResults }),
          // Subject mini-bars
          h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-800/80' },
            analytics.subjectMastery.slice(0, 4).map(function (subj) {
              var pct = subj.avgScore !== null ? subj.avgScore : 0;
              return h('div', { key: subj.name, className: 'space-y-1.5' },
                h('div', { className: 'flex items-center justify-between text-xs' },
                  h('span', { className: 'text-slate-300 font-medium truncate pr-2' }, subj.name),
                  h('span', { className: 'text-slate-400 shrink-0' }, subj.avgScore !== null ? pct + '%' : 'No quiz')
                ),
                h('div', { className: 'h-2 rounded-full bg-slate-900/90 overflow-hidden' },
                  h('div', {
                    className: 'h-full rounded-full transition-all duration-500',
                    style: { width: pct + '%', backgroundColor: subj.color || '#8b5cf6' }
                  })
                )
              );
            })
          )
        ),

        // Today's Study Tasks
        h('div', { className: 'lm-card p-5 xl:col-span-2 flex flex-col' },
          h('div', { className: 'flex items-center justify-between gap-2 mb-4' },
            h('div', null,
              h('h2', { className: 'text-base font-bold text-white' }, "Today's Study Tasks"),
              h('p', { className: 'text-xs text-slate-400' }, 'Click status to update progress')
            ),
            h('button', {
              type: 'button',
              onClick: function () { onNavigate('planner'); },
              className: 'text-xs font-semibold text-violet-300 hover:text-violet-200 cursor-pointer'
            }, 'Manage →')
          ),
          analytics.todaysTasks.length === 0
            ? h('div', { className: 'flex-1 flex flex-col items-center justify-center text-center py-8 text-sm text-slate-400' },
                'No study tasks scheduled yet.',
                h('button', {
                  type: 'button',
                  onClick: function () { onNavigate('planner'); },
                  className: 'mt-3 px-3 py-1.5 rounded-lg bg-violet-500/20 text-violet-200 text-xs font-medium cursor-pointer'
                }, '+ Add Study Task')
              )
            : h('div', { className: 'space-y-2.5 flex-1' },
                analytics.todaysTasks.map(function (task) {
                  return h('div', {
                    key: task.id,
                    className: 'p-3 rounded-xl bg-slate-900/65 border border-slate-800/90 hover:border-violet-500/35 transition-colors flex items-start justify-between gap-3'
                  },
                    h('div', { className: 'min-w-0' },
                      h('p', {
                        className: 'text-sm font-medium ' + (task.status === 'Completed' ? 'line-through text-slate-500' : 'text-slate-100')
                      }, task.title),
                      h('p', { className: 'text-xs text-slate-400 mt-0.5 truncate' },
                        task.subject + ' · ' + task.topic + ' · ' + (task.estimatedMinutes || 30) + 'm'
                      )
                    ),
                    h('button', {
                      type: 'button',
                      onClick: function () { onToggleTaskStatus(task.id); },
                      className: 'shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ' + statusBadgeClass(task.status)
                    }, task.status)
                  );
                })
              )
        )
      ),

      // Recommended Topics (Personalized Journey Launcher)
      h('section', { className: 'lm-card p-5' },
        h('div', { className: 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4' },
          h('div', null,
            h('h2', { className: 'text-base font-bold text-white' }, 'Recommended Topics For You'),
            h('p', { className: 'text-xs text-slate-400' }, 'Generated from your actual quiz scores and planner activity')
          ),
          h('span', { className: 'text-xs text-violet-300/90 font-medium' }, 'Select a topic → Learn → Quiz → Track')
        ),
        analytics.recommendations.length === 0
          ? h('p', { className: 'text-sm text-slate-400 py-4' }, 'Great job! Take a Smart Quiz or add a new topic in Study Planner to receive personalized recommendations.')
          : h('div', { className: 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4' },
              analytics.recommendations.slice(0, 3).map(function (rec) {
                return h('div', {
                  key: rec.id,
                  className: 'p-4 rounded-xl bg-slate-900/70 border border-violet-500/20 hover:border-violet-400/45 transition-all flex flex-col justify-between gap-3'
                },
                  h('div', null,
                    h('div', { className: 'flex items-center justify-between gap-2 mb-2' },
                      h('span', { className: 'text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-200 border border-violet-500/25 truncate' }, rec.subject),
                      h('span', {
                        className: 'text-[11px] font-semibold px-2 py-0.5 rounded-full ' +
                          (rec.priority === 'High' ? 'bg-rose-500/15 text-rose-300' : 'bg-sky-500/15 text-sky-300')
                      }, rec.priority)
                    ),
                    h('h3', { className: 'text-sm font-bold text-white' }, rec.title),
                    h('p', { className: 'text-xs text-slate-400 mt-1 leading-relaxed' }, rec.reason)
                  ),
                  h('div', { className: 'flex items-center gap-2 pt-1' },
                    h('button', {
                      type: 'button',
                      onClick: function () { onLaunchTutor(rec.subject, rec.topic); },
                      className: 'flex-1 px-3 py-2 rounded-lg text-xs font-semibold bg-violet-600/25 hover:bg-violet-600/40 text-violet-100 border border-violet-500/35 transition-colors cursor-pointer'
                    }, 'Learn in AI Tutor'),
                    h('button', {
                      type: 'button',
                      onClick: function () { onLaunchQuiz(rec.subject, rec.topic); },
                      className: 'flex-1 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer'
                    }, 'Quiz Now')
                  )
                );
              })
            )
      )
    );
  }

  window.LearnMate.Dashboard = Dashboard;
})();
