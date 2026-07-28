import { Router } from 'express';

import { CatalogRepository } from '../catalog/catalog.repository.js';
import { CatalogService } from '../catalog/catalog.service.js';
import { bookIdParamsSchema, bookListQuerySchema, bookWriteBodySchema, searchBodySchema } from '../catalog/catalog.schemas.js';
import { prisma } from '../lib/prisma.js';
import { sendSuccess } from '../lib/api-response.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

export const catalogRouter = Router();
const catalogService = new CatalogService(new CatalogRepository(prisma));

catalogRouter.get('/books', validate(bookListQuerySchema, 'query'), async (request, response) => {
  sendSuccess(response, await catalogService.listBooks(bookListQuerySchema.parse(request.query)));
});

catalogRouter.get('/books/:id', validate(bookIdParamsSchema, 'params'), async (request, response) => {
  sendSuccess(response, await catalogService.getBook(bookIdParamsSchema.parse(request.params).id));
});

catalogRouter.post('/books', requireAuth, requireRole('LIBRARIAN', 'ADMIN'), validate(bookWriteBodySchema), async (request, response) => {
  sendSuccess(response, await catalogService.createBook(bookWriteBodySchema.parse(request.body)), 201);
});

catalogRouter.put('/books/:id', requireAuth, requireRole('LIBRARIAN', 'ADMIN'), validate(bookIdParamsSchema, 'params'), validate(bookWriteBodySchema), async (request, response) => {
  sendSuccess(response, await catalogService.updateBook(bookIdParamsSchema.parse(request.params).id, bookWriteBodySchema.parse(request.body)));
});

catalogRouter.delete('/books/:id', requireAuth, requireRole('LIBRARIAN', 'ADMIN'), validate(bookIdParamsSchema, 'params'), async (request, response) => {
  sendSuccess(response, await catalogService.deleteBook(bookIdParamsSchema.parse(request.params).id));
});

catalogRouter.get('/categories', async (_request, response) => {
  sendSuccess(response, await catalogService.getCategories());
});

catalogRouter.get('/tree', async (_request, response) => {
  sendSuccess(response, await catalogService.getTree());
});

catalogRouter.get('/graph', async (_request, response) => {
  sendSuccess(response, await catalogService.getGraph());
});

catalogRouter.post('/search', validate(searchBodySchema), async (request, response) => {
  sendSuccess(response, await catalogService.search(searchBodySchema.parse(request.body)));
});
