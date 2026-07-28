import { supabase } from '../lib/supabase';
import type { Book, BookCategory, BookPerson } from '../types/book';

export class ApiError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

interface BookRow {
  id: string;
  isbn: string | null;
  title: string;
  summary: string | null;
  coverImageUrl: string | null;
  publishedAt: string | null;
  pageCount: number | null;
  languageCode: string;
  format: string;
  availableCopies: number;
  totalCopies: number;
  createdAt: string;
  updatedAt: string;
  author: BookPerson | null;
  publisher: BookPerson | null;
  category: BookCategory | null;
}

const bookSelect = 'id,isbn,title,summary,coverImageUrl,publishedAt,pageCount,languageCode,format,availableCopies,totalCopies,createdAt,updatedAt,author:"Author"!"Book_authorId_fkey"(id,name),publisher:"Publisher"!"Book_publisherId_fkey"(id,name),category:"Category"!"Book_categoryId_fkey"(id,name,slug)';

function message(error: { message: string } | null): string {
  return error?.message ?? '도서 요청을 처리할 수 없습니다.';
}

function toBook(row: BookRow): Book {
  if (row.author === null) throw new ApiError('도서 저자 정보를 확인할 수 없습니다.');
  return { ...row, author: row.author };
}

export async function getBooks(query = '', signal?: AbortSignal): Promise<readonly Book[]> {
  let request = supabase.from('Book').select(bookSelect).order('title').limit(100);
  if (signal) request = request.abortSignal(signal);
  if (query.trim()) request = request.ilike('title', `%${query.trim()}%`);
  const { data, error } = await request;
  if (error) throw new ApiError(message(error));
  return (data as unknown as BookRow[]).map(toBook);
}

export async function getBook(id: string): Promise<Book> {
  const { data, error } = await supabase.from('Book').select(bookSelect).eq('id', id).single();
  if (error) throw new ApiError(message(error));
  return toBook(data as unknown as BookRow);
}

export interface BookInput {
  readonly title: string;
  readonly authorName: string;
  readonly summary?: string | null;
  readonly isbn?: string | null;
  readonly publisherName?: string | null;
  readonly categorySlug?: string | null;
  readonly publishedAt?: string | null;
  readonly pageCount?: number | null;
  readonly coverImageUrl?: string | null;
  readonly availableCopies: number;
  readonly totalCopies: number;
}

async function findOrCreatePerson(table: 'Author' | 'Publisher', name: string): Promise<string> {
  const { data: existing, error: findError } = await supabase.from(table).select('id').eq('name', name).limit(1).maybeSingle();
  if (findError) throw new ApiError(message(findError));
  if (existing) return existing.id as string;
  const { data, error } = await supabase.from(table).insert({ name }).select('id').single();
  if (error) throw new ApiError(message(error));
  return data.id as string;
}

async function categoryIdFor(slug: string | null | undefined): Promise<string | null> {
  if (!slug) return null;
  const { data, error } = await supabase.from('Category').select('id').eq('slug', slug).single();
  if (error) throw new ApiError(message(error));
  return data.id as string;
}

export async function saveBook(book: BookInput, id?: string): Promise<Book> {
  const [authorId, publisherId, categoryId] = await Promise.all([
    findOrCreatePerson('Author', book.authorName.trim()),
    book.publisherName?.trim() ? findOrCreatePerson('Publisher', book.publisherName.trim()) : Promise.resolve(null),
    categoryIdFor(book.categorySlug),
  ]);
  const payload = {
    title: book.title.trim(), authorId, publisherId, categoryId, summary: book.summary || null,
    isbn: book.isbn || null, publishedAt: book.publishedAt || null, pageCount: book.pageCount ?? null,
    coverImageUrl: book.coverImageUrl || null, availableCopies: book.availableCopies, totalCopies: book.totalCopies,
  };
  const result = id
    ? await supabase.from('Book').update(payload).eq('id', id).select(bookSelect).single()
    : await supabase.from('Book').insert(payload).select(bookSelect).single();
  if (result.error) throw new ApiError(message(result.error));
  return toBook(result.data as unknown as BookRow);
}

export async function deleteBook(id: string): Promise<void> {
  const { error } = await supabase.from('Book').delete().eq('id', id);
  if (error) throw new ApiError(message(error));
}
