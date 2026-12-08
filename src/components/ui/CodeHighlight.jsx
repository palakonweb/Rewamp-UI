import React from 'react';

// Lightweight, dependency-free JS/JSX/CSS syntax highlighter. The theme is
// monochrome (src/Agent.md): tokens are told apart by grey step, weight and
// italics rather than by hue, which keeps code blocks legible without
// introducing the only color on the page.
const KEYWORDS = new Set([
  'import', 'export', 'default', 'from', 'const', 'let', 'var', 'function',
  'return', 'if', 'else', 'for', 'while', 'switch', 'case', 'break', 'continue',
  'new', 'class', 'extends', 'super', 'this', 'typeof', 'instanceof', 'in', 'of',
  'async', 'await', 'try', 'catch', 'finally', 'throw', 'yield', 'static',
  'get', 'set', 'true', 'false', 'null', 'undefined', 'void', 'delete',
]);

// Each token is [color, fontWeight, fontStyle]. Keywords and JSX tags carry
// the most contrast and weight; comments and punctuation recede.
const THEMES = {
  dark: {
    plain:   { color: '#D4D4D4' },
    keyword: { color: '#FFFFFF', fontWeight: 600 },
    tag:     { color: '#FAFAFA', fontWeight: 500 },
    number:  { color: '#E5E5E5' },
    attr:    { color: '#BDBDBD' },
    string:  { color: '#A3A3A3' },
    punct:   { color: '#8A8A8A' },
    comment: { color: '#737373', fontStyle: 'italic' },
  },
  light: {
    plain:   { color: '#262626' },
    keyword: { color: '#000000', fontWeight: 600 },
    tag:     { color: '#0A0A0A', fontWeight: 500 },
    number:  { color: '#171717' },
    attr:    { color: '#404040' },
    string:  { color: '#525252' },
    punct:   { color: '#737373' },
    comment: { color: '#A3A3A3', fontStyle: 'italic' },
  },
};

const TOKEN_RE = /(\/\/[^\n]*)|(\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(<\/?[A-Za-z][\w.]*)|([A-Za-z_$][\w$]*(?=\s*=(?!=)))|(\b\d+\.?\d*\b)|(\b[A-Za-z_$][\w$]*\b)|([{}()[\];:,.<>/=+\-*&|!?%~])/g;

export function highlightCode(code, theme = 'dark') {
  if (!code) return null;
  const t = THEMES[theme] || THEMES.dark;
  const nodes = [];
  let lastIndex = 0;
  let m;
  let key = 0;

  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(code)) !== null) {
    if (m.index > lastIndex) {
      nodes.push(<span key={key++} style={t.plain}>{code.slice(lastIndex, m.index)}</span>);
    }
    const [full, comment1, comment2, string, tag, attr, number, word, punct] = m;
    let token = t.plain;
    if (comment1 || comment2) token = t.comment;
    else if (string) token = t.string;
    else if (tag) token = t.tag;
    else if (attr) token = t.attr;
    else if (number) token = t.number;
    else if (word) token = KEYWORDS.has(word) ? t.keyword : t.plain;
    else if (punct) token = t.punct;

    nodes.push(<span key={key++} style={token}>{full}</span>);
    lastIndex = TOKEN_RE.lastIndex;
  }
  if (lastIndex < code.length) {
    nodes.push(<span key={key++} style={t.plain}>{code.slice(lastIndex)}</span>);
  }
  return nodes;
}

export function CodeHighlight({ code, theme = 'dark', className = '' }) {
  return <pre className={className}>{highlightCode(code, theme)}</pre>;
}
