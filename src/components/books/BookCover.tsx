import { useEffect, useState } from 'react';
import type { Book } from '../../types/book';
import { getInitialCover, lookupBookCover } from '../../api/coverLookup';

interface BookCoverProps {
  readonly book: Book;
  readonly className?: string;
}

export function BookCover({ book, className = '' }: BookCoverProps) {
  // A new key resets cover state when a different book is selected.
  return <BookCoverImage book={book} className={className} key={`${book.id}:${book.isbn ?? ''}:${book.coverImageUrl ?? ''}:${book.title}:${book.author.name}`} />;
}

function BookCoverImage({ book, className }: Required<BookCoverProps>) {
  const [source, setSource] = useState(() => getInitialCover(book));
  const [isUnavailable, setIsUnavailable] = useState(() => !getInitialCover(book));

  useEffect(() => {
    const controller = new AbortController();
    void lookupBookCover(book, controller.signal).then((nextSource) => {
      if (!controller.signal.aborted) {
        setSource(nextSource);
        setIsUnavailable(!nextSource);
      }
    }).catch(() => undefined);
    return () => controller.abort();
  }, [book]);

  return (
    <div className={`book-cover ${className} ${isUnavailable ? 'cover-unavailable' : ''}`}>
      {source && <img alt={`${book.title} 표지`} onError={() => { setSource(undefined); setIsUnavailable(true); }} src={source} />}
      <span>
        LIBRAMIND
        <br />
        컬렉션
      </span>
      <strong>{book.title}</strong>
      <small>{book.author.name}</small>
    </div>
  );
}
