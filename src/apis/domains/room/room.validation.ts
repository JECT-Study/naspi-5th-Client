import { hangulToQwerty } from '@/utils/hangulKeyboard';

/**
 * 리그 이름 최대 글자 수 (모든 문자). 새 리그(1-1)와 대기실 리그 이름 수정(1-2)에 같이 쓴다
 */
export const ROOM_NAME_MAX_LENGTH = 12;

/**
 * 초대 코드 자릿수. 영문 대문자·숫자를 섞은 랜덤 7자 (대기실 2)
 */
export const INVITE_CODE_LENGTH = 7;
const INVITE_CODE_CHAR_REGEX = /^[A-Z0-9]$/;

/**
 * 입력값을 초대 코드 형식으로 맞춘다. 대문자로 바꾸고, 영문·숫자가 아닌 글자는 버린다
 * 한글 자판 상태로 쳤으면 같은 자리의 영문으로 바꾼다 (한/영 전환을 깜빡해도 입력되게)
 * 예: 'k7-q 2a9x' → 'K7Q2A9X', 'ㅏ7ㅂ2' → 'K7Q2'
 */
export const normalizeInviteCode = (value: string): string =>
  Array.from(hangulToQwerty(value).toUpperCase())
    .filter((char) => INVITE_CODE_CHAR_REGEX.test(char))
    .slice(0, INVITE_CODE_LENGTH)
    .join('');

export const isInviteCodeComplete = (code: string): boolean => code.length === INVITE_CODE_LENGTH;

/** 초대 링크의 코드. 영문·숫자 7자가 아니면 null (글자를 고치거나 잘라 쓰지 않는다. 다른 대기실 코드가 될 수 있어서) */
export const parseInviteLinkCode = (value: string | null): string | null => {
  const code = value?.toUpperCase() ?? '';
  return isInviteCodeComplete(code) && normalizeInviteCode(code) === code ? code : null;
};
