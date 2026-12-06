import { z } from 'zod';

import { AUTH_LIMITS } from '../constants';

export const localeValues = ['ur', 'en', 'hi', 'bn'] as const;

export const emailField = z.string().trim().toLowerCase().pipe(z.email().max(254));

export const phoneField = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s()-]/g, ''))
  .pipe(z.string().regex(/^\+[1-9]\d{7,14}$/));

const passwordField = z.string().min(AUTH_LIMITS.passwordMin).max(128);

const turnstileField = z.string().max(4096).optional();

export const signupSchema = z
  .object({
    email: emailField,
    password: passwordField,
    confirmPassword: z.string().min(1).max(128),
    language: z.enum(localeValues).default('en'),
    terms: z.boolean(),
    turnstileToken: turnstileField,
  })
  .refine((input) => input.terms, { path: ['terms'] })
  .refine((input) => input.password === input.confirmPassword, { path: ['confirmPassword'] });

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1).max(128),
  turnstileToken: turnstileField,
});

export const forgotPasswordSchema = z.object({
  email: emailField,
  language: z.enum(localeValues).default('en'),
  turnstileToken: turnstileField,
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(20).max(200),
    password: passwordField,
    confirmPassword: z.string().min(1).max(128),
  })
  .refine((input) => input.password === input.confirmPassword, { path: ['confirmPassword'] });

export const otpRequestSchema = z.object({
  email: emailField,
  language: z.enum(localeValues).default('en'),
  turnstileToken: turnstileField,
});

export const otpVerifySchema = z.object({
  email: emailField,
  code: z.string().regex(/^\d{6}$/),
  language: z.enum(localeValues).default('en'),
});

export const googleSchema = z.object({
  credential: z.string().min(20).max(8192),
  turnstileToken: turnstileField,
});

export const adminLoginSchema = z.object({
  email: emailField,
  password: z.string().min(1).max(128),
  code: z.string().max(8).optional(),
});

export const adminSetupSchema = z.object({
  code: z.string().regex(/^\d{6}$/),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type OtpRequestInput = z.infer<typeof otpRequestSchema>;
export type OtpVerifyInput = z.infer<typeof otpVerifySchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
