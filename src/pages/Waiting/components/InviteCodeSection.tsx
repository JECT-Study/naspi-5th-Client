import { useState } from 'react';
import { getInviteLink } from '@/hooks/useOpenLeagueEntry';
import Skeleton from '@/components/ui/Skeleton';
import { CopyIcon } from '@/components/ui/icons';
import { notify } from '@/libs/notify';
import InviteQrModal from './InviteQrModal';

interface InviteCodeSectionProps {
  /** undefined면 불러오는 중 */
  inviteCode: string | undefined;
  /** QR 모달 제목 */
  roomName: string | undefined;
}

const copyText = async (text: string, successMessage: string) => {
  try {
    await navigator.clipboard.writeText(text);
    notify.success(successMessage);
  } catch {
    notify.requestFailed('복사');
  }
};

// 초대 코드 + 코드 복사 아이콘, 초대 QR·초대 링크 버튼 (대기실 2, 2-1). 초대 문구 없이 코드·링크만 복사한다
function InviteCodeSection({ inviteCode, roomName }: InviteCodeSectionProps) {
  const [isQrOpen, setIsQrOpen] = useState(false);
  const isReady = inviteCode !== undefined && roomName !== undefined;

  return (
    <section className="flex flex-col gap-4 px-6 pt-5 pb-4">
      <h2 className="text-title3 text-grey-8">초대 코드</h2>
      <div className="flex items-center justify-between gap-2.5">
        {inviteCode === undefined ? (
          <div className="flex h-9 items-center">
            <Skeleton className="h-6 w-28.5" />
          </div>
        ) : (
          <div className="flex items-center gap-0.5">
            <span className="text-heading1 text-ns-blue">{inviteCode}</span>
            {/* 아이콘(18)만으로는 누르기 작아서 바깥으로 넓힌다 */}
            <button
              type="button"
              aria-label="코드 복사"
              className="-m-1.5 p-1.5 text-grey-6"
              onClick={() => copyText(inviteCode, '코드가 복사되었어요.')}
            >
              <CopyIcon />
            </button>
          </div>
        )}
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            className="flex h-8 items-center justify-center rounded-md bg-ns-blue px-3 text-button3-5 text-white"
            onClick={() => isReady && setIsQrOpen(true)}
          >
            초대 QR
          </button>
          <button
            type="button"
            className="flex h-8 items-center justify-center rounded-md border border-ns-blue bg-white px-3 text-button3-5 text-ns-blue"
            onClick={() =>
              inviteCode && copyText(getInviteLink(inviteCode), '링크가 복사되었어요.')
            }
          >
            초대 링크
          </button>
        </div>
      </div>
      {isQrOpen && isReady && (
        <InviteQrModal
          roomName={roomName}
          inviteLink={getInviteLink(inviteCode)}
          onClose={() => setIsQrOpen(false)}
        />
      )}
    </section>
  );
}

export default InviteCodeSection;
