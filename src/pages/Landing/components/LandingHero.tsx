import LandingCtaButton from './LandingCtaButton';
import PostSample from './PostSample';

// 카드 오른쪽 위 파란 선 셋 (시안 좌표를 카드 영역 오른쪽 위 기준으로 옮김)
const ACCENT_LINES = [
  'left-[calc(100%-16.7px)] top-[-17.6px] w-[17.1px] -rotate-61',
  'left-[calc(100%-2.7px)] top-[-8.5px] w-[25.7px] -rotate-35',
  'left-[calc(100%+7.6px)] top-[6.3px] w-[16.7px] -rotate-6',
];

// 히어로 (시안 768:8201)
function LandingHero({ onStartClick }: { onStartClick: () => void }) {
  return (
    <section className="flex flex-col items-center bg-[linear-gradient(180deg,#f4fbff_0%,#ecf9ff_43%,#e0f6ff_90.865%,#fff_100%)] px-5 pt-10 pb-8">
      <div className="flex w-full flex-col items-center gap-3.5">
        <div className="flex w-full flex-col items-center gap-6">
          <div className="flex w-full flex-col gap-2 text-center">
            <h1 className="py-0.75 text-[36px] leading-11 font-bold tracking-[-0.08em] text-[#101c2c]">
              나를 <em className="text-[#008ecf] not-italic">상장</em>하고
              <br />내 일상은 <em className="text-[#008ecf] not-italic">뉴스</em>가 된다
            </h1>
            <p className="text-title2-5 text-[#40556b]">
              AI가 쓴 기사에 따라 내 주가가 오르내려요.
              <br />
              일주일 동안 서로의 주식을 사고팔아 보세요.
            </p>
          </div>
          <LandingCtaButton variant="blue" className="w-full" onClick={onStartClick}>
            시작하기
          </LandingCtaButton>
        </div>
        <div className="pt-2.25 pb-2.75">
          <div className="relative w-[339.5px] max-w-full">
            <div className="-rotate-[2.8deg] rounded-[20px] bg-white px-1.25 pt-1.25 pb-1.5 shadow-[0_22px_46px_-12px_#12496f36,0_4px_14px_0_#3763820d]">
              <PostSample hasImage />
            </div>
            {ACCENT_LINES.map((className) => (
              <span
                key={className}
                aria-hidden
                className={`absolute h-[3.85px] -translate-1/2 rounded-full bg-[#18affc] ${className}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default LandingHero;
