import React from 'react';

// Lightweight, dependency-free JS/JSX/CSS syntax highlighter. Colors use the
// app's own brand blue ramp (different shades/weights) instead of the usual
// vscode blue/orange/green palette, so code blocks stay on-brand.
const KEYWORDS = new Set([
  'import', 'export', 'default', 'from', 'const', 'let', 'var', 'function',
  'return', 'if', 'else', 'for', 'while', 'switch', 'case', 'break', 'continue',
  'new', 'class', 'extends', 'super', 'this', 'typeof', 'instanceof', 'in', 'of',
  'async', 'await', 'try', 'catch', 'finally', 'throw', 'yield', 'static',
  'get', 'set', 'true', 'false', 'null', 'undefined', 'void', 'delete',
]);

// Token colors — every hue stays inside the brand's blue
// family (varying lightness/saturation to tell tokens apart), the way a
// vscode theme differentiates tokens by shade rather than switching hue.
const COLORS = {
  dark: {
    keyword: '#6A94E0',   // bright blue
    string: '#A9C3EC',    // soft sky blue
    comment: '#8691A6',   // muted gray-blue
    tag: '#3D6AD4',       // vivid blue (JSX tags)
    attr: '#7FA0E2',      // mid blue (JSX attributes)
    number: '#2E5FC9',    // deep royal blue
    punct: '#DCE4F3',     // near-white blue-tinted
    plain: '#EDF1FA',
  },
  light: {
    keyword: '#15399E',   // deep navy
    string: '#1E4AB8',    // muted mid blue
    comment: '#8691A6',   // muted gray-blue
    tag: '#0F2E73',       // deep navy
    attr: '#1E4AB8',      // mid deep blue
    number: '#4A77D6',    // Monday Blues
    punct: '#1C2742',     // near-black blue-tinted
    plain: '#14182A',
  },
};

const TOKEN_RE = /(\/\/[^\n]*)|(\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(<\/?[A-Za-z][\w.]*)|([A-Za-z_$][\w$]*(?=\s*=(?!=)))|(\b\d+\.?\d*\b)|(\b[A-Za-z_$][\w$]*\b)|([{}()[\];:,.<>/=+\-*&|!?%~])/g;

export function highlightCode(code, theme = 'dark') {
  if (!code) return null;
  const c = COLORS[theme] || COLORS.dark;
  const nodes = [];
  let lastIndex = 0;
  let m;
  let key = 0;

  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(code)) !== null) {
    if (m.index > lastIndex) {
      nodes.push(<span key={key++} style={{ color: c.plain }}>{code.slice(lastIndex, m.index)}</span>);
    }
    const [full, comment1, comment2, string, tag, attr, number, word, punct] = m;
    let color = c.plain;
    let style;
    if (comment1 || comment2) {
      color = c.comment;
      style = 'italic';
    } else if (string) {
      color = c.string;
    } else if (tag) {
      color = c.tag;
    } else if (attr) {
      color = c.attr;
    } else if (number) {
      color = c.number;
    } else if (word) {
      color = KEYWORDS.has(word) ? c.keyword : c.plain;
    } else if (punct) {
      color = c.punct;
    }
    nodes.push(
      <span key={key++} style={{ color, fontStyle: style }}>{full}</span>
    );
    lastIndex = TOKEN_RE.lastIndex;
  }
  if (lastIndex < code.length) {
    nodes.push(<span key={key++} style={{ color: c.plain }}>{code.slice(lastIndex)}</span>);
  }
  return nodes;
}

export function CodeHighlight({ code, theme = 'dark', className = '' }) {
  return <pre className={className}>{highlightCode(code, theme)}</pre>;
}
