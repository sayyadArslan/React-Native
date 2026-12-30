// DevStudio editor core: CodeMirror 6 + Prettier, bundled into assets/editor.html
import { EditorState, Compartment } from '@codemirror/state';
import {
  EditorView, keymap, lineNumbers, highlightActiveLine,
  highlightActiveLineGutter, drawSelection, highlightSpecialChars,
} from '@codemirror/view';
import {
  defaultKeymap, history, historyKeymap, indentWithTab,
  undo, redo, indentMore, indentLess,
} from '@codemirror/commands';
import {
  indentOnInput, bracketMatching, syntaxHighlighting, HighlightStyle, indentUnit,
} from '@codemirror/language';
import {
  closeBrackets, closeBracketsKeymap, autocompletion, completionKeymap,
} from '@codemirror/autocomplete';
import {
  search, SearchQuery, setSearchQuery, findNext, findPrevious, replaceNext, replaceAll,
} from '@codemirror/search';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import { tags as t } from '@lezer/highlight';
import { format as prettierFormat } from 'prettier/standalone';
import * as pluginBabel from 'prettier/plugins/babel';
import * as pluginEstree from 'prettier/plugins/estree';
import * as pluginHtml from 'prettier/plugins/html';
import * as pluginPostcss from 'prettier/plugins/postcss';

const post = (obj) => {
  try { window.ReactNativeWebView.postMessage(JSON.stringify(obj)); } catch (e) {}
};

// ---------- Black & white theme ----------
const MONO = 'ui-monospace, Menlo, Consolas, "Roboto Mono", monospace';

const baseTheme = EditorView.theme({
  '&': { height: '100%', backgroundColor: '#000', color: '#fff' },
  '.cm-scroller': { fontFamily: MONO, lineHeight: '1.55', overflow: 'auto' },
  '.cm-content': { caretColor: '#fff', padding: '8px 0 120px' },
  '.cm-line': { padding: '0 10px' },
  '&.cm-focused': { outline: 'none' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#fff', borderLeftWidth: '2px' },
  '.cm-gutters': { backgroundColor: '#000', color: '#5a5a5a', border: 'none', borderRight: '1px solid #1c1c1c' },
  '.cm-activeLine': { backgroundColor: '#101010' },
  '.cm-activeLineGutter': { backgroundColor: '#101010', color: '#fff' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection': { backgroundColor: '#3d3d3d !important' },
  '.cm-matchingBracket': { backgroundColor: '#3a3a3a', outline: '1px solid #8a8a8a', color: '#fff !important' },
  '.cm-searchMatch': { backgroundColor: '#4a4a4a', outline: '1px solid #9a9a9a' },
  '.cm-searchMatch.cm-searchMatch-selected': { backgroundColor: '#fff', color: '#000' },
  '.cm-tooltip': { backgroundColor: '#0f0f0f', border: '1px solid #333', color: '#fff', borderRadius: '8px', overflow: 'hidden' },
  '.cm-tooltip-autocomplete ul': { fontFamily: MONO },
  '.cm-tooltip-autocomplete ul li[aria-selected]': { backgroundColor: '#fff', color: '#000' },
  '.cm-completionDetail': { color: '#777' },
}, { dark: true });

// Monochrome highlighting: hierarchy comes from weight, style and grey level.
const highlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.operatorKeyword], color: '#fff', fontWeight: '700' },
  { tag: [t.tagName, t.typeName, t.className, t.namespace], color: '#fff', fontWeight: '700' },
  { tag: [t.string, t.special(t.string), t.regexp], color: '#cfcfcf', fontStyle: 'italic' },
  { tag: [t.number, t.bool, t.null, t.atom, t.unit], color: '#fff', textDecoration: 'underline', textDecorationColor: '#777' },
  { tag: [t.comment, t.lineComment, t.blockComment], color: '#666', fontStyle: 'italic' },
  { tag: [t.propertyName, t.attributeName], color: '#b5b5b5' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#fff', fontWeight: '600' },
  { tag: [t.variableName, t.name], color: '#e6e6e6' },
  { tag: [t.punctuation, t.bracket, t.separator, t.operator, t.angleBracket], color: '#8a8a8a' },
  { tag: [t.meta, t.processingInstruction, t.documentMeta], color: '#777' },
  { tag: t.invalid, color: '#fff', textDecoration: 'underline wavy' },
]);

// ---------- Settings via compartments ----------
const cLang = new Compartment();
const cWrap = new Compartment();
const cTab = new Compartment();
const cNums = new Compartment();
const cFont = new Compartment();

const langExt = (name) => {
  switch (name) {
    case 'css': return css();
    case 'js': return javascript();
    case 'json': return json();
    default: return html();
  }
};

let settings = { fontSize: 14, tabSize: 2, wordWrap: false, lineNumbers: true };
let currentLang = 'html';
let silent = false;
let changeTimer = null;

const tabExt = () => [indentUnit.of(' '.repeat(settings.tabSize)), EditorState.tabSize.of(settings.tabSize)];
const fontExt = () => EditorView.theme({ '&': { fontSize: settings.fontSize + 'px' } });

const view = new EditorView({
  parent: document.getElementById('editor'),
  state: EditorState.create({
    doc: '',
    extensions: [
      cNums.of(lineNumbers()),
      highlightActiveLineGutter(),
      highlightSpecialChars(),
      history(),
      drawSelection(),
      indentOnInput(),
      bracketMatching(),
      closeBrackets(),
      autocompletion({ icons: false }),
      highlightActiveLine(),
      search(),
      syntaxHighlighting(highlight),
      baseTheme,
      cLang.of(langExt('html')),
      cWrap.of([]),
      cTab.of(tabExt()),
      cFont.of(fontExt()),
      keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, ...completionKeymap, indentWithTab]),
      EditorView.contentAttributes.of({
        autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false',
      }),
      EditorView.updateListener.of((u) => {
        if (u.docChanged && !silent) {
          clearTimeout(changeTimer);
          changeTimer = setTimeout(() => post({ type: 'change', doc: view.state.doc.toString() }), 200);
        }
        if (u.selectionSet || u.docChanged) {
          const head = u.state.selection.main.head;
          const line = u.state.doc.lineAt(head);
          post({ type: 'cursor', line: line.number, col: head - line.from + 1 });
        }
      }),
    ],
  }),
});

function applySettings(s) {
  settings = { ...settings, ...s };
  view.dispatch({
    effects: [
      cWrap.reconfigure(settings.wordWrap ? EditorView.lineWrapping : []),
      cTab.reconfigure(tabExt()),
      cNums.reconfigure(settings.lineNumbers ? lineNumbers() : []),
      cFont.reconfigure(fontExt()),
    ],
  });
}

// Replace the whole document (used when a file is opened). Does not trigger a "change" event.
function replaceDoc(doc, lang) {
  currentLang = lang || 'html';
  silent = true;
  clearTimeout(changeTimer);
  view.dispatch({
    changes: { from: 0, to: view.state.doc.length, insert: doc },
    selection: { anchor: 0 },
    effects: [cLang.reconfigure(langExt(currentLang))],
    scrollIntoView: true,
  });
  silent = false;
  post({ type: 'cursor', line: 1, col: 1 });
}

async function formatDoc() {
  const parserMap = { html: 'html', css: 'css', js: 'babel', json: 'json' };
  const source = view.state.doc.toString();
  try {
    const out = await prettierFormat(source, {
      parser: parserMap[currentLang] || 'html',
      plugins: [pluginBabel, pluginEstree, pluginHtml, pluginPostcss],
      tabWidth: settings.tabSize,
      useTabs: false,
      printWidth: 80,
      singleQuote: false,
    });
    if (out !== source) {
      const head = Math.min(view.state.selection.main.head, out.length);
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: out },
        selection: { anchor: head },
      });
    }
    post({ type: 'formatted' });
  } catch (e) {
    const msg = String((e && e.message) || e).split('\n')[0];
    post({ type: 'error', message: 'Format failed: ' + msg });
  }
}

function countMatches(q) {
  if (!q.valid) return 0;
  let n = 0;
  const cur = q.getCursor(view.state);
  while (!cur.next().done && n < 9999) n++;
  return n;
}

function runFind(m) {
  const q = new SearchQuery({
    search: m.search || '',
    replace: m.replace || '',
    caseSensitive: !!m.caseSensitive,
  });
  view.dispatch({ effects: setSearchQuery.of(q) });
  if (m.action === 'next' || m.action === 'update') findNext(view);
  else if (m.action === 'prev') findPrevious(view);
  else if (m.action === 'replace') replaceNext(view);
  else if (m.action === 'replaceAll') replaceAll(view);
  post({ type: 'matches', count: countMatches(q) });
}

function handle(m) {
  switch (m.type) {
    case 'settings': applySettings(m.settings); break;
    case 'setDoc': replaceDoc(m.doc, m.lang); break;
    case 'getDoc': post({ type: 'doc', id: m.id, doc: view.state.doc.toString() }); break;
    case 'format': formatDoc(); break;
    case 'find': runFind(m); break;
    case 'insert': {
      const from = view.state.selection.main.from;
      view.dispatch({
        ...view.state.replaceSelection(m.text),
        selection: { anchor: from + m.text.length - (m.back || 0) },
        scrollIntoView: true,
      });
      view.focus();
      break;
    }
    case 'command': {
      const fn = { undo, redo, indent: indentMore, outdent: indentLess }[m.name];
      if (fn) { fn(view); view.focus(); }
      else if (m.name === 'focus') view.focus();
      else if (m.name === 'blur') view.contentDOM.blur();
      break;
    }
  }
}

window.__dsReceive = (raw) => {
  try { handle(JSON.parse(raw)); } catch (e) { post({ type: 'error', message: String(e) }); }
};

post({ type: 'ready' });