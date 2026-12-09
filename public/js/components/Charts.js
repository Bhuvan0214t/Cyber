(function () {
  window.LearnMate = window.LearnMate || {};
  var h = React.createElement;

  function QuizTrendChart(props) {
    var quizzes = (props.quizzes || []).slice(-8);
    if (quizzes.length === 0) {
      return h('div', { className: 'h-48 flex items-center justify-center text-sm text-slate-400' },
        'Complete a quiz to see your score progression chart.'
      );
    }

    var w = 540;
    var height = 200;
    var padX = 36;
    var padY = 24;
    var usableW = w - padX * 2;
    var usableH = height - padY * 2;

    var points = quizzes.map(function (q, i) {
      var x = quizzes.length === 1 ? w / 2 : padX + (i / (quizzes.length - 1)) * usableW;
      var pct = Math.max(0, Math.min(100, Number(q.scorePercent) || 0));
      var y = padY + usableH - (pct / 100) * usableH;
      return { x: x, y: y, pct: pct, label: q.topic.length > 11 ? q.topic.slice(0, 10) + '…' : q.topic, full: q.topic };
    });

    var linePath = points.map(function (pt, idx) {
      return (idx === 0 ? 'M ' : 'L ') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1);
    }).join(' ');

    var areaPath = points.length > 1
      ? linePath + ' L ' + points[points.length - 1].x.toFixed(1) + ' ' + (padY + usableH) + ' L ' + points[0].x.toFixed(1) + ' ' + (padY + usableH) + ' Z'
      : '';

    return h('div', { className: 'w-full overflow-x-auto' },
      h('svg', { viewBox: '0 0 ' + w + ' ' + (height + 24), className: 'w-full min-w-[340px] h-52' },
        h('defs', null,
          h('linearGradient', { id: 'lmChartGrad', x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0%', stopColor: '#8b5cf6', stopOpacity: '0.45' }),
            h('stop', { offset: '100%', stopColor: '#8b5cf6', stopOpacity: '0.02' })
          )
        ),
        [0, 25, 50, 75, 100].map(function (val) {
          var gy = padY + usableH - (val / 100) * usableH;
          return h('g', { key: val },
            h('line', { x1: padX, y1: gy, x2: w - padX, y2: gy, stroke: 'rgba(148,163,184,0.14)', strokeDasharray: '4 4' }),
            h('text', { x: 4, y: gy + 4, fill: '#64748b', fontSize: '10' }, val + '%')
          );
        }),
        areaPath ? h('path', { d: areaPath, fill: 'url(#lmChartGrad)' }) : null,
        points.length > 1 ? h('path', { d: linePath, fill: 'none', stroke: '#a78bfa', strokeWidth: '3', strokeLinecap: 'round', strokeLinejoin: 'round' }) : null,
        points.map(function (pt, i) {
          return h('g', { key: i },
            h('circle', { cx: pt.x, cy: pt.y, r: '5', fill: '#0f1734', stroke: pt.pct >= 75 ? '#34d399' : '#a78bfa', strokeWidth: '2.5' }),
            h('text', { x: pt.x, y: pt.y - 10, textAnchor: 'middle', fill: '#e2e8f0', fontSize: '10', fontWeight: '600' }, pt.pct + '%'),
            h('text', { x: pt.x, y: height + 14, textAnchor: 'middle', fill: '#94a3b8', fontSize: '10' }, pt.label)
          );
        })
      )
    );
  }

  function WeeklyActivityChart(props) {
    var days = props.weeklyActivity || [];
    var maxMin = Math.max(60, days.reduce(function (m, d) { return Math.max(m, d.minutes || 0); }, 0));

    return h('div', { className: 'grid grid-cols-7 gap-2 sm:gap-3 items-end h-44 pt-4' },
      days.map(function (d) {
        var pct = Math.max(8, Math.round(((d.minutes || 0) / maxMin) * 100));
        return h('div', { key: d.day, className: 'flex flex-col items-center gap-2 h-full justify-end group' },
          h('span', { className: 'text-[11px] text-slate-400 group-hover:text-violet-300 transition-colors' }, (d.minutes || 0) + 'm'),
          h('div', { className: 'w-full max-w-[34px] flex-1 flex items-end bg-slate-900/60 rounded-lg p-0.5 border border-slate-800/70' },
            h('div', {
              className: 'w-full rounded-md transition-all duration-300',
              style: {
                height: pct + '%',
                background: 'linear-gradient(180deg, #a78bfa 0%, #6366f1 100%)',
                boxShadow: '0 0 14px rgba(139, 92, 246, 0.35)'
              },
              title: d.day + ': ' + d.minutes + ' mins, ' + (d.quizzes || 0) + ' quizzes, ' + (d.tasks || 0) + ' tasks'
            })
          ),
          h('span', { className: 'text-xs font-medium text-slate-400' }, d.day)
        );
      })
    );
  }

  window.LearnMate.Charts = {
    QuizTrendChart: QuizTrendChart,
    WeeklyActivityChart: WeeklyActivityChart
  };
})();
