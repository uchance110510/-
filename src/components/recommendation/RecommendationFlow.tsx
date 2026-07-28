import { useMemo, useState } from 'react';
import { FiArrowLeft, FiCheck, FiCornerDownRight, FiRotateCcw, FiStar } from 'react-icons/fi';
import type { Book } from '../../types/book';
import { BookCard } from '../books/BookCard';

type Choice = { readonly id: string; readonly label: string; readonly description: string; readonly categorySlugs: readonly string[]; readonly keywords: readonly string[] };
type Question = { readonly title: string; readonly helper: string; readonly choices: readonly Choice[] };

const questions: readonly Question[] = [
  { title: '좋아하는 분야는 무엇인가요?', helper: '첫 번째 선택으로 관심 분야를 정합니다.', choices: [
    { id: 'humanity', label: '역사와 인류', description: '문명, 사회, 철학과 인간 이야기', categorySlugs: ['history-humanity', 'philosophy', 'society-data'], keywords: ['인류', '역사', '문명', '사회', '정의'] },
    { id: 'math', label: '이산수학과 과학', description: '수학, 우주, 생명과 자연의 원리', categorySlugs: ['mathematics', 'discrete-mathematics', 'science', 'life-evolution'], keywords: ['수학', '과학', '우주', '진화', '시간'] },
    { id: 'ai', label: '인공지능과 컴퓨터', description: '알고리즘, 코드, 데이터와 AI', categorySlugs: ['artificial-intelligence', 'computer-science', 'algorithms', 'data-structures', 'programming'], keywords: ['알고리즘', '컴퓨터', '그래프', '트리', '인공지능'] },
  ] },
  { title: '읽는 목적은 무엇에 가까운가요?', helper: '두 번째 선택으로 추천의 목적을 좁힙니다.', choices: [
    { id: 'curiosity', label: '새로운 시야 얻기', description: '낯선 세계와 큰 흐름을 알고 싶어요', categorySlugs: ['history-humanity', 'science', 'literature'], keywords: ['세계', '문명', '우주', '이야기', '미래'] },
    { id: 'study', label: '공부를 깊게 하기', description: '개념과 원리를 탄탄히 익히고 싶어요', categorySlugs: ['mathematics', 'computer-science', 'science', 'life-evolution'], keywords: ['원리', '개념', '구조', '수학', '학습'] },
    { id: 'practice', label: '직접 적용하기', description: '문제 해결과 실습의 단서를 얻고 싶어요', categorySlugs: ['algorithms', 'programming', 'databases', 'artificial-intelligence'], keywords: ['문제', '실습', '코드', '설계', '구현'] },
  ] },
  { title: '어떤 난이도가 편한가요?', helper: '현재 읽기 경험에 맞게 난이도를 조정합니다.', choices: [
    { id: 'easy', label: '쉽고 흥미롭게', description: '이야기와 비유로 가볍게 시작할래요', categorySlugs: ['literature', 'psychology', 'science'], keywords: ['이야기', '그림', '쉽게', '일상', '여행'] },
    { id: 'balanced', label: '차근차근 깊게', description: '설명을 따라가며 제대로 이해할래요', categorySlugs: ['history-humanity', 'science', 'computer-science', 'mathematics'], keywords: ['설명', '기초', '원리', '이해', '입문'] },
    { id: 'challenge', label: '도전적으로', description: '전문적인 내용도 괜찮아요', categorySlugs: ['algorithms', 'data-structures', 'databases', 'artificial-intelligence'], keywords: ['전략', '설계', '시스템', '딥러닝', '분석'] },
  ] },
  { title: '가장 끌리는 책의 방식은 무엇인가요?', helper: '내용을 전달하는 방식을 골라 주세요.', choices: [
    { id: 'story', label: '인물과 이야기', description: '한 사람의 경험이나 서사로 배우기', categorySlugs: ['literature', 'history-humanity', 'psychology'], keywords: ['기록', '여행', '소설', '삶', '인류'] },
    { id: 'ideas', label: '핵심 개념과 통찰', description: '생각할 거리와 큰 질문을 만나기', categorySlugs: ['philosophy', 'science', 'society-data'], keywords: ['생각', '철학', '질문', '사고', '데이터'] },
    { id: 'hands-on', label: '예제와 실습', description: '직접 해 보며 기술을 익히기', categorySlugs: ['programming', 'algorithms', 'artificial-intelligence', 'databases'], keywords: ['예제', '실습', '파이썬', '자바', '알고리즘'] },
  ] },
  { title: '읽고 난 뒤 어떤 변화가 좋을까요?', helper: '마지막 선택으로 최종 추천 순서를 완성합니다.', choices: [
    { id: 'perspective', label: '생각의 폭 넓히기', description: '세상을 보는 관점을 새롭게 얻기', categorySlugs: ['history-humanity', 'philosophy', 'society-data'], keywords: ['사피엔스', '팩트', '정의', '문명', '사회'] },
    { id: 'knowledge', label: '지식의 기초 다지기', description: '한 분야의 원리를 분명하게 이해하기', categorySlugs: ['science', 'life-evolution', 'mathematics', 'computer-science'], keywords: ['코스모스', '유전자', '수학', '컴퓨터', '원리'] },
    { id: 'project', label: '만들고 해결하기', description: '다음 프로젝트에 바로 활용하기', categorySlugs: ['programming', 'algorithms', 'databases', 'artificial-intelligence'], keywords: ['구현', '설계', '코드', '그래프', '데이터'] },
  ] },
];

interface RecommendationFlowProps { readonly books: readonly Book[]; readonly favoriteIds: readonly string[]; readonly onSelectBook: (book: Book) => void; readonly onToggleFavorite: (id: string) => void; }

export function RecommendationFlow({ books, favoriteIds, onSelectBook, onToggleFavorite }: RecommendationFlowProps) {
  const [answers, setAnswers] = useState<readonly Choice[]>([]);
  const current = questions[answers.length];
  const results = useMemo(() => rankBooks(books, answers), [answers, books]);
  const choose = (choice: Choice) => setAnswers((currentAnswers) => [...currentAnswers, choice]);
  const restart = () => setAnswers([]);
  const previous = () => setAnswers((currentAnswers) => currentAnswers.slice(0, -1));
  return <div className="recommendation-page"><section className="recommendation-hero"><p className="eyebrow">BOOK RECOMMENDATION</p><h1>다섯 번의 선택으로<br /><em>나에게 맞는 책을 찾습니다.</em></h1><p>관심사와 읽는 방식을 가지처럼 좁혀 가며, 선택 정보를 합산해 도서를 추천합니다.</p><div className="tree-progress">{questions.map((question, index) => <span className={index < answers.length ? 'done' : index === answers.length ? 'current' : ''} key={question.title}><b>{index < answers.length ? <FiCheck /> : index + 1}</b>{index < questions.length - 1 && <i />}</span>)}</div></section>
    {current ? <section className="question-card"><div className="question-top"><span>STEP {answers.length + 1} / {questions.length}</span>{answers.length > 0 && <button onClick={previous} type="button"><FiArrowLeft /> 이전 선택</button>}</div><h2>{current.title}</h2><p>{current.helper}</p><div className="choice-grid">{current.choices.map((choice) => <button key={choice.id} onClick={() => choose(choice)} type="button"><FiCornerDownRight /><strong>{choice.label}</strong><small>{choice.description}</small></button>)}</div></section> : <section className="recommendation-results"><div className="results-heading"><div><p className="eyebrow">YOUR READING PATH</p><h2><FiStar /> 선택 결과 추천 도서</h2><p>선택한 관심 분야, 이해 방식, 기대 효과와 도서의 카테고리·소개를 비교해 정렬했습니다.</p></div><button className="button secondary" onClick={restart} type="button"><FiRotateCcw /> 다시 선택</button></div><div className="answer-chips">{answers.map((answer) => <span key={answer.id}>{answer.label}</span>)}</div><div className="book-grid">{results.map((book) => <BookCard book={book} isFavorite={favoriteIds.includes(book.id)} key={book.id} onSelect={onSelectBook} onToggleFavorite={onToggleFavorite} selected={false} />)}{results.length === 0 && <p className="catalog-state">현재 도서 목록에서 선택 조건과 맞는 도서를 찾지 못했습니다. 다른 경로로 다시 선택해 보세요.</p>}</div></section>}</div>;
}

function rankBooks(books: readonly Book[], answers: readonly Choice[]): readonly Book[] {
  return [...books].map((book) => ({ book, score: answers.reduce((score, answer) => score + scoreBook(book, answer), 0) })).filter(({ score }) => score > 0).sort((left, right) => right.score - left.score || left.book.title.localeCompare(right.book.title, 'ko')).map(({ book }) => book).slice(0, 6);
}

function scoreBook(book: Book, answer: Choice): number {
  const text = `${book.title} ${book.summary ?? ''} ${book.author.name}`.toLowerCase();
  const categoryScore = answer.categorySlugs.includes(book.category?.slug ?? '') ? 3 : 0;
  const keywordScore = answer.keywords.filter((keyword) => text.includes(keyword.toLowerCase())).length;
  return categoryScore + keywordScore;
}
