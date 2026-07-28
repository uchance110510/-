import { useState, type FormEvent } from 'react';
import { FiEdit2, FiPlus, FiTrash2, FiX } from 'react-icons/fi';
import { deleteBook, type BookInput, saveBook } from '../../api/books';
import type { Book } from '../../types/book';

interface AdminPanelProps {
  readonly books: readonly Book[];
  readonly categories: readonly { readonly slug: string; readonly name: string }[];
  readonly onSaved: () => void;
}

const blankBook: BookInput = { title: '', authorName: '', summary: '', isbn: '', publisherName: '', categorySlug: null, publishedAt: null, pageCount: null, coverImageUrl: '', availableCopies: 1, totalCopies: 1 };
const formFor = (book: Book | undefined): BookInput => book ? { title: book.title, authorName: book.author.name, summary: book.summary, isbn: book.isbn, publisherName: book.publisher?.name ?? '', categorySlug: book.category?.slug ?? null, publishedAt: book.publishedAt, pageCount: book.pageCount, coverImageUrl: book.coverImageUrl, availableCopies: book.availableCopies, totalCopies: book.totalCopies } : blankBook;

export function AdminPanel({ books, categories, onSaved }: AdminPanelProps) {
  const [editing, setEditing] = useState<Book>();
  const [form, setForm] = useState<BookInput>(blankBook);
  const [error, setError] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);

  const beginEditing = (book: Book | undefined) => {
    setEditing(book);
    setForm(formFor(book));
    setError(undefined);
  };

  const update = <K extends keyof BookInput>(key: K, value: BookInput[K]) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => { event.preventDefault(); setIsSaving(true); setError(undefined); void saveBook(form, editing?.id).then(() => { beginEditing(undefined); onSaved(); }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : '저장할 수 없습니다.')).finally(() => setIsSaving(false)); };
  const remove = (book: Book) => { if (!window.confirm(`'${book.title}' 도서를 삭제할까요?`)) return; void deleteBook(book.id).then(onSaved).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : '삭제할 수 없습니다.')); };

  return <section className="admin-page">
    <header className="admin-heading"><div><p className="eyebrow">ADMINISTRATION</p><h1>도서 관리</h1><p>도서를 추가하고, 수정하거나 삭제합니다.</p></div><button className="button primary" onClick={() => beginEditing(undefined)} type="button"><FiPlus /> 새 도서</button></header>
    {error && <p className="form-error">{error}</p>}
    <div className="admin-layout">
      <form className="admin-form" onSubmit={submit}>
        <div className="form-title"><strong>{editing ? '도서 수정' : '도서 추가'}</strong>{editing && <button onClick={() => beginEditing(undefined)} type="button"><FiX /></button>}</div>
        <label>제목<input onChange={(event) => update('title', event.target.value)} required value={form.title} /></label>
         <label>저자<input onChange={(event) => update('authorName', event.target.value)} required value={form.authorName} /></label>
         <label>표지 이미지 URL<input onChange={(event) => update('coverImageUrl', event.target.value || null)} placeholder="https://..." type="url" value={form.coverImageUrl ?? ''} /></label>
        <label>카테고리<select onChange={(event) => update('categorySlug', event.target.value || null)} value={form.categorySlug ?? ''}><option value="">미분류</option>{categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}</select></label>
        <label>소개<textarea onChange={(event) => update('summary', event.target.value || null)} value={form.summary ?? ''} /></label>
        <div className="form-pair"><label>대출 가능<input min="0" onChange={(event) => update('availableCopies', Number(event.target.value))} type="number" value={form.availableCopies} /></label><label>전체 권수<input min="0" onChange={(event) => update('totalCopies', Number(event.target.value))} type="number" value={form.totalCopies} /></label></div>
        <button className="button primary" disabled={isSaving} type="submit">{isSaving ? '저장 중...' : editing ? '변경 저장' : '도서 추가'}</button>
      </form>
       <div className="admin-books">{books.map((book) => <article key={book.id}><div><strong>{book.title}</strong><small>{book.author.name} · {book.category?.name ?? '미분류'}</small></div><span><button aria-label={`${book.title} 수정`} onClick={() => beginEditing(book)} type="button"><FiEdit2 /></button><button aria-label={`${book.title} 삭제`} onClick={() => remove(book)} type="button"><FiTrash2 /></button></span></article>)}</div>
    </div>
  </section>;
}
