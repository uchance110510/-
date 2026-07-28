import { Router } from 'express';

import { AuthService } from '../auth/auth.service.js';
import { updateMeBodySchema } from '../auth/auth.schemas.js';
import { sendSuccess } from '../lib/api-response.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

export const usersRouter = Router();
const authService = new AuthService();

usersRouter.get('/me', requireAuth, async (request, response) => {
  sendSuccess(response, await authService.getMe(request.auth!.sub));
});

usersRouter.patch('/me', requireAuth, validate(updateMeBodySchema), async (request, response) => {
  sendSuccess(response, await authService.updateMe(request.auth!.sub, updateMeBodySchema.parse(request.body)));
});
