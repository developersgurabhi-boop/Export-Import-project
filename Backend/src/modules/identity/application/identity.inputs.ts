/**
 * Input shapes the identity application services accept. The HTTP layer validates raw
 * requests with Zod (api/identity.schemas.ts) and passes values of these shapes inward,
 * so application code never imports from the api layer.
 */

export interface LoginInput {
  email: string;
  password: string;
}

export interface AssignmentInput {
  branchId: string;
  roleCode: string;
}

export interface CreateUserInput {
  email: string;
  fullName: string;
  phone?: string;
  password: string;
  assignments: AssignmentInput[];
}

export interface UpdateUserInput {
  version: number;
  fullName?: string;
  phone?: string | null;
  status?: 'ACTIVE' | 'DISABLED';
  assignments?: AssignmentInput[];
}

export interface ListUsersQuery {
  limit: number;
  cursor?: string;
}
