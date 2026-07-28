# LibraMind Functionality Audit

Audit date: 2026-07-27
Scope: every interactive element exposed in the current Explorer UI.

## Audit result

The catalog now operates against the API gateway with a temporary local catalog fallback for offline development. The feature slice completed on 2026-07-27 adds functional catalog navigation, local preference persistence, category filtering, availability filtering, sorting, recent-view history, saved books, and a local learning-path queue. These user preferences are intentionally kept in LocalStorage until the authenticated Supabase/API user-data gateway is connected.

## Interaction checklist

| Area      | Interactive element                   | Current state        | Required implementation                                                                                                                        |
| --------- | ------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Header    | Brand and Explorer navigation         | Visual anchor only   | Route to Explorer and preserve selected workspace state.                                                                                       |
| Header    | For You and Learning paths navigation | Inert anchor         | Add routed pages backed by recommendation and learning-path APIs.                                                                              |
| Header    | Global search                         | Functional           | Debounced catalog search, Enter-to-search, request cancellation, API gateway, and offline fallback. Suggestions/history remain pending.        |
| Header    | Theme toggle                          | Functional           | Persists the theme choice in LocalStorage. Authenticated profile persistence remains pending.                                                  |
| Header    | Notifications                         | Inert                | Fetch/read notification records and show accessible menu.                                                                                      |
| Header    | Settings/profile menu                 | Inert                | Add account/settings routes, authentication state, and logout.                                                                                 |
| Sidebar   | Tree/category nodes                   | Partially functional | Generated from current catalog; supports expand/collapse and category selection. Recursive API tree, path, and highlights remain pending.      |
| Sidebar   | Favorites/recent searches             | Functional locally   | Switches catalog results using persisted saved and recently viewed book IDs. Authenticated record sync remains pending.                        |
| Explorer  | Focus mode                            | Inert                | Persist filter preference and apply it to recommendations.                                                                                     |
| Explorer  | AI prompt/input/suggested prompts     | Read-only/inert      | Submit grounded prompt to recommendation API and render returned evidence.                                                                     |
| Explorer  | Dashboard link/stats                  | Inert/static         | Calculate API-backed dashboard metrics and navigate.                                                                                           |
| Explorer  | Filters                               | Functional locally   | Filters current results to available books; server-side filter query sync remains pending.                                                     |
| Explorer  | Sort                                  | Functional locally   | Supports relevance, title, and newest first sorting.                                                                                           |
| Explorer  | Grid/list controls                    | Functional           | Changes the current catalog layout while preserving results. View persistence remains pending.                                                 |
| Explorer  | Book cards                            | Functional locally   | Load API/fallback books, select detail, save locally, and record recent views. Authenticated sync remains pending.                             |
| Explorer  | Learning route                        | Inert                | Navigate to graph-backed learning-path detail.                                                                                                 |
| Explorer  | History                               | Inert/static         | Read real history and render empty/loading/error states.                                                                                       |
| Inspector | Favorite, path, map                   | Partially functional | Save and learning-path queue persist locally; map applies the category filter. Related books and authenticated API persistence remain pending. |
| All pages | Loading/error/empty states            | Missing              | Implement accessible states for every asynchronous workflow.                                                                                   |

## Blockers and sequencing

1. The canonical API, persistence, identity, and shared contracts do not exist; they block all real feature work.
2. Search, tree, graph, and recommendation algorithms must be implemented independently of React before UI wiring.
3. Existing fixture-only rendering must be replaced by API-backed application services, not augmented with more mock interactions.
4. Each feature must include verification before its related UI control is marked complete.

## Current acceptance status

- Complete for the local/offline catalog slice: search, theme preference, category navigation, saved books, recent views, availability filter, sorting, grid/list mode, book selection, and learning-path queue.
- Still blocked on backend/application implementation: authentication, saved/history synchronization, recursive persisted tree management, borrowing, recommendation/AI, graph visualisation, CRUD, notifications, settings, and dedicated pages.

This checklist is the implementation baseline. Items may only be marked complete after API, application behavior, UI feedback, and tests are all present.
