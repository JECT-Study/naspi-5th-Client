import { useMemo } from 'react';
import QRCode from 'qrcode';
import Modal from '@/components/overlay/Modal';

interface InviteQrModalProps {
  roomName: string;
  inviteLink: string;
  onClose: () => void;
}

// 칸 하나를 1로 두고 검은 칸만 한 path로 그린다 (칸마다 rect를 만들지 않게)
const toQrPath = (text: string) => {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' });
  let path = '';
  for (let row = 0; row < modules.size; row += 1) {
    for (let col = 0; col < modules.size; col += 1) {
      if (modules.get(row, col)) path += `M${col} ${row}h1v1h-1z`;
    }
  }
  return { size: modules.size, path };
};

// 초대 QR (시안 Modal Qr 807:8633): 리그 이름 + 초대 링크 QR. 하단 버튼 없음 (12/30 디자이너 결정)
// 시안의 QR 자리(260×240, 검은 테두리)는 자리 표시로 보고 테두리 없이 240 정사각형으로 그린다
function InviteQrModal({ roomName, inviteLink, onClose }: InviteQrModalProps) {
  const qr = useMemo(() => toQrPath(inviteLink), [inviteLink]);

  return (
    <Modal title={roomName} onClose={onClose}>
      {/* 시안: 리그 이름과 QR 사이 16 (모달 기본 간격 8 + 8) */}
      <svg
        viewBox={`0 0 ${qr.size} ${qr.size}`}
        className="mt-2 size-60"
        shapeRendering="crispEdges"
        role="img"
        aria-label="초대 링크 QR 코드"
      >
        <path d={qr.path} className="fill-grey-8" />
      </svg>
    </Modal>
  );
}

export default InviteQrModal;
