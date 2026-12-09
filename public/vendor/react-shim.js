/**
 * Offline Fallback React-Compatible Runtime
 * Activates ONLY if React 18 / ReactDOM 18 UMD scripts failed to load from CDN.
 * When online, window.React and window.ReactDOM are untouched.
 */
(function () {
  if (window.React && window.ReactDOM) {
    return;
  }

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var SVG_TAGS = {
    svg: 1, path: 1, circle: 1, rect: 1, line: 1, polyline: 1, polygon: 1,
    defs: 1, linearGradient: 1, stop: 1, g: 1, text: 1, tspan: 1
  };
  var Fragment = Symbol('Fragment');

  function flattenChildren(children, out) {
    for (var i = 0; i < children.length; i++) {
      var c = children[i];
      if (Array.isArray(c)) {
        flattenChildren(c, out);
      } else if (c !== null && c !== undefined && c !== false && c !== true) {
        out.push(c);
      }
    }
    return out;
  }

  function createElement(type, props) {
    var rawChildren = [];
    for (var i = 2; i < arguments.length; i++) {
      rawChildren.push(arguments[i]);
    }
    var flat = flattenChildren(rawChildren, []);
    var finalProps = props ? Object.assign({}, props) : {};
    if (flat.length === 1) {
      finalProps.children = flat[0];
    } else if (flat.length > 1) {
      finalProps.children = flat;
    }
    return { $$type: type, props: finalProps, key: finalProps.key !== undefined ? finalProps.key : null };
  }

  var rootContainer = null;
  var rootElement = null;
  var hooksByPath = Object.create(null);
  var activePaths = Object.create(null);
  var pendingEffects = [];
  var renderScheduled = false;

  function scheduleRender() {
    if (renderScheduled) return;
    renderScheduled = true;
    Promise.resolve().then(function () {
      renderScheduled = false;
      performRender();
    });
  }

  var currentPath = '';
  var currentHookIndex = 0;

  function getHookSlot() {
    var list = hooksByPath[currentPath];
    if (!list) {
      list = [];
      hooksByPath[currentPath] = list;
    }
    var idx = currentHookIndex++;
    if (idx >= list.length) {
      list.push({ initialized: false });
    }
    return list[idx];
  }

  function useState(initial) {
    var slot = getHookSlot();
    if (!slot.initialized) {
      slot.initialized = true;
      slot.value = typeof initial === 'function' ? initial() : initial;
    }
    var setter = slot.setter;
    if (!setter) {
      setter = function (next) {
        var nextVal = typeof next === 'function' ? next(slot.value) : next;
        if (!Object.is(nextVal, slot.value)) {
          slot.value = nextVal;
          scheduleRender();
        }
      };
      slot.setter = setter;
    }
    return [slot.value, setter];
  }

  function depsChanged(prev, next) {
    if (!prev || !next) return true;
    if (prev.length !== next.length) return true;
    for (var i = 0; i < prev.length; i++) {
      if (!Object.is(prev[i], next[i])) return true;
    }
    return false;
  }

  function useEffect(effect, deps) {
    var slot = getHookSlot();
    if (!slot.initialized || depsChanged(slot.deps, deps)) {
      slot.initialized = true;
      slot.deps = deps;
      pendingEffects.push({ slot: slot, effect: effect });
    }
  }

  function useRef(initial) {
    var slot = getHookSlot();
    if (!slot.initialized) {
      slot.initialized = true;
      slot.ref = { current: initial };
    }
    return slot.ref;
  }

  function useMemo(factory, deps) {
    var slot = getHookSlot();
    if (!slot.initialized || depsChanged(slot.deps, deps)) {
      slot.initialized = true;
      slot.deps = deps;
      slot.value = factory();
    }
    return slot.value;
  }

  function useCallback(fn, deps) {
    return useMemo(function () { return fn; }, deps);
  }

  function setDomProp(el, key, val, isSvg) {
    if (key === 'children' || key === 'key' || key === 'ref') return;
    if (key === 'className') {
      if (isSvg) {
        el.setAttribute('class', val || '');
      } else {
        el.className = val || '';
      }
      return;
    }
    if (key === 'htmlFor') {
      el.setAttribute('for', val || '');
      return;
    }
    if (key === 'style' && val && typeof val === 'object') {
      Object.assign(el.style, val);
      return;
    }
    if (key === 'dangerouslySetInnerHTML' && val && val.__html !== undefined) {
      el.innerHTML = val.__html;
      return;
    }
    if (key.indexOf('on') === 0 && typeof val === 'function') {
      var evt = key.slice(2).toLowerCase();
      if (evt === 'change' && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) {
        el.addEventListener('input', val);
      } else {
        el.addEventListener(evt, val);
      }
      return;
    }
    if (key === 'value' || key === 'checked' || key === 'disabled' || key === 'selected') {
      el[key] = val;
      if (key === 'checked' && !val) el.removeAttribute('checked');
      if (key === 'disabled' && !val) el.removeAttribute('disabled');
      return;
    }
    if (val === false || val === null || val === undefined) return;
    el.setAttribute(key, val === true ? '' : String(val));
  }

  function renderVNode(vnode, path, isSvg) {
    if (vnode === null || vnode === undefined || typeof vnode === 'boolean') {
      return document.createTextNode('');
    }
    if (typeof vnode === 'string' || typeof vnode === 'number') {
      return document.createTextNode(String(vnode));
    }
    if (Array.isArray(vnode)) {
      var fragArr = document.createDocumentFragment();
      for (var a = 0; a < vnode.length; a++) {
        fragArr.appendChild(renderVNode(vnode[a], path + '.' + a, isSvg));
      }
      return fragArr;
    }
    if (vnode.$$type === Fragment) {
      var frag = document.createDocumentFragment();
      var fkids = vnode.props.children;
      var arr = Array.isArray(fkids) ? fkids : (fkids !== undefined ? [fkids] : []);
      for (var f = 0; f < arr.length; f++) {
        frag.appendChild(renderVNode(arr[f], path + '.F' + f, isSvg));
      }
      return frag;
    }
    if (typeof vnode.$$type === 'function') {
      var compPath = path + ':' + (vnode.$$type.name || 'Comp') + (vnode.key !== null ? '#' + vnode.key : '');
      activePaths[compPath] = true;
      currentPath = compPath;
      currentHookIndex = 0;
      var rendered = vnode.$$type(vnode.props);
      return renderVNode(rendered, compPath, isSvg);
    }

    var tag = vnode.$$type;
    var nextSvg = isSvg || tag === 'svg';
    var el = nextSvg ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
    var props = vnode.props || {};
    var keys = Object.keys(props);
    for (var k = 0; k < keys.length; k++) {
      setDomProp(el, keys[k], props[keys[k]], nextSvg);
    }
    if (props.ref && typeof props.ref === 'object') {
      props.ref.current = el;
    }
    var children = props.children;
    if (children !== undefined && !props.dangerouslySetInnerHTML) {
      var childArr = Array.isArray(children) ? children : [children];
      for (var c = 0; c < childArr.length; c++) {
        el.appendChild(renderVNode(childArr[c], path + '.' + tag + '[' + c + ']', nextSvg));
      }
    }
    if (tag === 'select' && props.value !== undefined) {
      el.value = props.value;
    }
    return el;
  }

  function performRender() {
    if (!rootContainer || !rootElement) return;
    var activeEl = document.activeElement;
    var focusId = activeEl && activeEl.id ? activeEl.id : null;
    var selStart = activeEl && typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null;
    var selEnd = activeEl && typeof activeEl.selectionEnd === 'number' ? activeEl.selectionEnd : null;

    activePaths = Object.create(null);
    pendingEffects = [];

    var dom = renderVNode(rootElement, 'root', false);
    rootContainer.innerHTML = '';
    rootContainer.appendChild(dom);

    Object.keys(hooksByPath).forEach(function (p) {
      if (!activePaths[p]) {
        var list = hooksByPath[p];
        for (var i = 0; i < list.length; i++) {
          if (typeof list[i].cleanup === 'function') {
            try { list[i].cleanup(); } catch (_) {}
          }
        }
        delete hooksByPath[p];
      }
    });

    if (focusId) {
      var target = document.getElementById(focusId);
      if (target && typeof target.focus === 'function') {
        target.focus();
        if (selStart !== null && typeof target.setSelectionRange === 'function') {
          try { target.setSelectionRange(selStart, selEnd); } catch (_) {}
        }
      }
    }

    var effectsToRun = pendingEffects.slice();
    for (var e = 0; e < effectsToRun.length; e++) {
      var item = effectsToRun[e];
      if (typeof item.slot.cleanup === 'function') {
        try { item.slot.cleanup(); } catch (_) {}
      }
      var res = item.effect();
      item.slot.cleanup = typeof res === 'function' ? res : null;
    }
  }

  window.React = {
    Fragment: Fragment,
    createElement: createElement,
    useState: useState,
    useEffect: useEffect,
    useRef: useRef,
    useMemo: useMemo,
    useCallback: useCallback
  };

  window.ReactDOM = {
    createRoot: function (container) {
      rootContainer = container;
      return {
        render: function (element) {
          rootElement = element;
          performRender();
        }
      };
    }
  };
})();
