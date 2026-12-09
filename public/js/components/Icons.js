(function () {
  window.LearnMate = window.LearnMate || {};
  var h = React.createElement;

  function makeIcon(paths, defaultCls) {
    return function Icon(props) {
      var p = props || {};
      return h('svg', {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: p.strokeWidth || 1.9,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        className: p.className || defaultCls || 'w-5 h-5'
      }, paths.map(function (d, idx) {
        if (typeof d === 'string') return h('path', { key: idx, d: d });
        return h(d.tag, Object.assign({ key: idx }, d.attrs));
      }));
    };
  }

  window.LearnMate.Icons = {
    Sparkles: makeIcon(['M12 3l1.9 4.7L18.5 9.5l-4.6 1.8L12 16l-1.9-4.7L5.5 9.5l4.6-1.8L12 3z', 'M5 18l.8 1.9L7.7 20.7l-1.9.8L5 23l-.8-1.5-1.9-.8 1.9-.8L5 18z']),
    Dashboard: makeIcon([
      { tag: 'rect', attrs: { x: 3, y: 3, width: 7, height: 9, rx: 1.5 } },
      { tag: 'rect', attrs: { x: 14, y: 3, width: 7, height: 5, rx: 1.5 } },
      { tag: 'rect', attrs: { x: 14, y: 12, width: 7, height: 9, rx: 1.5 } },
      { tag: 'rect', attrs: { x: 3, y: 16, width: 7, height: 5, rx: 1.5 } }
    ]),
    Bot: makeIcon([
      { tag: 'rect', attrs: { x: 3, y: 8, width: 18, height: 12, rx: 3 } },
      'M12 8V4',
      { tag: 'circle', attrs: { cx: 12, cy: 3, r: 1 } },
      { tag: 'circle', attrs: { cx: 9, cy: 14, r: 1 } },
      { tag: 'circle', attrs: { cx: 15, cy: 14, r: 1 } }
    ]),
    BookOpen: makeIcon(['M2 4.5A2.5 2.5 0 0 1 4.5 2H11v18H4.5A2.5 2.5 0 0 0 2 22V4.5z', 'M22 4.5A2.5 2.5 0 0 0 19.5 2H13v18h6.5A2.5 2.5 0 0 1 22 22V4.5z']),
    FileText: makeIcon(['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6', 'M16 13H8', 'M16 17H8', 'M10 9H8']),
    Zap: makeIcon(['M13 2L3 14h9l-1 8 10-12h-9l1-8z']),
    Timer: makeIcon([
      { tag: 'circle', attrs: { cx: 12, cy: 13, r: 8 } },
      'M12 9v4l2.5 2.5', 'M9 2h6', 'M12 2v3'
    ]),
    Layers: makeIcon(['M12 2L2 7l10 5 10-5-10-5z', 'M2 12l10 5 10-5', 'M2 17l10 5 10-5']),
    Calendar: makeIcon([
      { tag: 'rect', attrs: { x: 3, y: 4, width: 18, height: 18, rx: 2 } },
      'M16 2v4', 'M8 2v4', 'M3 10h18'
    ]),
    TrendingUp: makeIcon(['M22 7l-8.5 8.5-5-5L2 17', 'M16 7h6v6']),
    User: makeIcon([{ tag: 'circle', attrs: { cx: 12, cy: 8, r: 4 } }, 'M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6']),
    Settings: makeIcon([
      { tag: 'circle', attrs: { cx: 12, cy: 12, r: 3 } },
      'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'
    ]),
    Menu: makeIcon(['M4 6h16', 'M4 12h16', 'M4 18h16']),
    ChevronLeft: makeIcon(['M15 18l-6-6 6-6']),
    ChevronRight: makeIcon(['M9 18l6-6-6-6']),
    Send: makeIcon(['M22 2L11 13', 'M22 2l-7 20-4-9-9-4 20-7z']),
    Upload: makeIcon(['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M17 8l-5-5-5 5', 'M12 3v12']),
    CheckCircle: makeIcon([{ tag: 'circle', attrs: { cx: 12, cy: 12, r: 10 } }, 'M9 12l2 2 4-4']),
    AlertCircle: makeIcon([{ tag: 'circle', attrs: { cx: 12, cy: 12, r: 10 } }, 'M12 8v4', 'M12 16h.01']),
    Clock: makeIcon([{ tag: 'circle', attrs: { cx: 12, cy: 12, r: 10 } }, 'M12 6v6l4 2']),
    Trash: makeIcon(['M3 6h18', 'M8 6V4h8v2', 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6']),
    Plus: makeIcon(['M12 5v14', 'M5 12h14']),
    Edit: makeIcon(['M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7', 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z']),
    ThumbsUp: makeIcon(['M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3']),
    ThumbsDown: makeIcon(['M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17']),
    Flag: makeIcon(['M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z', 'M4 22v-7']),
    Shield: makeIcon(['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z']),
    Award: makeIcon([{ tag: 'circle', attrs: { cx: 12, cy: 8, r: 6 } }, 'M15.477 12.89L17 22l-5-3-5 3 1.523-9.11'])
  };
})();
