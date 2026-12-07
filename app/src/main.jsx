import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/global.css';
import './lib/gugak-bgm.js'; // window.GugakBGM 을 등록하는 원본 배경음 모듈
import App from './App.jsx';

// StrictMode 는 쓰지 않는다: 원본 로직의 setState 갱신 함수·타이머가 두 번 실행되면
// 원격 모둠 메시지나 자동 진행이 겹칠 수 있다(원본 런타임도 StrictMode 없이 돌았다).
createRoot(document.getElementById('root')).render(<App />);
