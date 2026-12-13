import { Injectable } from '@nestjs/common';
import type { AuthContext } from '../../../platform/authorization/auth-context';
import { PermissionResolver } from '../../../platform/authorization/permission-resolver.service';
import { PolicyService } from '../../../platform/authorization/policy.service';
import { AppError } from '../../../platform/errors/app-error';
import { PasswordService } from '../infra/password.service';
import { RoleRepository } from '../infra/role.repository';
import { type UserRow, UserRepository } from '../infra/user.repository';
import type { AssignmentInput, CreateUserInput, ListUsersQuery, UpdateUserInput } from './identity.inputs';

@Injectable()
export class UsersService {
  constructor(
    private readonly users: UserRepository,
    private readonly roles: RoleRepository,
    private readonly password: PasswordService,
    private readonly policy: PolicyService,
    private readonly resolver: PermissionResolver,
  ) {}

  async list(auth: AuthContext, query: ListUsersQuery) {
    const rows = await this.users.listPage(auth.orgId, query.cursor, query.limit + 1);

    const hasMore = rows.length > query.limit;
    const items = rows.slice(0, query.limit).map(toUserView);
    return {
      items,
      nextCursor: hasMore ? items[items.length - 1].id : null,
    };
  }

  async get(auth: AuthContext, id: string) {
    const row = await this.users.findInOrg(auth.orgId, id);
    if (!row) throw new AppError(404, 'NOT_FOUND', 'User not found');
    return toUserView(row);
  }

  async create(auth: AuthContext, input: CreateUserInput) {
    const assignments = await this.resolveAssignments(auth, input.assignments);
    const passwordHash = await this.password.hash(input.password);

    const id = await this.users.createWithAssignments(
      auth.orgId,
      {
        email: input.email,
        fullName: input.fullName,
        phone: input.phone ?? null,
        passwordHash,
      },
      assignments,
    );

    return this.get(auth, id);
  }

  async update(auth: AuthContext, id: string, input: UpdateUserInput) {
    const existing = await this.users.findVersion(auth.orgId, id);
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'User not found');
    if (existing.version !== input.version) {
      throw new AppError(409, 'CONCURRENT_MODIFICATION', 'User was modified by someone else', {
        currentVersion: existing.version,
      });
    }
    if (id === auth.userId && input.status === 'DISABLED') {
      throw new AppError(422, 'BUSINESS_RULE_VIOLATION', 'You cannot disable your own account', {
        reason: 'SELF_DISABLE',
      });
    }

    const assignments = input.assignments ? await this.resolveAssignments(auth, input.assignments) : null;

    const applied = await this.users.updateIfVersion(
      auth.orgId,
      id,
      input.version,
      { fullName: input.fullName, phone: input.phone, status: input.status },
      assignments,
    );
    if (!applied) {
      throw new AppError(409, 'CONCURRENT_MODIFICATION', 'User was modified by someone else');
    }

    // Permissions may have changed; do not wait for the cache TTL.
    this.resolver.invalidate(id, auth.orgId);
    return this.get(auth, id);
  }

  /**
   * Checks every branch the caller is assigning, and resolves role codes to ids.
   * Unknown branches or roles are business-rule errors, never silently dropped.
   */
  private async resolveAssignments(
    auth: AuthContext,
    assignments: readonly AssignmentInput[],
  ): Promise<{ branchId: string; roleId: string }[]> {
    const branchIds = [...new Set(assignments.map((a) => a.branchId))];
    const roleCodes = [...new Set(assignments.map((a) => a.roleCode))];
    branchIds.forEach((branchId) => this.policy.assertBranchAccess(auth, branchId));

    const [branches, roles] = await Promise.all([
      this.roles.findBranchIdsInOrg(auth.orgId, branchIds),
      this.roles.findRolesByCodes(auth.orgId, roleCodes),
    ]);

    if (branches.length !== branchIds.length) {
      throw new AppError(422, 'BUSINESS_RULE_VIOLATION', 'One or more branches do not exist', {
        reason: 'BRANCH_NOT_FOUND',
      });
    }
    const roleIdByCode = new Map(roles.map((r) => [r.code, r.id]));
    return assignments.map((a) => {
      const roleId = roleIdByCode.get(a.roleCode);
      if (!roleId) {
        throw new AppError(422, 'BUSINESS_RULE_VIOLATION', `Unknown role ${a.roleCode}`, {
          reason: 'ROLE_NOT_FOUND',
        });
      }
      return { branchId: a.branchId, roleId };
    });
  }
}

function toUserView(row: UserRow) {
  return {
    id: row.id,
    email: row.email,
    fullName: row.fullName,
    phone: row.phone,
    status: row.status,
    version: row.version,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    assignments: row.branchRoles.map((r) => ({ branchId: r.branchId, roleCode: r.role.code })),
  };
}
