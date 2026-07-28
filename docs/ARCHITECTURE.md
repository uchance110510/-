# LibraMind Architecture

## Current phase

This repository currently contains the Architecture and UI-system phase only. The book records are presentation fixtures, not the production catalogue. Tree, graph, search, recommendation, API, storage, and authentication work have not begun.

## Dependency direction

`Presentation -> Application -> Business Logic -> Data -> Storage`

The UI under `src/components` owns rendering and local presentation state only. Future application hooks and contexts will consume outputs from framework-independent algorithms in `src/algorithms`, which will access data through repositories. React components must not import storage or algorithm internals directly.

## Module map

```text
src/
  components/    Presentational layout, navigation, library and book UI
  data/          Temporary presentation fixtures, later JSON/API adapters
  types/         Shared domain contracts
  styles/        Global tokens and responsive design system
  algorithms/    Reserved for tree, graph, search and recommendation engines
  hooks/         Reserved application orchestration layer
  contexts/      Reserved focused UI/application state providers
```

## Compatibility principles

- Shared types are immutable contracts.
- New data sources are introduced behind adapters so component contracts stay stable.
- Business rules and algorithms are pure TypeScript modules, independent of React.
- The backend phase will use `{ status, message, data }` response contracts.
