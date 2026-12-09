(function () {
  window.LearnMate = window.LearnMate || {};
  var h = React.createElement;

  var NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: 'Dashboard' },
    { id: 'tutor', label: 'AI Tutor', icon: 'Bot' },
    { id: 'materials', label: 'My Materials', icon: 'FileText' },
    { id: 'quiz', label: 'Smart Quiz', icon: 'Zap' },
    { id: 'planner', label: 'Study Planner', icon: 'Calendar' },
    { id: 'progress', label: 'My Progress', icon: 'TrendingUp' },
    { id: 'settings', label: 'Settings', icon: 'Settings' }
  ];

  function Sidebar(props) {
    var Icons = window.LearnMate.Icons;
    var activeView = props.activeView;
    var onSelect = props.onSelect;
    var collapsed = props.collapsed;
    var onToggleCollapse = props.onToggleCollapse;
    var mobileOpen = props.mobileOpen;
    var onCloseMobile = props.onCloseMobile;
    var aiStatus = props.aiStatus || { aiMode: 'demo' };

    function renderNavContent(isMobile) {
      var showLabels = isMobile || !collapsed;
      return h('div', { className: 'flex flex-col h-full justify-between py-5 px-3' },
        h('div', null,
          // Brand Header
          h('div', { className: 'flex items-center justify-between gap-2 px-2 mb-6' },
            h('div', { className: 'flex items-center gap-3 min-w-0' },
              h('div', {
                className: 'w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg',
                style: { background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }
              }, h(Icons.Sparkles, { className: 'w-5 h-5 text-white' })),
              showLabels ? h('div', { className: 'min-w-0' },
                h('div', { className: 'font-bold text-base tracking-tight text-white truncate' }, 'LearnMate AI'),
                h('div', { className: 'text-[11px] text-violet-300/80 truncate' }, 'Learn Smarter.')
              ) : null
            ),
            !isMobile ? h('button', {
              type: 'button',
              onClick: onToggleCollapse,
              'aria-label': collapsed ? 'Expand sidebar' : 'Collapse sidebar',
              className: 'p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors'
            }, h(collapsed ? Icons.ChevronRight : Icons.ChevronLeft, { className: 'w-4 h-4' })) : null
          ),

          // Navigation Menu
          h('nav', { className: 'space-y-1.5', 'aria-label': 'Main navigation' },
            NAV_ITEMS.map(function (item) {
              var isActive = activeView === item.id;
              var IconComp = Icons[item.icon];
              return h('button', {
                key: item.id,
                type: 'button',
                onClick: function () {
                  onSelect(item.id);
                  if (isMobile) onCloseMobile();
                },
                title: item.label,
                className: 'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ' +
                  (isActive
                    ? 'bg-gradient-to-r from-violet-600/30 to-indigo-600/20 text-white border border-violet-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent')
              },
                h(IconComp, { className: 'w-5 h-5 shrink-0 ' + (isActive ? 'text-violet-300' : 'text-slate-400') }),
                showLabels ? h('span', { className: 'truncate' }, item.label) : null
              );
            })
          )
        ),

        // Bottom AI Status Card
        showLabels ? h('div', { className: 'mt-6 p-3.5 rounded-xl bg-slate-900/80 border border-violet-500/20' },
          h('div', { className: 'flex items-center gap-2 mb-1' },
            h('span', {
              className: 'w-2 h-2 rounded-full ' + (aiStatus.aiMode === 'ai' ? 'bg-emerald-400' : 'bg-amber-400')
            }),
            h('span', { className: 'text-xs font-semibold text-slate-200' },
              aiStatus.aiMode === 'ai' ? 'Gemini AI Active' : 'Demo Mode Active'
            )
          ),
          h('p', { className: 'text-[11px] text-slate-400 leading-relaxed' },
            aiStatus.aiMode === 'ai'
              ? 'Server-side Gemini API connected securely.'
              : 'Using built-in sample AI responses. Add GEMINI_API_KEY in .env for live AI.'
          )
        ) : h('div', { className: 'flex justify-center' },
          h('span', {
            title: aiStatus.aiMode === 'ai' ? 'Gemini AI Active' : 'Demo Mode Active',
            className: 'w-2.5 h-2.5 rounded-full ' + (aiStatus.aiMode === 'ai' ? 'bg-emerald-400' : 'bg-amber-400')
          })
        )
      );
    }

    return h(React.Fragment, null,
      // Desktop Sidebar
      h('aside', {
        className: 'hidden lg:flex flex-col shrink-0 border-r border-violet-500/15 bg-[#070c1f]/95 backdrop-blur-xl transition-all duration-200 ' +
          (collapsed ? 'w-20' : 'w-64')
      }, renderNavContent(false)),

      // Mobile Slide-over Drawer
      mobileOpen ? h('div', { className: 'fixed inset-0 z-50 lg:hidden flex' },
        h('div', {
          className: 'fixed inset-0 bg-black/65 backdrop-blur-sm',
          onClick: onCloseMobile
        }),
        h('aside', {
          className: 'relative z-10 w-72 max-w-[82vw] h-full bg-[#070c1f] border-r border-violet-500/20 shadow-2xl'
        }, renderNavContent(true))
      ) : null
    );
  }

  window.LearnMate.Sidebar = Sidebar;
  window.LearnMate.NAV_ITEMS = NAV_ITEMS;
})();
