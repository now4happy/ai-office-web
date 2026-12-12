/* AI 비서실 웹 설정 — 비밀값은 절대 넣지 마세요.
 * 여기에는 공개 값 두 개만 들어갑니다.
 *
 *  1) GOOGLE_CLIENT_ID : Google Cloud → OAuth 클라이언트(웹 애플리케이션) ID
 *                        + 승인된 JavaScript 원본에 https://now4happy.github.io 추가
 *  2) RELAY_BASE_URL   : Render 에 만든 릴레이 주소 (지금 값: https://ai-office-relay-4lx3.onrender.com)
 */
window.AI_OFFICE_CONFIG = {
  GOOGLE_CLIENT_ID: "253188292556-29ptjfqesflq8el91oi8k7t6gasbnj3n.apps.googleusercontent.com",
  RELAY_BASE_URL: "https://ai-office-relay-4lx3.onrender.com",
  POLL_INSTRUCTION_MS: 25000,
  POLL_FEED_MS: 28000,
};
