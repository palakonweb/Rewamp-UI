import React from 'react';

// Lightweight, dependency-free JS/JSX/CSS syntax highlighter. Colors use the
// app's own brand pink ramp (different shades/weights) instead of the usual
// vscode blue/orange/green palette, so code blocks stay on-brand.
const KEYWORDS = new Set([
  'import', 'export', 'default', 'from', 'const', 'let', 'var', 'function',
  'return', 'if', 'else', 'for', 'while', 'switch', 'case', 'break', 'continue',
  'new', 'class', 'extends', 'super', 'this', 'typeof', 'instanceof', 'in', 'of',
  'async', 'await', 'try', 'catch', 'finally', 'throw', 'yield', 'static',
  'get', 'set', 'true', 'false', 'null', 'undefined', 'void', 'delete',
]);

// Token colors — every hue stays inside the brand's pink/magenta/raspberry
// family (varying lightness/saturation to tell tokens apart), the way a
// vscode theme differentiates tokens by shade rather than switching hue.
const COLORS = {
  dark: {
    keyword: '#FF7FC2',   // bright pink
    string: '#FFB3D1',    // warm rose-pink
    comment: '#9A8690',   // muted gray-pink
    tag: '#FF4DA8',       // vivid magenta-pink (JSX tags)
    attr: '#F48FC2',      // mid pink (JSX attributes)
    number: '#E0399B',    // deep raspberry-magenta
    punct: '#F7D9E8',     // near-white pink-tinted
    plain: '#FBEAF2',
  },
  light: {
    keyword: '#B8005F',   // deep magenta
    string: '#A8205E',    // muted rose-magenta
    comment: '#9C8690',   // muted gray-pink
    tag: '#8C0057',       // deep magenta
    attr: '#99235F',      // mid deep pink
    number: '#C53771',    // Raspberry
    punct: '#4A2635',     // near-black pink-tinted
    plain: '#2E1A22',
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
