# 이식 계획: Claude Design 아티팩트 → Vite + React 웹앱

> **진행 상황 (2026-12-07)** — 6절의 1~4단계와 5단계 일부 완료.
> - `app/src/game/Game.jsx`: logic.js 메서드를 그대로 옮긴 클래스 + template.html 전체(7개 화면, 창 5개)를 JSX로 옮긴 `render()`.
>   `app/scripts/port-from-source.mjs` 가 3절 대응표를 기계적으로 적용해 생성했다.
> - 원본 런타임과 같게 그리려고 `{{ 값 }}` 은 `I()` 로 `<span class="sc-interp">` 에 감싸고, `style-hover` 는 `hover.css` 클래스로 옮겼다.
> - 검증: 같은 난수 씨앗으로 원본(5174)과 새 구현(5173)을 처음부터 결과 화면까지 똑같이 진행해
>   **화면마다 DOM(태그·인라인 스타일·글자) 해시가 일치**하고, 토론 기록 90줄·채점 이벤트·판정 결과·대본 생성이 원본과 같음을 확인했다.
>   미리보기 창·기구 상세 창·개념 검색·퀴즈·예시 답안도 일치.
> - `window.Peer` → `import Peer from 'peerjs'` 교체 완료. 모둠 모드에서 참여 코드 발급·PeerJS 서버 연결 확인(학생 휴대폰 접속 시험은 아직).
> - StrictMode 는 끔(원본 로직의 setState 갱신 함수·타이머가 두 번 실행되지 않게).
> - 남은 일: 휴대폰 2대로 원격 모둠 시험, 의정(자문)·비밀 어명 창을 실제 흐름에서 확인, 좁은 화면(820px 미만) 비교, GitHub Pages 배포, (선택) 화면별 컴포넌트 분리.

## 1. 원본은 어떻게 생겼나

원본 `Joseon Council Game Implementation.html`(10MB)은 Claude Design이 만든 **번들 파일**이다.
안에 압축되어 있던 것을 풀면 다음과 같다.

| 구성 | 원본에서의 정체 | 이 프로젝트에서의 위치 |
|---|---|---|
| 화면 마크업 (743줄) | Claude Design 템플릿 문법(`sc-if`, `sc-for`, `{{ }}`) | `source/template.html` |
| 게임 로직 (1,195줄) | `class Component extends DCLogic` | `source/logic.js` |
| 게임 데이터 16종 | 위 클래스의 `static` 필드 | `app/src/game/data.js` ✅ 이식 완료(원본과 100% 일치 검증) |
| 교사용 설정값 | 편집 패널 props (`data-props`) | `source/props.json` → `app/src/game/config.js` ✅ |
| 전역 스타일·애니메이션 | `<style>` | `app/src/styles/global.css` ✅ |
| 글꼴 (Noto Serif KR, Song Myung) | woff2 조각 337개 | `app/public/fonts/` + `app/src/styles/fonts.css` ✅ (인터넷 없이도 동작) |
| 그림 23장 | 기구 초상 `off-*`, 얼굴 `av-*`, 근정전 배경, 연산군 | `app/public/art/` ✅ |
| 국악풍 배경음 | `window.GugakBGM` (Web Audio 합성) | `app/src/lib/gugak-bgm.js` ✅ |
| 원격 모둠 연결 | PeerJS 1.5.4 (`window.Peer`) | npm `peerjs@1.5.4` (설치만 됨) |
| 실행 엔진 | dc-runtime (Claude Design 전용) | 이식 후 필요 없음. `reference/vendor/`에만 남김 |

`reference/` 는 위 파일들을 원래 경로로 되돌려 놓은 **원본 그대로의 실행본**이다. `npm run reference` 로 띄워 새 구현과 나란히 비교한다.

## 2. 핵심 전략: 클래스를 그대로 React 클래스 컴포넌트로

원본 로직은 이미 React 방식이다. `DCLogic`이 제공하던 것은 `this.state`, `this.setState`, `this.props`, `this.forceUpdate`, `componentDidMount/WillUnmount` 뿐이고, 이건 전부 `React.Component`에 그대로 있다.

그래서 1차 이식은 **거의 기계적으로** 할 수 있다.

```jsx
// app/src/game/Game.jsx
import React from 'react';
import * as D from './data.js';
import { CONFIG } from './config.js';

export default class Game extends React.Component {
  static defaultProps = CONFIG;          // this.props.prepMinutes 등이 그대로 동작
  // static 데이터 → C.ORGS 처럼 쓰던 곳이 있으므로 정적 필드로 연결
  static ORGS = D.ORGS; static CONCEPTS = D.CONCEPTS; /* … 16종 모두 */
  logRef = React.createRef();
  state = this.fresh();
  // … source/logic.js 의 메서드를 그대로 붙여 넣기 (fresh ~ renderVals) …
  render() {
    const v = this.renderVals();
    return (/* source/template.html 을 JSX로 옮긴 것, {{ x }} → {v.x} */);
  }
}
```

화면이 원본과 똑같이 돌아가는 것을 확인한 **다음에** 필요하면 화면별 컴포넌트·hooks로 나눈다. 처음부터 다시 짜지 않는다.

## 3. 템플릿 문법 → JSX 대응표

| 원본 (source/template.html) | JSX |
|---|---|
| `{{ timerText }}` | `{v.timerText}` |
| `<sc-if value="{{ isPrep }}"> … </sc-if>` | `{v.isPrep && (<> … </>)}` |
| `<sc-for list="{{ steps }}" as="st"> … {{ st.label }} … </sc-for>` | `{v.steps.map((st, i) => <Fragment key={i}> … {st.label} … </Fragment>)}` |
| `sc-camel-on-click="{{ go }}"` | `onClick={v.go}` |
| `sc-camel-on-change="{{ setX }}"` | `onChange={v.setX}` (원본 핸들러가 이벤트를 받는지 값만 받는지 확인) |
| `disabled="{{ st.disabled }}"` | `disabled={st.disabled}` |
| `style="padding:8px 14px;border:1px solid {{ st.bd }}"` | `style={{ padding: '8px 14px', border: \`1px solid ${st.bd}\` }}` |
| `hint-placeholder-val`, `hint-placeholder-count` | **삭제** (Claude Design 편집기용 힌트) |
| `src="art/off-x.jpg"` / `window.__res('off-x', …)` | `officePortrait('x')` 등 (`app/src/lib/asset.js`) |
| `class="…"` (있다면) | `className="…"` |
| `<div id="__claude_design_branding">…` | **옮기지 않음** (Claude Design 배지) |

인라인 style 문자열이 아주 많다(544개 바인딩). 스타일 문자열 → 객체 변환은 손으로 하지 말고 작은 변환 스크립트로 먼저 돌린 뒤 사람이 확인한다.

## 4. 화면 지도 (source/template.html 줄 번호)

| 줄 | 조건 | 화면 |
|---|---|---|
| 1–24 | 항상 | 머리글(배경음·음성·새 게임 버튼), 7단계 표시 ✅ 스캐폴드에 있음 |
| 25–61 | `isStart` | 1 시작 — 근정전 배경, 싱글/모둠 모드, 미리보기 |
| 62–96 | `isIntro` | 2 상황 소개 — 어명, 과제와 승패 규칙 |
| 97–187 | `isSelect` | 3 기구 선택 — 10개 기구 카드, 모둠 참여 코드·QR |
| 188–302 | `isPrep` | 4 토론 준비 — 탭 A~D, 5문항 답안, 제한 시간 |
| 303–465 | `isDebate` | 5 본 토론 — 진언→논박→결언, 로그, 의정(자문) |
| 466–536 | `isVerdict` | 6 연산군의 판정 — 권점부, 교지 |
| 537–651 | `isResult` | 7 결과·학습 정리 — 퀴즈, 서술형, 성찰 |
| 652–681 | `previewOpen` | 정치기구·개념 미리보기 창 |
| 682–696 | `modalOpen` | 기구 상세 창 |
| 697–716 | `councilOpen` | 의정(자문) 창 |
| 717–727 | `missionModal` | 비밀 어명 창 |
| 728–743 | `confirmOpen` | 새 게임 확인 창 |

## 5. 원본이 기대던 바깥 기능 (꼭 확인할 것)

1. **AI 자문 `window.claude.complete`** (logic.js 496–514줄)
   Claude 안에서만 있는 기능이다. 일반 웹에서는 없으므로 원본 코드가 자동으로 **규칙 기반 답변(`councilRule`)** 으로 넘어간다. 게임은 그대로 돌아간다.
   AI 답변을 되살리려면 API 키를 숨겨 두는 작은 서버(예: Cloudflare Workers, Vercel Functions)가 필요하다. **API 키를 브라우저 코드에 넣으면 안 된다.** → 이식이 끝난 뒤 선택 과제.
2. **원격 모둠 (PeerJS)** — 교사 화면이 `joseon-eojeon-<6자리 코드>` 로 PeerJS 공용 서버에 접속하고, 학생은 `joinUrl`(별도 저장소 `joseon-debate-join`)에서 들어온다.
   주고받는 메시지: 학생→교사 `join / pick / ans / speech / submit / council / ask / endCouncil`, 교사→학생 `view / rejoined / err`. **이 형식을 바꾸면 학생용 참여 페이지도 같이 바꿔야 한다.** `window.Peer` 대신 `import Peer from 'peerjs'` 로 바꾸면 된다.
3. **QR 코드** — `api.qrserver.com` 외부 이미지. 학교망에서 막히면 `qrcode` npm 패키지로 바꾼다.
4. **음성 읽기** — 브라우저 `speechSynthesis` (한국어 목소리). 추가 작업 없음.
5. **배경음** — `window.GugakBGM.start(volume, url)` / `stop()` / `setMode('calm'|'tense'|'solemn')`.
6. **편집 패널에 없는 숨은 설정값** — 로직은 `councilQuestions`(기본 8), `councilAI`(false면 AI 끔), `goalQuestion`(기본 1)도 읽는다. `config.js`에 추가할지 결정할 것.

## 6. 진행 순서 (권장)

1. `Game.jsx` 클래스 만들고 logic.js 메서드 붙여 넣기 → `renderVals()`가 에러 없이 도는지 확인
2. 머리글 + 1 시작 화면을 JSX로 → 원본과 나란히 비교
3. 2 → 3 → 4 → 5 → 6 → 7 순서로 한 화면씩 (화면 하나 = 작업 한 번)
4. 창(모달) 5개
5. `window.Peer` → `peerjs` import, 원격 모둠을 실제 휴대폰 2대로 시험
6. 싱글 모드로 처음부터 끝까지 한 판 → 같은 답안을 넣었을 때 권점·판정이 원본과 같은 방식으로 나오는지 확인 (비밀 어명 등 무작위 요소는 제외)
7. GitHub Pages 배포 (`BASE=/저장소이름/ npm run build`)
8. (선택) 화면별 컴포넌트 분리, AI 자문용 서버, 교사용 설정 화면
