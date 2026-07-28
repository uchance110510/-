import { describe, expect, it } from 'vitest';

import { bookListQuerySchema, searchBodySchema, toBookOrderBy, toBookWhere } from './catalog.schemas.js';

describe('catalog query schemas', () => {
  it('coerces pagination and builds a combined Prisma filter', () => {
    const query = bookListQuerySchema.parse({ q: '  astronomy ', available: 'true', page: '2', limit: '10', sort: 'publishedAt', order: 'desc' });

    expect(query).toMatchObject({ q: 'astronomy', available: true, page: 2, limit: 10 });
    expect(toBookOrderBy(query)).toEqual([{ publishedAt: 'desc' }, { id: 'asc' }]);
    expect(toBookWhere(query)).toEqual({
      AND: [
        { OR: expect.any(Array) },
        { availableCopies: { gt: 0 } },
      ],
    });
  });

  it('rejects invalid catalog and search inputs', () => {
    expect(() => bookListQuerySchema.parse({ limit: '101' })).toThrow();
    expect(() => bookListQuerySchema.parse({ available: 'yes' })).toThrow();
    expect(() => searchBodySchema.parse({ keyword: '   ' })).toThrow();
    expect(searchBodySchema.parse({ keyword: ' trees ', userId: 'user_1' })).toEqual({ keyword: 'trees', userId: 'user_1' });
  });
});
