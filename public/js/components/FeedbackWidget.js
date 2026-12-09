(function () {
  window.LearnMate = window.LearnMate || {};
  var h = React.createElement;

  function FeedbackWidget(props) {
    var targetId = props.targetId;
    var section = props.section || 'AI Tutor';
    var topic = props.topic || '';
    var onSubmitFeedback = props.onSubmitFeedback;
    var Icons = window.LearnMate.Icons;

    var _rating = React.useState(null); // 'up' | 'down' | 'report'
    var rating = _rating[0], setRating = _rating[1];

    var _showReport = React.useState(false);
    var showReport = _showReport[0], setShowReport = _showReport[1];

    var _reason = React.useState('');
    var reason = _reason[0], setReason = _reason[1];

    var _confirmed = React.useState('');
    var confirmed = _confirmed[0], setConfirmed = _confirmed[1];

    function record(type, note) {
      setRating(type);
      setShowReport(false);
      if (onSubmitFeedback) {
        onSubmitFeedback({
          id: 'fb-' + Date.now(),
          targetId: targetId,
          section: section,
          topic: topic,
          type: type,
          note: note || '',
          createdAt: new Date().toISOString()
        });
      }
      setConfirmed(
        type === 'up'
          ? 'Thanks! Positive feedback saved locally.'
          : type === 'down'
            ? 'Feedback saved — we will recommend simpler explanations next time.'
            : 'Issue report saved locally. Thank you for helping improve accuracy!'
      );
    }

    return h('div', { className: 'mt-3 pt-2.5 border-t border-slate-800/80 space-y-2' },
      h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
        h('span', { className: 'text-[11px] text-slate-400' }, 'Was this helpful?'),
        h('div', { className: 'flex items-center gap-1.5' },
          h('button', {
            type: 'button',
            'aria-label': 'Thumbs up',
            onClick: function () { record('up'); },
            className: 'px-2.5 py-1 rounded-lg text-[11px] font-medium border inline-flex items-center gap-1 cursor-pointer transition-colors ' +
              (rating === 'up'
                ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40'
                : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-emerald-300')
          }, h(Icons.ThumbsUp, { className: 'w-3.5 h-3.5' }), 'Helpful'),
          h('button', {
            type: 'button',
            'aria-label': 'Thumbs down',
            onClick: function () { record('down'); },
            className: 'px-2.5 py-1 rounded-lg text-[11px] font-medium border inline-flex items-center gap-1 cursor-pointer transition-colors ' +
              (rating === 'down'
                ? 'bg-amber-500/20 text-amber-200 border-amber-500/40'
                : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-amber-300')
          }, h(Icons.ThumbsDown, { className: 'w-3.5 h-3.5' }), 'Unclear'),
          h('button', {
            type: 'button',
            'aria-label': 'Report incorrect explanation',
            onClick: function () { setShowReport(!showReport); },
            className: 'px-2.5 py-1 rounded-lg text-[11px] font-medium border inline-flex items-center gap-1 cursor-pointer transition-colors ' +
              (rating === 'report'
                ? 'bg-rose-500/20 text-rose-200 border-rose-500/40'
                : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-rose-300')
          }, h(Icons.Flag, { className: 'w-3.5 h-3.5' }), 'Report Issue')
        )
      ),

      showReport ? h('form', {
        onSubmit: function (e) {
          e.preventDefault();
          record('report', reason.trim() || 'Reported incorrect explanation');
          setReason('');
        },
        className: 'flex gap-2'
      },
        h('input', {
          type: 'text',
          value: reason,
          onChange: function (e) { setReason(e.target.value); },
          placeholder: 'Describe what seemed incorrect or confusing...',
          className: 'lm-input flex-1 px-3 py-1.5 text-xs'
        }),
        h('button', {
          type: 'submit',
          className: 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/25 hover:bg-rose-500/35 text-rose-100 border border-rose-500/35 cursor-pointer'
        }, 'Submit Report')
      ) : null,

      confirmed ? h('p', { className: 'text-[11px] text-emerald-300 font-medium' }, confirmed) : null
    );
  }

  window.LearnMate.FeedbackWidget = FeedbackWidget;
})();
