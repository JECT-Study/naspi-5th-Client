import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { userQueries } from '@/apis/domains/user/user.queries';
import ErrorPage from '@/components/status/ErrorPage';
import { isInviteLinkPath } from '@/hooks/useOpenLeagueEntry';
import GameSteps from './components/GameSteps';
import LandingFaq from './components/LandingFaq';
import LandingHeader from './components/LandingHeader';
import LandingHero from './components/LandingHero';
import LandingJoin from './components/LandingJoin';
import LoginModal from './components/LoginModal';
import { SampleReactionContext, type SampleReaction } from './components/sampleReaction';
import { isSessionEndedError } from '@/libs/apiError';
import {
  clearLoginReturnPath,
  readLoginReturnPath,
  type LandingState,
} from '@/libs/loginReturnPath';

type LandingModal = 'login' | 'relogin' | 'failure';

const LOGIN_FAILURE_PATH = '/login-failure';
const GAME_ID = 'landing-game';
const FAQ_ID = 'landing-faq';

const getInitialModal = (pathname: string, state: LandingState | null): LandingModal | null => {
  if (pathname === LOGIN_FAILURE_PATH) return 'failure';
  if (state?.isSessionExpired) return 'relogin';
  // 초대 링크로 온 사람은 들어가려는 곳이 분명하니 로그인 모달을 바로 띄운다
  if (state?.returnPath && isInviteLinkPath(state.returnPath)) return 'login';
  return null;
};

// 랜딩 (/, /login-failure)
// - 이미 로그인돼 있으면 돌아갈 주소(없으면 메인)로 보낸다. 카카오 로그인 후 백엔드가 여기(/)로 보내므로 로그인 후 이동도 이것이다
// - '시작하기' 버튼들(상단·히어로·하단) → 로그인 모달(공통 2) → 로그인하면 메인
//   (로그인 가드가 보낸 경우는 들어오려던 주소로)
// - 로그인 전에 초대 링크로 오면 로그인 모달을 바로 띄운다 → 로그인하면 그 링크 (닫아도 어느 버튼으로 로그인하든 링크로)
// - 세션 만료로 온 경우 재로그인 모달(공통 2-2)을 바로 띄운다 → 로그인하면 보던 화면
//   재로그인 모달을 닫으면 보던 주소는 버리고, 그 뒤 '시작하기'로 로그인하면 메인
// - 카카오 로그인에 실패하면 백엔드가 /login-failure 로 보낸다 → 로그인 실패 안내(공통 2-1)
//   다시 시도하면 처음 로그인할 때 저장한 돌아갈 주소를 그대로 쓴다. 닫으면 / 로
// - 로그인 확인이 서버 오류 등으로 실패하면 로그인 여부를 알 수 없어 [공통 오류] 페이지 (공통 7)
//   '메인 페이지로 이동'을 누르면 메인의 로그인 가드가 다시 확인한다 (실패한 조회는 새 화면이 열릴 때 다시 한다)
function LandingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const me = useQuery(userQueries.me());
  const landingState = location.state as LandingState | null;
  const [modal, setModal] = useState(() => getInitialModal(location.pathname, landingState));
  const scrollRef = useRef<HTMLDivElement>(null);
  // 예시 공시의 내 반응. 시안처럼 악재를 누른 상태로 시작 (사용자 결정 12/30)
  const [sampleReaction, setSampleReaction] = useState<SampleReaction>('BEARISH');

  // 돌아갈 주소로 보냈으면 지운다. 다음 로그인 때 예전 주소로 가지 않게
  useEffect(() => {
    if (me.isSuccess) clearLoginReturnPath();
  }, [me.isSuccess]);

  // 로그인 확인 중에는 아무것도 그리지 않는다. 로그인한 사용자에게 랜딩이 잠깐 보였다가 메인으로 바뀌지 않게
  if (me.isPending) return null;
  if (me.isSuccess) return <Navigate to={readLoginReturnPath() ?? '/leagues'} replace />;
  if (me.isError && !isSessionEndedError(me.error)) return <ErrorPage />;

  // 재로그인·실패 안내를 닫으면 / 로 바꾼다. 넘겨받은 주소를 버리고, 새로고침해도 다시 뜨지 않게 한다
  const closeToLanding = () => {
    setModal(null);
    navigate('/', { replace: true, state: null });
  };

  const openLogin = () => setModal('login');

  return (
    <>
      <LandingHeader
        onLogoClick={() => scrollRef.current?.scrollTo({ top: 0 })}
        onGameClick={() => document.getElementById(GAME_ID)?.scrollIntoView()}
        onFaqClick={() => document.getElementById(FAQ_ID)?.scrollIntoView()}
        onStartClick={openLogin}
      />
      <div
        ref={scrollRef}
        data-landing-scroll
        className="min-h-0 flex-1 overflow-y-auto scroll-smooth motion-reduce:scroll-auto"
      >
        <SampleReactionContext value={{ reaction: sampleReaction, setReaction: setSampleReaction }}>
          <main>
            <LandingHero onStartClick={openLogin} />
            <GameSteps id={GAME_ID} scrollRootRef={scrollRef} />
            <LandingFaq id={FAQ_ID} />
            <LandingJoin onStartClick={openLogin} />
          </main>
        </SampleReactionContext>
      </div>
      {modal === 'login' && (
        <LoginModal
          variant="login"
          // 로그인 가드가 보낸 경우에만 들어오려던 주소가 있다
          returnPath={landingState?.isSessionExpired ? undefined : landingState?.returnPath}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'relogin' && (
        <LoginModal
          variant="expired"
          returnPath={landingState?.returnPath}
          onClose={closeToLanding}
        />
      )}
      {modal === 'failure' && (
        <LoginModal
          variant="login"
          hasError
          returnPath={readLoginReturnPath() ?? undefined}
          onClose={closeToLanding}
        />
      )}
    </>
  );
}

export default LandingPage;
