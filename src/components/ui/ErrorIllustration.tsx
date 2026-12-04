import errorMascot from '@/assets/images/error-mascot.png';

// 오류 페이지, 조회 실패 안내에만 쓴다. 빈 화면은 MascotIllustration
function ErrorIllustration() {
  return <img src={errorMascot} alt="" className="h-40.25 w-37.5 shrink-0 object-contain" />;
}

export default ErrorIllustration;
