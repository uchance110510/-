import { z } from '../lib/zod.js';

const usernameSchema = z
  .string()
  .trim()
  .min(3)
  .max(32)
  .regex(/^[a-zA-Z0-9_-]+$/, '사용자 이름에는 영문자, 숫자, 밑줄 및 하이픈만 사용할 수 있습니다.')
  .transform((value) => value.toLowerCase());

const passwordSchema = z.string().min(12).max(128);

export const registerBodySchema = z.object({
  email: z.string().trim().email().max(320).transform((value) => value.toLowerCase()),
  username: usernameSchema,
  displayName: z.string().trim().min(1).max(120),
  password: passwordSchema,
});

export const loginBodySchema = z.object({
  login: z.string().trim().min(1).max(320),
  password: passwordSchema,
});

export const updateMeBodySchema = z
  .object({
    displayName: z.string().trim().min(1).max(120).optional(),
    profileImageUrl: z.string().trim().url().max(2048).nullable().optional(),
  })
  .refine((value) => value.displayName !== undefined || value.profileImageUrl !== undefined, {
    message: '수정할 프로필 정보를 하나 이상 입력해 주세요.',
  });

export type RegisterInput = z.infer<typeof registerBodySchema>;
export type LoginInput = z.infer<typeof loginBodySchema>;
export type UpdateMeInput = z.infer<typeof updateMeBodySchema>;
