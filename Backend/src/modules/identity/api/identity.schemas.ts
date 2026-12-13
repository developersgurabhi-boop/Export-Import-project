import { z } from 'zod';

// Zod schemas that validate HTTP request bodies and queries. The matching input types live in
// application/identity.inputs.ts so the application layer does not depend on this file.

const lowerEmail = z.email().max(320).transform((value) => value.trim().toLowerCase());

export const loginSchema = z.strictObject({
  email: lowerEmail,
  password: z.string().min(1).max(256),
});

export const assignmentSchema = z.strictObject({
  branchId: z.uuid(),
  roleCode: z.string().min(1).max(64),
});

export const createUserSchema = z.strictObject({
  email: lowerEmail,
  fullName: z.string().trim().min(1).max(200),
  phone: z.string().trim().max(20).optional(),
  password: z.string().min(12, 'Password must be at least 12 characters').max(256),
  assignments: z.array(assignmentSchema).min(1).max(50),
});

/** `version` is required on every update; a mismatch returns 409 CONCURRENT_MODIFICATION. */
export const updateUserSchema = z.strictObject({
  version: z.number().int().min(1),
  fullName: z.string().trim().min(1).max(200).optional(),
  phone: z.string().trim().max(20).nullable().optional(),
  status: z.enum(['ACTIVE', 'DISABLED']).optional(),
  assignments: z.array(assignmentSchema).min(1).max(50).optional(),
});

export const listUsersQuerySchema = z.strictObject({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.uuid().optional(),
});

export const idParamSchema = z.uuid();
