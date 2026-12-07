// 앱 진입점. 게임 본체는 src/game/Game.jsx (원본 로직·화면을 옮긴 React 클래스 컴포넌트).
// 교사용 설정값은 src/game/config.js 의 CONFIG 가 기본값(Game.defaultProps)으로 들어간다.
import Game from './game/Game.jsx';

export default function App() {
  return <Game />;
}
