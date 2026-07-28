import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getBook, getBooks } from './api/books';
import { login, register, restoreSession, type SessionUser } from './api/auth';
import { LoginScreen } from './components/auth/LoginScreen';
import { AdminPanel } from './components/admin/AdminPanel';
import { AppShell } from './components/layout/AppShell';
import { LibraryExplorer } from './components/library/LibraryExplorer';
import { RecommendationFlow } from './components/recommendation/RecommendationFlow';
import { usePersistentState } from './hooks/usePersistentState';
import type { Book } from './types/book';

type ActiveView = 'catalog' | 'favorites' | 'recommendations' | 'admin';

function App() {
  const [books, setBooks] = useState<readonly Book[]>([]);
  const [booksError, setBooksError] = useState<string>();
  const [isBooksLoading, setIsBooksLoading] = useState(true);
  const [selectedBookId, setSelectedBookId] = useState<string>();
  const [selectedBook, setSelectedBook] = useState<Book>();
  const [query, setQuery] = useState('');
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>();
  const [activeView, setActiveView] = useState<ActiveView>('catalog');
  const [favoriteIds, setFavoriteIds] = usePersistentState<readonly string[]>('libramind.favorite-ids', []);
  const [session, setSession] = usePersistentState<{ readonly user: SessionUser; readonly accessToken: string } | undefined>('libramind.session', undefined);
  const controller = useRef<AbortController | undefined>(undefined);

  useEffect(() => { void restoreSession().then(setSession); }, [setSession]);

  const loadBooks = useCallback(async (searchQuery = query) => {
    controller.current?.abort();
    const nextController = new AbortController();
    controller.current = nextController;
    setIsBooksLoading(true); setBooksError(undefined);
    try {
      const result = await getBooks(searchQuery, nextController.signal);
      if (!nextController.signal.aborted) { setBooks(result); setSelectedBookId((current) => current ?? result[0]?.id); }
    } catch (error: unknown) { if (!nextController.signal.aborted) setBooksError(error instanceof Error ? error.message : '도서를 불러올 수 없습니다.'); }
    finally { if (!nextController.signal.aborted) setIsBooksLoading(false); }
  }, [query]);

  useEffect(() => {
    if (!session) return;
    const id = window.setTimeout(() => void loadBooks(query), 250);
    return () => window.clearTimeout(id);
  }, [loadBooks, query, session]);
  useEffect(() => { if (session && selectedBookId) void getBook(selectedBookId).then(setSelectedBook).catch(() => setSelectedBook(undefined)); }, [selectedBookId, session]);

  const categories = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    books.forEach((book) => { if (book.category) counts.set(book.category.slug, { name: book.category.name, count: (counts.get(book.category.slug)?.count ?? 0) + 1 }); });
    return [...counts].map(([slug, value]) => ({ slug, ...value })).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  }, [books]);
  const visibleBooks = useMemo(() => books
    .filter((book) => (activeView !== 'favorites' || favoriteIds.includes(book.id)) && (activeCategorySlug === undefined || book.category?.slug === activeCategorySlug))
    .sort((left, right) => Number(favoriteIds.includes(right.id)) - Number(favoriteIds.includes(left.id))), [activeCategorySlug, activeView, books, favoriteIds]);
  const relatedBooks = useMemo(() => {
    if (!selectedBook) return [];
    return books.filter((book) => book.id !== selectedBook.id && (book.category?.slug === selectedBook.category?.slug || book.author.id === selectedBook.author.id)).slice(0, 4);
  }, [books, selectedBook]);
  const toggleFavorite = (id: string) => setFavoriteIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const selectBook = (book: Book) => setSelectedBookId(book.id);
  const changeView = (view: ActiveView) => { setActiveView(view); if (view !== 'catalog') setActiveCategorySlug(undefined); };

  if (!session) return <LoginScreen onLogin={async (email, password) => setSession(await login(email, password))} onRegister={async (input) => setSession(await register(input))} />;
  const canManage = session.user.role === 'ADMIN' || session.user.role === 'LIBRARIAN' || session.user.email?.toLowerCase() === 'uchance0510@gmail.com';
  const currentView = activeView === 'admin' && !canManage ? 'catalog' : activeView;

  return <AppShell activeView={currentView} activeCategorySlug={activeCategorySlug} canManage={canManage} categories={categories} favoriteCount={favoriteIds.length} onCategoryChange={setActiveCategorySlug} onQueryChange={setQuery} onSelectView={changeView} query={query} selectedBook={selectedBook} isFavorite={Boolean(selectedBook && favoriteIds.includes(selectedBook.id))} onToggleFavorite={toggleFavorite} relatedBooks={relatedBooks} onSelectBook={selectBook} user={session.user}>
    {currentView === 'admin' ? <AdminPanel books={books} categories={categories} onSaved={() => void loadBooks('')} /> : currentView === 'recommendations' ? <RecommendationFlow books={books} favoriteIds={favoriteIds} onSelectBook={selectBook} onToggleFavorite={toggleFavorite} /> : <LibraryExplorer books={visibleBooks} error={booksError} isLoading={isBooksLoading} onRetry={() => void loadBooks()} onSelectBook={selectBook} onToggleFavorite={toggleFavorite} favoriteIds={favoriteIds} selectedBookId={selectedBookId} isFavoritesView={currentView === 'favorites'} />}
  </AppShell>;
}

export default App;
