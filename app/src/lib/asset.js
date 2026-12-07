// public/ 아래 파일 경로를 base(배포 경로)에 맞춰 만든다.
// 원본의 window.__res('off-uijeongbu', 'art/off-uijeongbu.jpg') 를 대신한다.
export const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export const officePortrait = (id) => asset(`art/off-${id}.jpg`); // 기구 대표 초상 (off-*)
export const avatar = (id) => asset(`art/av-${id || 'king'}.jpg`);  // 토론 로그용 작은 얼굴 (av-*)
export const HALL_BG = asset('art/bg-geunjeongjeon.jpg');           // 근정전 어전 배경
export const YEONSANGUN = asset('art/yeonsangun.jpg');              // 연산군 (판정 화면)
