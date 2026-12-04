import rankingMascot from '@/assets/images/ranking-mascot.png';

// TODO: 일일 랭킹 API를 붙이면 첫 순위 공개 전에만 이 안내를 보여 준다
function RankingPage() {
  return (
    <main className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4.5 overflow-y-auto pt-2 pb-8 text-center text-grey-7">
      <img src={rankingMascot} alt="" className="h-40.25 w-37.5 shrink-0 object-contain" />
      <div className="flex flex-col gap-2">
        <p className="text-heading3">지금 나는 리그 몇 위일까요?</p>
        <p className="text-body1-5">
          매일의 자산 순위로 승부의 흐름을 살펴보세요.
          <br />첫 순위는 다음 거래일 오전 9시에 공개돼요.
        </p>
      </div>
    </main>
  );
}

export default RankingPage;
