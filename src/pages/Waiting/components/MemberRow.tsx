import type { WaitingMember } from '@/apis/domains/room/room.types';
import Dropdown, { type DropdownItem } from '@/components/ui/Dropdown';
import { MoreIcon } from '@/components/ui/icons';
import StockAvatar from '@/components/stock/StockAvatar';
import { cn } from '@/utils/cn';

interface MemberRowProps {
  member: WaitingMember;
  /** 점 3개 메뉴 항목. 없으면 메뉴를 그리지 않는다 */
  actions?: DropdownItem[];
}

// 대기실 참여자 한 줄 (시안 List/참여자): 상장 완료면 종목 프로필·종목 이름·상장자 이름·소개, 상장 대기면 이름과 안내
function MemberRow({ member, actions = [] }: MemberRowProps) {
  const { stock } = member;

  return (
    <div
      className={cn(
        'flex h-13.5 items-center gap-2 rounded-md px-1',
        stock ? 'bg-sub-blue-2' : 'bg-white',
      )}
    >
      {stock && <StockAvatar name={stock.name} color={stock.color} />}
      <div className="flex min-w-0 flex-1 flex-col gap-0.75">
        <p className="truncate text-title4 text-grey-8">{stock ? stock.name : member.name}</p>
        {/* 시안은 글자 위아래 여백을 자른 Body3(t)인데, 말줄임(overflow hidden)이면 글자 위아래가 잘려 보여서 Body3를 줄 높이 14로 둔다 */}
        <p className="flex min-w-0 gap-0.75 text-body3 leading-3.5">
          {stock ? (
            <>
              <span className="shrink-0 text-grey-8">{member.name}</span>
              <span className="truncate text-grey-5">{stock.description}</span>
            </>
          ) : (
            <span className="truncate text-grey-5">아직 종목을 상장하지 않았어요.</span>
          )}
        </p>
      </div>
      <div className="flex shrink-0 items-center px-2">
        <span className="flex h-7 w-14 items-center justify-center text-title4 text-grey-6">
          {stock ? '상장 완료' : '상장 대기'}
        </span>
        {actions.length > 0 && (
          <Dropdown
            label={`${member.name} 메뉴`}
            icon={<MoreIcon size={18} className="text-grey-6" />}
            // 아이콘은 18이지만 누르는 범위는 위아래·좌우로 넓힌다 (자리는 그대로)
            buttonClassName="-m-2 flex p-2"
            items={actions}
          />
        )}
      </div>
    </div>
  );
}

export default MemberRow;
