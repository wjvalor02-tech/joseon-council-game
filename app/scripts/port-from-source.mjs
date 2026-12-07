// 원본(source/template.html + source/logic.js)을 React 클래스 컴포넌트(src/game/Game.jsx)로 옮기는 변환 스크립트.
// docs/MIGRATION.md 2·3절의 대응표를 기계적으로 적용한다. 원본 로직은 고치지 않고 그대로 붙여 넣는다.
//   node scripts/port-from-source.mjs        → src/game/Game.jsx 를 새로 만든다 (덮어씀)
// 한 번 생성한 뒤에는 Game.jsx 를 직접 고친다. 다시 돌리면 손으로 고친 내용이 사라진다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const SRC_TPL = path.join(root, 'source/template.html');
const SRC_LOGIC = path.join(root, 'source/logic.js');
const OUT = path.join(root, 'app/src/game/Game.jsx');
const OUT_CSS = path.join(root, 'app/src/game/hover.css');

// ───────── 1. HTML 파서 (템플릿 전용, 단순) ─────────
const VOID = new Set(['br', 'img', 'input', 'hr', 'meta', 'link']);
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');

function parse(html) {
  const top = { tag: '#root', attrs: [], children: [] };
  const stack = [top];
  let i = 0;
  while (i < html.length) {
    if (html.startsWith('<!--', i)) { i = html.indexOf('-->', i) + 3; continue; }
    if (html[i] === '<' && html[i + 1] === '/') {
      const j = html.indexOf('>', i); const tag = html.slice(i + 2, j).trim().toLowerCase();
      const cur = stack.pop();
      if (cur.tag !== tag) throw new Error(`닫는 태그 불일치: <${cur.tag}> vs </${tag}> @${i}`);
      i = j + 1; continue;
    }
    if (html[i] === '<' && /[a-zA-Z]/.test(html[i + 1])) {
      let j = i + 1; while (/[a-zA-Z0-9-]/.test(html[j])) j++;
      const tag = html.slice(i + 1, j).toLowerCase(); const attrs = [];
      for (;;) {
        while (/\s/.test(html[j])) j++;
        if (html[j] === '>' || html.startsWith('/>', j)) break;
        let k = j; while (!/[\s=>]/.test(html[k])) k++;
        const name = html.slice(j, k); j = k; let value = '';
        while (/\s/.test(html[j])) j++;
        if (html[j] === '=') {
          j++; while (/\s/.test(html[j])) j++;
          const q = html[j];
          if (q === '"' || q === "'") { const e = html.indexOf(q, j + 1); value = html.slice(j + 1, e); j = e + 1; }
          else { let e = j; while (!/[\s>]/.test(html[e])) e++; value = html.slice(j, e); j = e; }
        }
        attrs.push([name, decode(value)]);
      }
      const self = html.startsWith('/>', j); j = html.indexOf('>', j) + 1;
      const node = { tag, attrs, children: [] };
      stack[stack.length - 1].children.push(node);
      if (tag === 'p') node.isP = true;
      if (!VOID.has(tag) && !self) stack.push(node);
      i = j; continue;
    }
    let j = html.indexOf('<', i); if (j < 0) j = html.length;
    stack[stack.length - 1].children.push({ text: decode(html.slice(i, j)) });
    i = j;
  }
  if (stack.length !== 1) throw new Error('닫히지 않은 태그: ' + stack.map((n) => n.tag).join('>'));
  return top;
}

// ───────── 2. {{ 식 }} → JS 식 ─────────
const VALS = 'R';
function jsExpr(src, scope) {
  const e = src.trim();
  if (!e) return 'undefined';
  if (e[0] === '(' && e.endsWith(')')) return '(' + jsExpr(e.slice(1, -1), scope) + ')';
  const eq = e.match(/^(.+?)\s*(===|!==|==|!=)\s*(.+)$/);
  if (eq) return `(${jsExpr(eq[1], scope)} ${eq[2]} ${jsExpr(eq[3], scope)})`;
  if (e[0] === '!') return '!' + jsExpr(e.slice(1), scope);
  if (/^(true|false|null|undefined)$/.test(e) || /^-?\d+(\.\d+)?$/.test(e)) return e;
  if (/^(['"]).*\1$/.test(e)) return JSON.stringify(e.slice(1, -1));
  const m = e.match(/^[A-Za-z_$][\w$]*(\.[A-Za-z_$\d][\w$]*)*$/);
  if (!m) throw new Error('지원하지 않는 식: ' + e);
  const [head, ...rest] = e.split('.');
  const base = scope.has(head) ? head : `${VALS}.${head}`;
  return base + rest.map((s) => (/^\d/.test(s) ? `?.[${s}]` : `?.${s}`)).join('');
}
const splitInterp = (s) => s.split(/\{\{([\s\S]+?)\}\}/g); // 홀수 칸 = 식
const isWhole = (s) => /^\s*\{\{[\s\S]+?\}\}\s*$/.test(s) && splitInterp(s.trim()).length === 3;
const tplLit = (s, scope, wrap = (x) => x) => '`' + splitInterp(s).map((p, i) => (i & 1 ? '${S(' + jsExpr(p, scope) + ')}' : p.replace(/[`\\]/g, '\\$&').replace(/\$\{/g, '\\${'))).join('') + '`';

// ───────── 3. style 문자열 → 객체 ─────────
const kebabToCamel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const fixArt = (v) => v.replace(/url\((["']?)(art\/[^"')]+)\1\)/g, (_, q, p) => `url("\${asset('${p}')}")`);
function styleObj(raw, scope) {
  const parts = [];
  for (const decl of raw.split(';')) {
    const k = decl.indexOf(':'); if (k < 0) continue;
    const prop = decl.slice(0, k).trim(); let val = decl.slice(k + 1).trim();
    if (prop.includes('{{')) throw new Error('속성 이름에 식: ' + raw);
    const key = prop.startsWith('--') ? JSON.stringify(prop) : kebabToCamel(prop);
    const keyOut = /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
    let out;
    if (val.includes('{{')) out = tplLit(fixArt(val), scope);
    else if (/url\((["']?)art\//.test(val)) out = '`' + fixArt(val) + '`';
    else out = JSON.stringify(val);
    parts.push(`${keyOut}: ${out}`);
  }
  return `{{ ${parts.join(', ')} }}`;
}

// ───────── 4. 노드 → JSX ─────────
const hoverClasses = new Map();
const ATTR_RENAME = { class: 'className', for: 'htmlFor' };
function attrsJsx(node, scope) {
  const out = []; const classes = [];
  for (const [name, value] of node.attrs) {
    if (name.startsWith('hint-')) continue;
    if (name.startsWith('style-')) {
      const pseudo = name.slice(6); const key = pseudo + '|' + value;
      if (!hoverClasses.has(key)) hoverClasses.set(key, { cls: `dc-${pseudo}-${hoverClasses.size + 1}`, pseudo, css: value });
      classes.push(hoverClasses.get(key).cls); continue;
    }
    let key = name;
    if (key.startsWith('sc-camel-')) key = kebabToCamel(key.slice(9));
    key = ATTR_RENAME[key] || key;
    if (key === 'style') { out.push(`style=${styleObj(value, scope)}`); continue; }
    if (key === 'src' && /^art\//.test(value)) { out.push(`src={asset(${JSON.stringify(value)})}`); continue; }
    if (isWhole(value)) {
      const ex = jsExpr(splitInterp(value.trim())[1], scope);
      out.push(`${key}={${key === 'value' ? `${ex} ?? ''` : ex}}`);
    } else if (value.includes('{{')) out.push(`${key}={${tplLit(value, scope)}}`);
    else out.push(`${key}=${JSON.stringify(value)}`);
  }
  if (classes.length) out.push(`className=${JSON.stringify(classes.join(' '))}`);
  return out;
}

const styleOf = (n) => (n.attrs || []).find(([k]) => k === 'style')?.[1] || '';
const isBoxParent = (n) => /display\s*:\s*(inline-)?(flex|grid)/.test(styleOf(n)) || ['ul', 'ol', 'nav', 'header', 'main', 'section', '#root'].includes(n.tag);
const isPre = (n) => /white-space\s*:\s*pre/.test(styleOf(n));
const jsStr = (s) => '{' + JSON.stringify(s) + '}';
const pad = (d) => '  '.repeat(d);

function textJsx(t, scope, parent) {
  if (!t.includes('{{')) {
    if (!t.trim() && !t.includes(' ')) return null;          // 원본 런타임: 공백 없는 빈 줄은 버림
    if (!t.trim()) return isBoxParent(parent) ? null : jsStr(' ');
    const s = isPre(parent) ? t : t.replace(/\s+/g, ' ');
    return /^[^{}<>\s]([^{}<>]*[^{}<>\s])?$/.test(s) ? s : jsStr(s);
  }
  return splitInterp(isPre(parent) ? t : t.replace(/\s+/g, ' ')).map((p, i) => {
    if (i & 1) return `{I(${jsExpr(p, scope)})}`;
    if (!p) return '';
    return /^[^{}<>\s]([^{}<>]*[^{}<>\s])?$/.test(p) ? p : jsStr(p);
  }).join('');
}

const INLINE = new Set('a abbr b bdi bdo br cite code del dfn em i ins kbd mark q s samp small span strike strong sub sup u var wbr'.split(' '));
function childrenJsx(node, scope, depth, parent) {
  const kids = node.children;
  return kids.map((c, i) => {
    // 블록 요소의 처음·끝 공백은 브라우저가 어차피 지우므로 생략(코드만 깔끔하게)
    if (c.text != null && !c.text.trim() && node === parent && !INLINE.has(node.tag) && (i === 0 || i === kids.length - 1)) return null;
    return nodeJsx(c, scope, depth, parent);
  }).filter((x) => x != null);
}

function nodeJsx(n, scope, depth, parent) {
  if (n.text != null) { const t = textJsx(n.text, scope, parent); return t == null ? null : pad(depth) + t; }
  const at = Object.fromEntries(n.attrs);
  if (n.tag === 'sc-if') {
    const cond = jsExpr(splitInterp(at.value)[1], scope);
    const kids = childrenJsx(n, scope, depth + 2, parent);
    if (!kids.length) return null;
    return `${pad(depth)}{${cond} ? (\n${pad(depth + 1)}<>\n${kids.join('\n')}\n${pad(depth + 1)}</>\n${pad(depth)}) : null}`;
  }
  if (n.tag === 'sc-for') {
    const list = jsExpr(splitInterp(at.list)[1], scope); const as = at.as || 'item';
    const sub = new Set(scope); sub.add(as);
    const kids = childrenJsx(n, sub, depth + 2, parent);
    return `${pad(depth)}{L(${list}).map((${as}, $i) => (\n${pad(depth + 1)}<Fragment key={$i}>\n${kids.join('\n')}\n${pad(depth + 1)}</Fragment>\n${pad(depth)}))}`;
  }
  const attrs = attrsJsx(n, scope);
  const open = `<${n.tag}${attrs.length ? ' ' + attrs.join(' ') : ''}`;
  if (VOID.has(n.tag)) return `${pad(depth)}${open} />`;
  const kids = childrenJsx(n, scope, depth + 1, n);
  if (!kids.length) return `${pad(depth)}${open}></${n.tag}>`;
  const inline = kids.length <= 3 && kids.every((k) => !k.includes('\n')) && kids.join('').length < 160;
  if (inline) return `${pad(depth)}${open}>${kids.map((k) => k.trim()).join('')}</${n.tag}>`;
  return `${pad(depth)}${open}>\n${kids.join('\n')}\n${pad(depth)}</${n.tag}>`;
}

// ───────── 5. 조립 ─────────
let tpl = fs.readFileSync(SRC_TPL, 'utf8').replace(/^<!--[\s\S]*?-->\s*/, '').replace(/<\/x-dc>\s*$/, '');
const tree = parse(tpl);
const roots = tree.children.filter((c) => c.text == null || c.text.trim());
if (roots.length !== 1) throw new Error('최상위 요소가 하나가 아님: ' + roots.length);
const jsx = nodeJsx(roots[0], new Set(), 3, tree);

const logic = fs.readFileSync(SRC_LOGIC, 'utf8').split('\n');
const start = logic.findIndex((l) => l.trim() === 'logRef = React.createRef();');
let end = logic.length - 1; while (logic[end].trim() !== '}') end--;
let body = logic.slice(start, end).join('\n');
// 바깥 기능 연결 (MIGRATION.md 5절): PeerJS는 npm 모듈, 그림 경로는 asset()
body = body.replace(/window\.Peer\b/g, 'Peer').replace(/window\.__res\(/g, 'res(');
const statics = ['ORGS', 'CONCEPTS', 'SCORING', 'QUESTIONS', 'STEPS', 'EXCHANGES', 'THREADS', 'MEMBERS', 'ABSORB',
  'KING_MOD', 'KING_WEAK', 'KING_R1', 'KING_R3', 'MODERN', 'GOALQ', 'EDICT'];

const out = `// ─────────────────────────────────────────────────────────────
// 조선 어전회의 — 게임 본체 (React 클래스 컴포넌트)
// scripts/port-from-source.mjs 가 source/logic.js + source/template.html 에서 생성한 뒤 손으로 다듬는 파일.
// 원본 로직(메서드 이름·state 모양)은 그대로 두었다. 원격 모둠 메시지 형식과 채점 결과가 원본과 같아야 한다.
// 게임 데이터는 ./data.js, 교사용 설정값은 ./config.js 에서 고친다.
// ─────────────────────────────────────────────────────────────
import React, { Fragment } from 'react';
import Peer from 'peerjs';
import * as D from './data.js';
import { CONFIG } from './config.js';
import { asset } from '../lib/asset.js';
import { I, L, S } from '../lib/tpl.jsx';
import './hover.css';

// 원본의 window.__res(키, 기본 경로) 대신: public/ 아래 그림 경로를 배포 경로에 맞춘다.
const res = (_key, fallback) => asset(fallback);

export default class Game extends React.Component {
  static defaultProps = CONFIG;
${statics.map((k) => `  static ${k} = D.${k};`).join('\n')}

${body}

  render() {
    const R = { ...this.props, ...this.renderVals() };
    return (
${jsx}
    );
  }
}
`;
fs.writeFileSync(OUT, out);
fs.writeFileSync(OUT_CSS, `/* 원본 템플릿의 style-hover 등(의사 클래스) — scripts/port-from-source.mjs 가 생성 */\n` +
  [...hoverClasses.values()].map(({ cls, pseudo, css }) => `.${cls}:${pseudo}{${css.split(';').filter((d) => d.trim()).map((d) => d.trim() + ' !important').join(';')}}`).join('\n') + '\n');
console.log(`생성: ${path.relative(root, OUT)} (${out.split('\n').length}줄), ${path.relative(root, OUT_CSS)}`);
