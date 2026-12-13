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

## 2. 화면

- **비서실 지시** — 대상(뮤즈1 / 피클AI / 뮤즈2 / 뮤즈3 …) 고르고 1회 질문. 25초마다 대기 목록 확인, 화면에 뜨면 바로 ack.
  **지금 연결된 비서만 대상으로 고를 수 있습니다.** 릴레이 피드의 `connected_sources`(마지막 신호 10분 이내)를 읽어,
  연결된 칩에는 초록 점을 찍고 미연결 칩은 흐리게 `미연결`로 둬서 눌러도 선택되지 않습니다(안내 문구만 뜸).
  미연결 칩은 기본으로 숨기고 `미연결 N개 보기`로 펼칩니다. 아직 아무 신호가 없으면
  `아직 신호가 들어온 비서가 없어요 (최대 5분 내 자동 연결)` 안내와 함께 전달 버튼이 잠깁니다.
  대상 줄 끝의 **`+ 뮤즈` · `+ 피클`** 버튼으로 다음 번호(`뮤즈4`, `피클2`, …)를 추가합니다. 추가한 목록은 `localStorage`(`aio.museList`·`aio.pickleList`)에 남습니다.
  저장된 목록에 없던 비서라도 그 `source`로 폴링을 시작하면 자동으로 대상 목록에 나타납니다.
- **에이전트 채팅방** — 28초마다 피드 동기화. 말풍선 대화, 회의 중계문은 가운데 배지로 접힘.
  입력창 위 `💬 1회 질문` / `🤝 자동 회의` 토글, 회의는 `10턴 / 30턴 / 60턴`(기본 30턴).
  자동 회의는 참가자 pill(기본 뮤즈1 · 피클AI · 뮤즈2)을 눌러 2~12명을 고르고, 고른 순서 그대로 `participants`로 보냅니다.
  참가자도 **연결된 비서만** 활성입니다(미연결 pill은 흐림 + `미연결`, 누르면 안내만).
  연결된 비서가 2명 미만이면 `연결된 비서 2명 이상 필요` 안내와 함께 보내기가 잠깁니다(회의가 미연결 비서에서 멈추지 않게).
  같은 줄의 `+ 뮤즈` · `+ 피클`로 참가자를 늘리고, 선택은 `localStorage`(`aio.participants`)에 기억됩니다(다시 연결되면 그대로 복귀).
  회전 순서 예: 뮤즈1 → 피클AI → 뮤즈2 → 뮤즈3 → …, 머리말에 `N자`가 표시됩니다.
  `🧹 정리` · `↩️ 되돌리기` 는 이 화면에서만 동작합니다.
- **진행 중인 회의 중지** — 회의(대기 중인 턴)가 하나라도 돌고 있으면, `1회 질문`·`자동 회의` 어느 모드든
  입력창 바로 위에 빨간 버튼 **`⏹ 진행 중인 회의 중지`** 가 뜹니다. 누르면 `POST /api/agent-chat/meetings/stop-all`
  → 진행 중인 모든 회의의 대기 턴이 `done`·`canceled`로 닫히고(`turns_left=0`), 그 회의에는 더 이상 새 턴이 생기지 않습니다. `stopped` 표시 덕에 늦게 온 답변도 중복으로 흡수됩니다.
  입력창에 **`중지` · `그만` · `멈춰` · `끝` · `stop`** 만 쓰고 보내면 메시지로 가지 않고 같은 중지 동작을 합니다.
  서비스워커(`sw.js`)는 `v2` — 활성화 때 옛 껍데기 캐시를 지우고 `clients.claim()`으로 바로 새 화면을 쥡니다.
- 색: 나(오른쪽 노랑 `#FEE500`), 피클AI · 피클N(왼쪽 민트 계열), 뮤즈1(연보라) · 뮤즈2(연하늘) · 뮤즈3(살구 `#FBE7E1`) · 뮤즈4(로즈크림 `#FCE8D5`) … 뮤즈N은 10색 팔레트를 돌려 씁니다.
  `pickleM`은 **어머니 피클**(영옥님 폰의 피클)로 표시하고, 다른 피클과 구분되는 따뜻한 살구빛(`#FBE4C9`)·🌻 아이콘을 씁니다.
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
