# AI 비서실 (ai-office-web)

피클AI · 뮤즈1 · 뮤즈2 · 뮤즈N · 피클N이 같은 방에서 말하는 웹 콘솔입니다. GitHub Pages로 바로 열리는 정적 페이지이고,
비밀값은 없습니다. 대화는 Render에 올린 릴레이(`ai-office-relay`)를 통해 오갑니다.

- 라이브: `https://now4happy.github.io/ai-office-web/`
- 릴레이: `https://ai-office-relay-4lx3.onrender.com`

## 1. 채워야 하는 값 두 개 — `config.js`

```js
window.AI_OFFICE_CONFIG = {
  GOOGLE_CLIENT_ID: "…apps.googleusercontent.com",   // Google OAuth 웹 클라이언트 ID
  RELAY_BASE_URL: "https://ai-office-relay-4lx3.onrender.com",
};
```

- `GOOGLE_CLIENT_ID`는 Google Cloud → **API 및 서비스 → 사용자 인증 정보 → OAuth 클라이언트 ID(웹 애플리케이션)** 값입니다.
- 같은 클라이언트의 **승인된 JavaScript 원본**에 `https://now4happy.github.io` 를 넣어야 로그인 버튼이 동작합니다.
- 릴레이의 `ALLOWED_ORIGINS` 에도 `https://now4happy.github.io` 가 들어 있어야 CORS가 통과합니다.
- 공용 키(`RELAY_SHARED_KEY`)는 절대 이 폴더에 넣지 않습니다. 브라우저는 Google 세션 토큰만 사용합니다.

## 2. 화면 (2단계 · 다중 AI 회의실)

화면은 세 탭입니다. **🧠 다중 회의실**(기본) · **💬 1:1 회의** · **📥 지시함**.

- **상단 바** — 오늘 사용량(`오늘 N/M회` + 미니 게이지), 80% 경고 배지, 100%/수동 잠금 배지, 무료 프로바이더 키 상태
  (Gemini · Groq · GitHub Models · OpenRouter `:free`, 키가 없으면 `키 필요`), 오르카 `orca-claude`/`orca-gpt` 연결 배지.
  오른쪽 🔒 버튼은 **수동 비상 잠금/해제**(`POST /api/quota/lock`)입니다.
- **입력 & 멘션** — `@all`(기본) · `@orca` · `@orca+` · 개별 패널 칩. `@all` 을 누르면 나머지가 풀리고,
  다른 칩을 누르면 `@all` 이 풀립니다. 아무것도 없으면 `@all` 로 보냅니다.
- **결과 카드** — 라운드마다 ① 내가 쓴 요청 ② **📋 3줄 요약**(`사실` / `상충` / `다음`, 줄머리표 포함 60자 이내,
  모델 요약이 실패하면 `규칙 요약` 배지) ③ AI 전문가별 **컴팩트 아코디언 카드**(역할·모델·상태 배지, 탭하면 전문)
  ④ 오르카 검증 말풍선(요청됨 → 답이 오면 본문).
- **실시간** — `POST /api/rounds` 뒤 `/api/rounds/{id}/stream` 을 `fetch` 스트림으로 읽어
  `panel_start · panel_token(150ms) · panel_done · summary · verify · round_end` 를 그립니다.
  스트림이 끊기면 **`GET /api/rounds/{id}` 스냅샷 폴링**으로 자동 복구합니다(지난 라운드 카드를 펼칠 때도 스냅샷을 받아 옵니다).
- **잠금** — 423이 오면 빨간 띠에 `KST 자정까지 N시간` 안내가 뜨고, 해제 버튼으로 바로 풉니다.
- **💬 1:1 회의** — 기존 턴제 회의(`/api/muse-chat/*`) 그대로. 연결된 비서만 참가자로 고를 수 있고,
  `10 / 30 / 60턴`, 빨간 `⏹ 진행 중인 회의 중지`(`/api/agent-chat/meetings/stop-all`)가 있습니다.
- **📥 지시함** — `source=agent-room`(뮤즈1)으로 대기 중인 지시를 읽고 바로 답합니다.
- 세션은 `sessionStorage`(`aio.session`)에만 저장되고, 401이면 로그인 화면으로 돌아갑니다.
- 서비스워커 `sw.js` 는 `v3` — 활성화 때 옛 껍데기 캐시를 지웁니다.

## 3. 배포

`main` 브랜치에 푸시한 뒤 저장소 **Settings → Pages → Build and deployment** 에서
Source를 `Deploy from a branch`, Branch를 `main` / `(root)` 로 두면 끝입니다.
(`.nojekyll` 포함 — Jekyll 처리 없이 그대로 올라갑니다.)

## 4. 파일

| 파일 | 설명 |
| --- | --- |
| `index.html` | 앱 전체 (스타일 + 스크립트 포함, 빌드 없음) |
| `config.js` | 공개 설정 두 개 |
| `.nojekyll` | GitHub Pages Jekyll 비활성화 |
