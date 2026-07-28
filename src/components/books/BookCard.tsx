import { FiBookmark, FiCheckCircle, FiClock, FiHeart } from 'react-icons/fi';
import type { Book } from '../../types/book';
import { BookCover } from './BookCover';

interface BookCardProps {
  readonly book: Book;
  readonly selected: boolean;
  readonly onSelect: (book: Book) => void;
  readonly isFavorite: boolean;
  readonly onToggleFavorite: (bookId: string) => void;
}

export function BookCard({ book, selected, onSelect, isFavorite, onToggleFavorite }: BookCardProps) {
  return (
    <article className={`book-card ${selected ? 'selected' : ''}`}>
      <button className="book-card-main" onClick={() => onSelect(book)} type="button">
        <BookCover book={book} />
        <div className="book-meta">
          <div className="book-label">
            <span>{book.category?.name ?? '미분류'}</span>
          </div>
          <h3>{book.title}</h3>
          <p>{book.author.name}</p>
          <div className="book-footer">
            <span className={book.availableCopies > 0 ? 'available' : 'unavailable'}>
              {book.availableCopies > 0 ? <FiCheckCircle /> : <FiClock />}
              {book.availableCopies > 0 ? '대출 가능' : '대출 중'}
            </span>
            <span>{book.format}</span>
          </div>
        </div>
      </button>
      <button
        aria-label={`${book.title} ${isFavorite ? '저장 취소' : '저장'}`}
        aria-pressed={isFavorite}
        className={`favorite-button ${isFavorite ? 'is-favorite' : ''}`}
        onClick={() => onToggleFavorite(book.id)}
        type="button"
      >
        <FiHeart />
      </button>
      {selected && (
        <div className="selected-indicator">
          <FiBookmark /> 열람 중
        </div>
      )}
    </article>
  );
}
