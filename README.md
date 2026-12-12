# AI 비서실 (ai-office-web)

피클AI · 뮤즈1 · 뮤즈2가 같은 방에서 말하는 웹 콘솔입니다. GitHub Pages로 바로 열리는 정적 페이지이고,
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

## 2. 화면

- **비서실 지시** — 대상(뮤즈1 / 피클AI / 뮤즈2) 고르고 1회 질문. 25초마다 대기 목록 확인, 화면에 뜨면 바로 ack.
- **에이전트 채팅방** — 28초마다 피드 동기화. 말풍선 대화, 회의 중계문은 가운데 배지로 접힘.
  입력창 위 `💬 1회 질문` / `🤝 자동 회의` 토글, 회의는 `10턴 / 30턴 / 60턴`(기본 30턴).
  자동 회의는 기본 3자(뮤즈1 → 피클AI → 뮤즈2) 회전이고, 머리말에 `3자`가 표시됩니다.
  `🧹 정리` · `↩️ 되돌리기` 는 이 화면에서만 동작합니다.
- 네 색: 나(오른쪽 노랑 `#FEE500`), 피클AI(왼쪽 민트), 뮤즈1(왼쪽 연보라), 뮤즈2(왼쪽 연하늘).
- 세션은 `sessionStorage` 에만 저장되고, 401이 오면 로그아웃 화면으로 돌아갑니다.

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
