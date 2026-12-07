# 조선 어전회의 — Claude Code 작업 안내

한국사 수업용 토론 게임. 학생(팀)이 조선 정치기구 하나의 대표가 되어, 재정난을 이유로 기구를 혁파하려는 연산군 앞에서 기구가 왜 필요한지 세 차례 토론한다(진언 → 논박 → 결언). 원본은 Claude Design 아티팩트였고, 지금 **Vite + React 웹앱으로 옮기는 중**이다.

## 폴더

- `app/` — **작업하는 곳.** Vite + React 18 웹앱.
  - `src/game/data.js` — 기구 10개·개념·채점·연산군 대사 등 게임 데이터. 교사가 내용을 고치는 유일한 곳. 원본과 일치 검증됨.
  - `src/game/config.js` — 제한 시간·혁파 수 등 교사용 설정값.
  - `src/lib/asset.js` — 그림 경로 함수(`officePortrait`, `avatar`, `HALL_BG`, `YEONSANGUN`).
  - `src/lib/gugak-bgm.js` — 원본 배경음 모듈(`window.GugakBGM`). 수정하지 않는다.
  - `src/game/Game.jsx` — **게임 본체.** 원본 로직(`source/logic.js`)을 그대로 담은 `React.Component` + 원본 화면을 옮긴 `render()`. 원본과 DOM·채점이 일치함을 검증함(2026-12-07).
  - `src/game/hover.css` — 원본의 `style-hover`(마우스 올림 효과).
  - `src/lib/tpl.jsx` — 원본 템플릿 런타임과 똑같이 그리기 위한 도우미(`I` 글자 끼우기, `L` 목록, `S` 빈 값).
  - `src/App.jsx` — `<Game />` 만 그린다.
  - `scripts/port-from-source.mjs` — Game.jsx 를 처음 만든 변환 스크립트. **다시 돌리면 Game.jsx 를 덮어쓴다.**
- `source/` — 원본에서 꺼낸 **읽기 전용 참고본.** `template.html`(화면), `logic.js`(로직), `props.json`, CSS. 고치지 말 것.
- `reference/` — 원본을 그대로 실행하는 버전. **고치지 말 것.** 새 구현과 비교하는 정답지.
- `docs/MIGRATION.md` — 이식 계획, 템플릿→JSX 대응표, 화면별 줄 번호, 바깥 기능 목록. **작업 전에 읽을 것.**
- `Joseon Council Game Implementation.html` — 원본 번들 파일. 건드리지 않는다.

## 명령 (app/ 안에서)

- `npm install` — 처음 한 번
- `npm run dev` — 새 구현 (http://localhost:5173)
- `npm run reference` — 원본 그대로 (http://localhost:5174)
- `npm run build` — 배포용 빌드. GitHub Pages는 `BASE=/저장소이름/ npm run build`

## 작업 원칙

- 1차 목표는 **원본과 똑같이 동작·보이는 것.** 새 기능이나 디자인 변경은 이식이 끝난 뒤에 한다.
- 원본 로직(`source/logic.js`)은 다시 짜지 말고 `React.Component` 클래스로 옮긴다(MIGRATION.md 2절). 메서드 이름·state 모양을 유지하면 원격 모둠 메시지 형식과 채점 결과가 그대로 유지된다.
- 한 번에 한 화면씩 옮기고, 옮길 때마다 `npm run reference` 와 같은 단계까지 진행해 나란히 비교한다.
- 원격 모둠 메시지 형식(`join/pick/ans/speech/submit/council/ask/endCouncil`, `view/rejoined/err`)은 별도 학생용 페이지(`joseon-debate-join`)와 맞물려 있으므로 바꾸지 않는다.
- 모든 화면 글은 한국어. 왕·신하 대사는 조선 어투 변환(`joseon()`, `say()`)을 거친다.
- 역사 내용(기구 설명·근거)은 교사 검토를 거친 것이다. 문구를 임의로 고치지 말고, 오류로 보이면 알려 준다.
- API 키 같은 비밀값을 브라우저 코드나 저장소에 넣지 않는다.
- 데이터의 `base`(대체가능성 0~10)는 게임용 설정값이지 역사적 우열 판정이 아니다.
