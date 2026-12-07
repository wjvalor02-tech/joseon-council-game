// 원본 템플릿 런타임(dc-runtime)과 똑같이 그리기 위한 작은 도우미.
// Game.jsx 의 JSX 에서 쓴다.

// {{ 값 }} 글자 끼우기: 원본은 값을 <span class="sc-interp"> 로 감쌌다.
// (flex/grid 안에서 글자 덩어리가 나뉘는 방식이 같아야 화면이 똑같다.)
// undefined·null·true/false 는 그리지 않는다.
export function I(v) {
  if (v === undefined || v === null || typeof v === 'boolean') return null;
  if (Array.isArray(v) || (typeof v === 'object' && v.$$typeof)) return v;
  return <span className="sc-interp">{String(v)}</span>;
}

// sc-for: 배열이 아니면 빈 목록
export const L = (list) => (Array.isArray(list) ? list : []);

// 속성·style 안에 끼운 값: 없으면 빈 글자
export const S = (v) => v ?? '';
