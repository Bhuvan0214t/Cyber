(function () {
  window.LearnMate = window.LearnMate || {};
  var h = React.createElement;

  function ProgressTracker(props) {
    var state = props.state;
    var analytics = props.analytics;
    var onLaunchTutor = props.onLaunchTutor;
    var onLaunchQuiz = props.onLaunchQuiz;
    var onNavigate = props.onNavigate;

    var Icons = window.LearnMate.Icons;
    var Charts = window.LearnMate.Charts;

    return h('div', { className: 'space-y-5 lm-fade-in' },
      // Summary KPI Strip
      h('section', { className: 'lm-card p-5' },
        h('div', { className: 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4' },
          h('div', null,
            h('h1', { className: 'text-xl font-bold text-white' }, 'My Progress'),
            h('p', { className: 'text-xs text-slate-400' }, 'Live analytics driven by your completed quizzes, study tasks, and weekly activity')
          ),
          h('button', {
            type: 'button',
            onClick: function () { onNavigate('quiz'); },
            className: 'lm-gradient-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer'
          }, '+ Take New Quiz')
        ),
        h('div', { className: 'grid grid-cols-2 lg:grid-cols-4 gap-3' },
          [
            { label: 'Average Quiz Score', value: analytics.totalQuizzes ? analytics.averageQuizScore + '%' : '—', sub: analytics.totalQuizzes + ' total attempts' },
            { label: 'Completed Topics', value: String(analytics.completedTopics.length), sub: 'Mastered or task completed' },
            { label: 'Strong Subjects', value: String(analytics.strongSubjects.length), sub: 'Avg quiz score ≥ 75%' },
            { label: 'Topics Need Revision', value: String(analytics.topicsRequiringRevision.length), sub: 'Quiz score < 75%' }
          ].map(function (kpi) {
            return h('div', { key: kpi.label, className: 'p-4 rounded-xl bg-slate-900/70 border border-slate-800' },
              h('p', { className: 'text-[11px] font-medium text-slate-400' }, kpi.label),
              h('p', { className: 'text-2xl font-extrabold text-white mt-1' }, kpi.value),
              h('p', { className: 'text-[11px] text-slate-500 mt-0.5' }, kpi.sub)
            );
          })
        )
      ),

      // Charts Row: Quiz Performance + Weekly Activity
      h('section', { className: 'grid grid-cols-1 xl:grid-cols-2 gap-5' },
        h('div', { className: 'lm-card p-5' },
          h('h2', { className: 'text-sm font-bold text-white mb-1' }, 'Quiz Performance Chart'),
          h('p', { className: 'text-xs text-slate-400 mb-3' }, 'Chronological score history across recent Smart Quizzes'),
          h(Charts.QuizTrendChart, { quizzes: state.quizResults })
        ),
        h('div', { className: 'lm-card p-5' },
          h('h2', { className: 'text-sm font-bold text-white mb-1' }, 'Weekly Learning Activity'),
          h('p', { className: 'text-xs text-slate-400 mb-3' }, 'Daily study minutes logged across this week'),
          h(Charts.WeeklyActivityChart, { weeklyActivity: state.weeklyActivity })
        )
      ),

      // Strong Subjects, Completed Topics, Topics Requiring Revision
      h('section', { className: 'grid grid-cols-1 lg:grid-cols-3 gap-5' },
        // Strong Subjects
        h('div', { className: 'lm-card p-5 space-y-3' },
          h('h2', { className: 'text-sm font-bold text-emerald-300' }, 'Strong Subjects (≥ 75%)'),
          analytics.strongSubjects.length === 0
            ? h('p', { className: 'text-xs text-slate-400' }, 'Score 75% or higher on a subject quiz to unlock strong subject status.')
            : h('div', { className: 'space-y-2.5' },
                analytics.strongSubjects.map(function (s) {
                  return h('div', { key: s.name, className: 'p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-2' },
                    h('div', { className: 'min-w-0' },
                      h('p', { className: 'text-xs font-bold text-white truncate' }, s.name),
                      h('p', { className: 'text-[11px] text-slate-400' }, s.attempts + ' quiz attempt' + (s.attempts > 1 ? 's' : ''))
                    ),
                    h('span', { className: 'text-sm font-extrabold text-emerald-300' }, s.avgScore + '%')
                  );
                })
              )
        ),

        // Completed Study Topics
        h('div', { className: 'lm-card p-5 space-y-3' },
          h('h2', { className: 'text-sm font-bold text-violet-300' }, 'Completed Study Topics'),
          analytics.completedTopics.length === 0
            ? h('p', { className: 'text-xs text-slate-400' }, 'Complete a study task or score ≥ 75% in a quiz to mark topics completed.')
            : h('div', { className: 'space-y-2 max-h-60 overflow-y-auto pr-1' },
                analytics.completedTopics.map(function (ct) {
                  return h('div', { key: ct.subject + ct.topic, className: 'p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-2' },
                    h('div', { className: 'min-w-0' },
                      h('p', { className: 'text-xs font-semibold text-white truncate' }, ct.topic),
                      h('p', { className: 'text-[11px] text-slate-400 truncate' }, ct.subject + ' · ' + ct.source)
                    ),
                    h(Icons.CheckCircle, { className: 'w-4 h-4 text-emerald-400 shrink-0' })
                  );
                })
              )
        ),

        // Topics Requiring Revision
        h('div', { className: 'lm-card p-5 space-y-3' },
          h('h2', { className: 'text-sm font-bold text-rose-300' }, 'Topics Requiring Revision'),
          analytics.topicsRequiringRevision.length === 0
            ? h('p', { className: 'text-xs text-slate-400' }, 'All attempted topics are currently at 75% or above!')
            : h('div', { className: 'space-y-2.5' },
                analytics.topicsRequiringRevision.map(function (weak) {
                  return h('div', { key: weak.subject + weak.topic, className: 'p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 space-y-2' },
                    h('div', { className: 'flex items-center justify-between gap-2' },
                      h('span', { className: 'text-xs font-bold text-white' }, weak.topic),
                      h('span', { className: 'text-xs font-bold text-rose-300' }, weak.latestScore + '%')
                    ),
                    h('p', { className: 'text-[11px] text-slate-400' }, weak.subject),
                    h('div', { className: 'flex gap-2' },
                      h('button', {
                        type: 'button',
                        onClick: function () { onLaunchTutor(weak.subject, weak.topic); },
                        className: 'flex-1 py-1.5 rounded-lg text-[11px] font-semibold bg-violet-600/25 hover:bg-violet-600/40 text-violet-100 border border-violet-500/35 cursor-pointer'
                      }, 'Review in Tutor'),
                      h('button', {
                        type: 'button',
                        onClick: function () { onLaunchQuiz(weak.subject, weak.topic); },
                        className: 'flex-1 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer'
                      }, 'Retake Quiz')
                    )
                  );
                })
              )
        )
      ),

      // Personalized Next-Step Recommendations
      h('section', { className: 'lm-card p-5 space-y-3' },
        h('div', null,
          h('h2', { className: 'text-sm font-bold text-white' }, 'Personalized Next-Step Recommendations'),
          h('p', { className: 'text-xs text-slate-400' }, 'Computed directly from your latest recorded quiz results and planner tasks')
        ),
        analytics.recommendations.length === 0
          ? h('p', { className: 'text-xs text-slate-400' }, 'Complete a quiz or add tasks to generate tailored recommendations.')
          : h('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-3' },
              analytics.recommendations.map(function (rec) {
                return h('div', { key: rec.id, className: 'p-4 rounded-xl bg-slate-900/75 border border-violet-500/20 flex flex-col justify-between gap-3' },
                  h('div', null,
                    h('div', { className: 'flex items-center justify-between gap-2 mb-1' },
                      h('span', { className: 'text-xs font-bold text-violet-300' }, rec.title),
                      h('span', { className: 'text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300' }, rec.priority + ' Priority')
                    ),
                    h('p', { className: 'text-xs text-slate-300 leading-relaxed' }, rec.reason)
                  ),
                  h('button', {
                    type: 'button',
                    onClick: function () {
                      if (rec.targetView === 'tutor') onLaunchTutor(rec.subject, rec.topic);
                      else if (rec.targetView === 'quiz') onLaunchQuiz(rec.subject, rec.topic);
                      else onNavigate(rec.targetView);
                    },
                    className: 'self-start px-3.5 py-1.5 rounded-lg text-xs font-semibold lm-gradient-btn cursor-pointer'
                  }, rec.actionLabel)
                );
              })
            )
      ),

      // Recorded Quiz History Table
      h('section', { className: 'lm-card p-5 space-y-3' },
        h('h2', { className: 'text-sm font-bold text-white' }, 'Recorded Quiz History'),
        state.quizResults.length === 0
          ? h('p', { className: 'text-xs text-slate-400 py-4' }, 'No quizzes recorded yet.')
          : h('div', { className: 'overflow-x-auto' },
              h('table', { className: 'w-full text-left text-xs' },
                h('thead', null,
                  h('tr', { className: 'border-b border-slate-800 text-slate-400' },
                    h('th', { className: 'py-2 pr-3' }, 'Date'),
                    h('th', { className: 'py-2 pr-3' }, 'Subject'),
                    h('th', { className: 'py-2 pr-3' }, 'Topic'),
                    h('th', { className: 'py-2 pr-3' }, 'Difficulty'),
                    h('th', { className: 'py-2 pr-3' }, 'Result'),
                    h('th', { className: 'py-2' }, 'Score')
                  )
                ),
                h('tbody', null,
                  state.quizResults.slice().reverse().map(function (q) {
                    return h('tr', { key: q.id, className: 'border-b border-slate-900/80 text-slate-200' },
                      h('td', { className: 'py-2.5 pr-3 text-slate-400' }, q.date),
                      h('td', { className: 'py-2.5 pr-3 font-medium' }, q.subject),
                      h('td', { className: 'py-2.5 pr-3' }, q.topic),
                      h('td', { className: 'py-2.5 pr-3 text-slate-400' }, q.difficulty),
                      h('td', { className: 'py-2.5 pr-3' }, q.correctAnswers + '/' + q.totalQuestions),
                      h('td', { className: 'py-2.5 font-bold ' + (q.scorePercent >= 75 ? 'text-emerald-300' : 'text-rose-300') }, q.scorePercent + '%')
                    );
                  })
                )
              )
            )
      )
    );
  }

  window.LearnMate.ProgressTracker = ProgressTracker;
})();
