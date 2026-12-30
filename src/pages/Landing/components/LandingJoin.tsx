import LandingCtaButton from './LandingCtaButton';

// 하단 시작 영역 (시안 768:8584). 가운데 옅은 파란 빛은 시안의 radial + 가로 마스크를 CSS로 옮김
function LandingJoin({ onStartClick }: { onStartClick: () => void }) {
  return (
    <section className="relative flex flex-col items-center bg-linear-to-b from-white to-sub-blue-1 px-5 pt-16 pb-18">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(70.7%_70.7%_at_50%_50%,rgba(26,168,232,0.45)_9.5667%,rgba(26,168,232,0)_11.231%)] mask-[linear-gradient(90deg,#000,transparent_50%,#000)]"
      />
      <div className="relative flex w-full flex-col items-center gap-6.25">
        <h2 className="text-center text-[32px] leading-[1.3] font-bold tracking-[-0.08em] text-[#101c2c]">
          친구들과
          <br />첫 리그를 열어 보세요
        </h2>
        <LandingCtaButton variant="dark" onClick={onStartClick}>
          나스피 시작하기
        </LandingCtaButton>
      </div>
    </section>
  );
}

export default LandingJoin;
