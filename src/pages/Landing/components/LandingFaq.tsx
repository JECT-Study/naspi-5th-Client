import { useId, useState } from 'react';

const FAQS = [
  {
    question: '친구를 어떻게 초대하나요?',
    answer:
      '리그를 만들고 친구에게 초대 코드를 보내세요.\n초대 코드로 같은 리그에 참여할 수 있어요.',
  },
  {
    question: '공시에는 어떤 내용을 올리나요?',
    answer: '점심 메뉴나 운동 기록처럼 가벼운 일상이면 충분해요.\n사진도 함께 올릴 수 있어요.',
  },
  {
    question: '실제 돈으로 거래하나요?',
    answer: '아니요, 리그에서 받은 가상 자산으로만 거래해요.',
  },
  {
    question: '보유한 주식도 최종 순위에 반영되나요?',
    answer: '네, 리그가 끝날 때의 주가로 계산해요.\n미리 주식을 팔지 않아도 총자산에 포함돼요.',
  },
];

// 질문 하나 (시안 Component 5). 질문마다 따로 열고 닫는다
function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const answerId = useId();

  return (
    <li className="border-b border-[#e6ecf1]">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={answerId}
        className="relative w-full py-5.25 pr-7 text-left text-heading4 text-grey-8"
        onClick={() => setIsOpen((open) => !open)}
      >
        {question}
        <span
          aria-hidden
          className="absolute top-1/2 right-px h-0.5 w-4 -translate-y-1/2 rounded-[3px] bg-grey-6"
        />
        {!isOpen && (
          <span
            aria-hidden
            className="absolute top-1/2 right-2 h-4 w-0.5 -translate-y-1/2 rounded-[3px] bg-grey-6"
          />
        )}
      </button>
      {/* 시안: 질문과 답 사이 16 */}
      <p
        id={answerId}
        hidden={!isOpen}
        className="-mt-1.25 pr-7 pb-5.25 text-title4-5 whitespace-pre-line text-grey-5"
      >
        {answer}
      </p>
    </li>
  );
}

// 자주 묻는 질문 (시안 768:8571)
function LandingFaq({ id }: { id: string }) {
  return (
    <section id={id} className="border-t border-[#ebf1f5] px-5 py-18">
      <div className="mx-auto flex w-full max-w-[810px] flex-col gap-7.25">
        <h2 className="text-[32px] leading-9 font-bold tracking-[-0.08em] text-[#101c2c]">
          자주 묻는 질문
        </h2>
        <ul>
          {FAQS.map((faq) => (
            <FaqItem key={faq.question} {...faq} />
          ))}
        </ul>
      </div>
    </section>
  );
}

export default LandingFaq;
