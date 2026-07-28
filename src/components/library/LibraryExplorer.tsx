import { motion } from 'framer-motion';
import { FiSearch } from 'react-icons/fi';
import type { Book } from '../../types/book';
import { BookCard } from '../books/BookCard';

interface LibraryExplorerProps {
  readonly books: readonly Book[]; readonly selectedBookId: string | undefined; readonly favoriteIds: readonly string[]; readonly isLoading: boolean; readonly error: string | undefined; readonly isFavoritesView: boolean;
  readonly onSelectBook: (book: Book) => void; readonly onToggleFavorite: (id: string) => void; readonly onRetry: () => void;
}
export function LibraryExplorer({ books, selectedBookId, favoriteIds, isLoading, error, isFavoritesView, onSelectBook, onToggleFavorite, onRetry }: LibraryExplorerProps) {
  return <div className="explorer"><section className="catalog-intro"><p className="eyebrow">LIBRARY CATALOG</p><h1>{isFavoritesView ? '저장한 도서' : '도서를 찾아보세요.'}</h1><p>{isFavoritesView ? '다시 읽고 싶은 도서를 한곳에서 관리합니다.' : '제목, 저자, 주제 검색과 카테고리 트리로 원하는 책을 빠르게 찾습니다.'}</p></section><section className="content-heading"><div><p className="eyebrow">{isFavoritesView ? 'FAVORITES' : 'SEARCH RESULTS'}</p><h2>{books.length}권의 도서</h2></div><FiSearch aria-hidden="true" /></section><section className="book-grid" aria-busy={isLoading}>{isLoading && <p className="catalog-state">도서를 불러오는 중...</p>}{error && <div className="catalog-state" role="alert"><p>{error}</p><button className="button secondary" onClick={onRetry} type="button">다시 시도</button></div>}{!isLoading && !error && books.length === 0 && <p className="catalog-state">표시할 도서가 없습니다.</p>}{!isLoading && !error && books.map((book, index) => <motion.div animate={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 12 }} key={book.id} transition={{ delay: index * 0.04 }}><BookCard book={book} isFavorite={favoriteIds.includes(book.id)} onSelect={onSelectBook} onToggleFavorite={onToggleFavorite} selected={book.id === selectedBookId} /></motion.div>)}</section></div>;
}
