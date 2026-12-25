# AI 비서실 (ai-office-web)

여섯 비서(부모님 폰 비서 4 + 웹 채팅 의견용 2)가 한 방에서 답하는 웹 콘솔입니다. GitHub Pages로 바로 열리는 정적 페이지이고, 비밀값은 없습니다.
대화는 Render에 올린 릴레이(`ai-office-relay`)를 통해 오갑니다.

- 라이브: `https://now4happy.github.io/ai-office-web/`
- 릴레이: `https://ai-office-relay-4lx3.onrender.com`

## 1. 채워야 하는 값 두 개 — `config.js`

```js
window.AI_OFFICE_CONFIG = {
  GOOGLE_CLIENT_ID: "…apps.googleusercontent.com",   // Google OAuth 웹 클라이언트 ID
  RELAY_BASE_URL: "https://ai-office-relay-4lx3.onrender.com",
};
```

- 같은 클라이언트의 **승인된 JavaScript 원본**에 `https://now4happy.github.io` 가 들어 있어야 합니다.
- 릴레이의 `ALLOWED_ORIGINS` 에도 `https://now4happy.github.io` 가 들어 있어야 CORS가 통과합니다.
- 공용 키(`RELAY_SHARED_KEY`)는 절대 이 폴더에 넣지 않습니다. 브라우저는 Google 세션 토큰만 사용합니다.

## 2. 화면

한 화면입니다. 탭을 나누지 않았습니다.

- **여섯 비서 (고정)** — 어머니 피클 `pickleM` · 어머니 뮤즈 `muse2` · 아버지 피클 `pickleF` · 아버지 뮤즈 `muse3`,
  그리고 웹 채팅 의견용 두 자리: 클로드 무료1 `claude-free1` · 지피티 무료 `gpt-free`(답은 뮤즈가 각 웹 계정에 물어서 릴레이에 올림).
  오르카 서버 AI 네 자리(`orca-claude` · `orca-gpt` · `orca-google` · `orca-cursor`)는 2026-12-26 사용자 지시("회의에서 오르카쪽은 영원히 빼")로 영구 제외됐습니다. 카드·선택 목록·연결 수에서 빠지고, 지난 회의 기록의 말풍선에만 이름·색이 남습니다.
  내 피클(`pickle`)은 2026-12-19 사용자 요청("회의실에 내 피클은 빼 한도 부족 해")으로, 내 뮤즈(`agent-room`)는 2026-12-17 사용자 요청으로, 클로드 무료2(`claude-free2`, 네이버 계정 자리)는 2026-12-20 정정 지시로 빠졌습니다.
  색은 어머니 피클 주황 · 어머니 뮤즈 분홍 · 아버지 피클 파랑 · 아버지 뮤즈 보라 · 클로드 무료1 호박색 · 지피티 무료 초록.
  최근 15분(릴레이 `connected_window_seconds`) 안에 신호를 보낸 비서는 초록 점 + `연결됨`, 아니면 `신호 없음`. 연결된 비서만 고를 수 있습니다.
  페이지를 처음 열어 첫 응답을 기다리는 동안에는 `연결 확인 중…` 으로 보입니다.
- **고르기** — 비서를 하나 고르면 **1:1 대화**(한 번 질문), 둘 이상 고르면 **함께 회의**.
  함께 회의는 `10턴 / 30턴(기본) / 60턴`을 고르고, 고른 비서들이 그 순서로 돌아가며 답합니다(최대 6명).
  마지막 턴 종합 보고서는 기본이 어머니 피클(`pickleM`)이고, `/api/muse-chat/send` 의 `final_turn_source` 로 바꿀 수 있습니다.
- **입력창** — `⏹ 진행 중인 회의 중지` 버튼이 입력창 위에 뜹니다. 입력창에 `중지`·`그만`·`멈춰`·`끝`·`stop`만 쳐도 멈춥니다.
  중지해도 이미 답한 말풍선은 그대로 남습니다.
- **대화 흐름** — 8초마다 `/api/agent-chat/feed`를 읽어 갱신합니다. 답을 기다리는 턴은 "폴링 대기 중… (1~5분 소요)"로 보이고,
  비서가 답하면 말풍선으로 바뀝니다(최대 15분까지 기다립니다).
- **연결 복구** — 요청은 12초 타임아웃(`AbortController`)이 있고 한 번에 하나만(겹쳐 쌓이지 않게) 보냅니다.
  피드 호출이 실패하면 가벼운 `/api/agent-chat/sources` 로 비서 연결 상태라도 갱신하고(기록만 지연), 둘 다 실패하면
  마지막 상태를 그대로 둔 채 `릴레이 재연결 중` 안내를 띄웁니다(가짜 `0/6`로 바뀌지 않음). 실패 뒤에는 3→6→10→15초로 쉬어 가며 재시도합니다.
  화면이 다시 보일 때(`visibilitychange`·`online`·`pageshow`)는 즉시 한 번 확인합니다.
  조용히 실패를 삼키지 않아서, 서버가 잠들어 있었을 때도 '전부 신호 없음'처럼 보이지 않습니다.
- **파일 첨부** — 입력창 왼쪽 `📎` 로 사진·PDF·문서를 고르면 입력창 위에 파일 칩(이름·크기·`×`)이 붙습니다.
  보낼 때 먼저 릴레이 `POST /api/files` 로 올리고(파일당 10MB, 한 번에 5개), 그 `attachments` 를 담아
  `/api/muse-chat/send` 를 부릅니다. 대화 말풍선에는 이미지면 미리보기, 그 밖에는 이름·크기와 내려받기 링크가 붙습니다.
  글 없이 파일만 보내면 본문이 `📎 파일이름` 으로 채워집니다.
- 세션은 `sessionStorage`(`aio.session`)에만 저장되고, 401이면 로그인 화면으로 돌아갑니다.
- **기록 보존 캐시** — Render 무료 플랜은 `/tmp`에만 저장해 재배포·슬립이면 회의 기록이 사라집니다.
  그래서 피드 항목을 브라우저 `localStorage`(`ai_office_feed_cache_v1`, 최근 200건·본문 20만 자 상한)에도 남기고,
  매 폴링마다 서버 응답과 `id` 기준으로 합쳐(`created_at` 오름차순) 화면에 그립니다.
  서버가 아는 항목은 서버 값이 이기고, 서버가 잊은 항목은 `🗄 보관` 으로 내려 진행 중으로 보이지 않게 합니다
  (답을 못 받은 턴은 "보관된 기록 (답변 없음)"). 진행 중인 회의와 중지 버튼은 서버 `active_meeting_ids` 만 따릅니다.
- 서비스워커 `sw.js` 는 `v15` — 활성화 때 옛 껍데기 캐시를 지웁니다.

## 3. 배포

`main` 브랜치에 푸시한 뒤 저장소 **Settings → Pages → Build and deployment** 에서
Source를 `Deploy from a branch`, Branch를 `main` / `(root)` 로 두면 끝입니다.
(`.nojekyll` 포함 — Jekyll 처리 없이 그대로 올라갑니다.)

## 4. 파일

| 파일 | 설명 |
| --- | --- |
| `index.html` | 앱 전체 (스타일 + 스크립트 포함, 빌드 없음) |
| `config.js` | 공개 설정 두 개 |
| `sw.js` | 서비스워커 (네트워크 우선, `v15`) |
| `manifest.webmanifest` | PWA 매니페스트 |
| `.nojekyll` | GitHub Pages Jekyll 비활성화 |

## 5. 미니앱

`mini-apps/ai-office/index.html` 은 이 `index.html` 에서 `python3 mini-apps/ai-office/build_page.py` 로 만듭니다.
통신 주소만 자기 백엔드(`api/...`)로 바뀝니다.
