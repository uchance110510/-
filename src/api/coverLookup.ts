import type { Book } from '../types/book';

function isUnverifiedIsbnCover(source: string): boolean {
  return source.startsWith('https://covers.openlibrary.org/b/isbn/');
}

export function getInitialCover(book: Book): string | undefined {
  // An ISBN can be incorrect or point to another edition. Only display a cover
  // intentionally saved for this record; the generated fallback is not reliable.
  if (book.coverImageUrl && !isUnverifiedIsbnCover(book.coverImageUrl)) return book.coverImageUrl;
  return undefined;
}

export async function lookupBookCover(book: Book, signal: AbortSignal): Promise<string | undefined> {
  // Title/author searches can return a different edition or an entirely different book.
  // Only use a cover explicitly stored with the record or fetched by its exact ISBN.
  void signal;
  return getInitialCover(book);
}
