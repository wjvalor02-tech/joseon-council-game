# 조선 어전회의 — 생존의 칼날 위에 선 정치기구

조선 정치기구 토론 게임. Claude Design 아티팩트를 웹앱(Vite + React)으로 옮기는 프로젝트.

## 처음 시작하기

1. Node.js 20 이상 설치 (https://nodejs.org → LTS)
2. 이 폴더에서 터미널을 열고:
   ```
   cd app
   npm install
   npm run dev
   ```
   브라우저에 새 구현이 열린다. 원본 게임은 `npm run reference` 로 따로 띄운다.
3. 같은 폴더(이 README가 있는 곳)에서 Claude Code를 실행한다:
   ```
   claude
   ```
   Claude Code가 `CLAUDE.md`를 읽고 시작한다. 첫 요청 예시:
   > docs/MIGRATION.md 2절대로 Game.jsx 클래스를 만들고, 머리글과 1 시작 화면까지 원본과 똑같이 옮겨 줘.

## 폴더 한눈에

| 폴더 | 내용 |
|---|---|
| `app/` | 새 웹앱 (여기서 작업) |
| `source/` | 원본에서 꺼낸 화면·로직 (참고용, 수정 금지) |
| `reference/` | 원본 그대로 실행되는 버전 (비교용, 수정 금지) |
| `docs/MIGRATION.md` | 이식 계획과 화면 지도 |

## 수업 내용 고치기

기구 설명·근거·연산군 대사는 `app/src/game/data.js`, 제한 시간·혁파할 기구 수는 `app/src/game/config.js` 에 있다.

## 배포 (GitHub Pages)

`main` 브랜치에 올리면 `.github/workflows/deploy.yml` 이 `app/` 을 빌드해 자동으로 게시한다.
주소는 `https://<계정>.github.io/<저장소이름>/`.
처음 한 번만 저장소 **Settings → Pages → Build and deployment → Source** 를 **GitHub Actions** 로 바꾼다.

학생용 참여 페이지는 별도 저장소(`joseon-debate-join`)에 있다. 그 주소는 `app/src/game/config.js` 의 `joinUrl` 에 들어 있다.
