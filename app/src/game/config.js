// 교사용 설정값 — 원본 아티팩트의 편집 패널(props) 기본값.
// section: 진행 / 제한 시간 / 원격 모둠 / 배경음악
export const CONFIG = {
  aiSpeed: "보통",  // [진행] 선택: 느리게 / 보통 / 빠르게
  abolishCount: 3,  // [진행] 1~5곳
  maxSpeeches: 2,  // [진행] 1~5회
  councilMax: 2,  // [진행] 0~5회
  councilSeconds: 90,  // [진행] 15~300초
  prepMinutes: 10,  // [제한 시간] 3~30분
  r1Minutes: 6,  // [제한 시간] 1~20분
  r2Minutes: 8,  // [제한 시간] 1~30분
  r3Minutes: 3,  // [제한 시간] 1~20분
  joinUrl: "https://wjvalor02-tech.github.io/joseon-debate-join/",  // [원격 모둠] 
  bgmVolume: 0.5,  // [배경음악] 0~1
  bgmUrl: "",  // [배경음악] 
};

// 원본 편집 패널의 메타데이터(설정 화면을 만들 때 사용)
export const CONFIG_SCHEMA = {
  "aiSpeed": {
    "editor": "enum",
    "options": [
      "느리게",
      "보통",
      "빠르게"
    ],
    "default": "보통",
    "tsType": "string",
    "section": "진행"
  },
  "abolishCount": {
    "editor": "int",
    "default": 3,
    "min": 1,
    "max": 5,
    "unit": "곳",
    "tsType": "number",
    "section": "진행"
  },
  "maxSpeeches": {
    "editor": "int",
    "default": 2,
    "min": 1,
    "max": 5,
    "unit": "회",
    "tsType": "number",
    "section": "진행"
  },
  "councilMax": {
    "editor": "int",
    "default": 2,
    "min": 0,
    "max": 5,
    "unit": "회",
    "tsType": "number",
    "section": "진행"
  },
  "councilSeconds": {
    "editor": "int",
    "default": 90,
    "min": 15,
    "max": 300,
    "unit": "초",
    "tsType": "number",
    "section": "진행"
  },
  "prepMinutes": {
    "editor": "int",
    "default": 10,
    "min": 3,
    "max": 30,
    "unit": "분",
    "tsType": "number",
    "section": "제한 시간"
  },
  "r1Minutes": {
    "editor": "int",
    "default": 6,
    "min": 1,
    "max": 20,
    "unit": "분",
    "tsType": "number",
    "section": "제한 시간"
  },
  "r2Minutes": {
    "editor": "int",
    "default": 8,
    "min": 1,
    "max": 30,
    "unit": "분",
    "tsType": "number",
    "section": "제한 시간"
  },
  "r3Minutes": {
    "editor": "int",
    "default": 3,
    "min": 1,
    "max": 20,
    "unit": "분",
    "tsType": "number",
    "section": "제한 시간"
  },
  "joinUrl": {
    "editor": "text",
    "default": "https://wjvalor02-tech.github.io/joseon-debate-join/",
    "tsType": "string",
    "section": "원격 모둠"
  },
  "bgmVolume": {
    "editor": "range",
    "default": 0.5,
    "min": 0,
    "max": 1,
    "step": 0.05,
    "tsType": "number",
    "section": "배경음악"
  },
  "bgmUrl": {
    "editor": "text",
    "default": "",
    "tsType": "string",
    "section": "배경음악"
  }
};
