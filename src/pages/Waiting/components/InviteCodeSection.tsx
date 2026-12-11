import { getInviteLink } from '@/hooks/useOpenLeagueEntry';
import { notify } from '@/libs/notify';

interface InviteCodeSectionProps {
  inviteCode: string;
}

const copyText = async (text: string, successMessage: string) => {
  try {
    await navigator.clipboard.writeText(text);
    notify.success(successMessage);
  } catch {
    notify.requestFailed('복사');
  }
};

// 초대 코드 + 복사 (대기실 2, 2-1). 초대 문구 없이 코드만 복사한다
// 초대 링크도 문구 없이 링크만 복사한다. 버튼 자리·모양은 시안이 없어 임시
function InviteCodeSection({ inviteCode }: InviteCodeSectionProps) {
  return (
    <section className="flex flex-col gap-4 px-6 pt-5 pb-4">
      <h2 className="text-title3 text-grey-8">초대 코드</h2>
      <div className="flex items-center justify-between gap-2.5 rounded-xl border border-grey-2 bg-white p-3.5">
        <span className="text-heading1 text-ns-blue">{inviteCode}</span>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            className="flex h-9 items-center justify-center rounded-md border border-ns-blue bg-white px-3 text-button2 text-ns-blue"
            onClick={() => copyText(getInviteLink(inviteCode), '링크가 복사되었어요.')}
          >
            초대 링크
          </button>
          <button
            type="button"
            className="flex h-9 items-center justify-center rounded-md bg-ns-blue px-3 text-button2 text-white"
            onClick={() => copyText(inviteCode, '코드가 복사되었어요.')}
          >
            복사
          </button>
        </div>
      </div>
    </section>
  );
}

export default InviteCodeSection;
