// 개발용 가짜 서버(MSW, ?msw=시나리오)가 켜져 있는지. main.tsx가 MSW를 켠 뒤 알려 준다
// 실시간 구독(*.socket.ts)과 봉 조회가 보고, 가짜 서버면 웹소켓 대신 mock 스트림(가짜 시세·호가·봉·알림)을 쓴다

let isEnabled = false;

export const setMockServerEnabled = (enabled: boolean) => {
  isEnabled = enabled;
};

export const isMockServerEnabled = (): boolean => isEnabled;
