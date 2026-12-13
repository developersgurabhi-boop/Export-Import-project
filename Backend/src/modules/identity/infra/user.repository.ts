import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../platform/prisma/prisma.service';

const userSelect = {
  id: true,
  email: true,
  fullName: true,
  phone: true,
  status: true,
  version: true,
  createdAt: true,
  updatedAt: true,
  branchRoles: {
    select: {
      branchId: true,
      role: { select: { code: true } },
    },
  },
} satisfies Prisma.AppUserSelect;

export type UserRow = Prisma.AppUserGetPayload<{ select: typeof userSelect }>;

export interface NewUser {
  email: string;
  fullName: string;
  phone: string | null;
  passwordHash: string;
}

export interface UserFieldChanges {
  fullName?: string;
  phone?: string | null;
  status?: 'ACTIVE' | 'DISABLED';
}

export interface AssignmentRow {
  branchId: string;
  roleId: string;
}

/** Everything the login flow needs to check a password and lock state. */
export interface LoginRow {
  id: string;
  organizationId: string;
  email: string;
  fullName: string;
  passwordHash: string;
  status: string;
  failedAttempts: number;
  lockedUntil: Date | null;
}

/**
 * All app_user data access for the identity module. Prisma is used only here (spec section 4).
 * Multi-step writes run inside one transaction in this class, so callers never see a half-written user.
 */
@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  listPage(orgId: string, cursor: string | undefined, take: number): Promise<UserRow[]> {
    return this.prisma.appUser.findMany({
      where: {
        organizationId: orgId,
        ...(cursor ? { id: { gt: cursor } } : {}),
      },
      orderBy: { id: 'asc' },
      take,
      select: userSelect,
    });
  }

  findInOrg(orgId: string, id: string): Promise<UserRow | null> {
    return this.prisma.appUser.findFirst({
      where: { id, organizationId: orgId },
      select: userSelect,
    });
  }

  findVersion(orgId: string, id: string): Promise<{ id: string; version: number } | null> {
    return this.prisma.appUser.findFirst({
      where: { id, organizationId: orgId },
      select: { id: true, version: true },
    });
  }

  /** Creates the user and its branch-role assignments atomically. Returns the new user id. */
  createWithAssignments(orgId: string, user: NewUser, assignments: AssignmentRow[]): Promise<string> {
    return this.prisma.$transaction(async (tx) => {
      const created = await tx.appUser.create({
        data: {
          organizationId: orgId,
          email: user.email,
          fullName: user.fullName,
          phone: user.phone,
          passwordHash: user.passwordHash,
        },
        select: { id: true },
      });
      await tx.userBranchRole.createMany({
        data: assignments.map((a) => ({
          organizationId: orgId,
          userId: created.id,
          branchId: a.branchId,
          roleId: a.roleId,
        })),
        skipDuplicates: true,
      });
      return created.id;
    });
  }

  /**
   * Applies changes only if the stored version still matches (optimistic lock).
   * When `assignments` is non-null they replace the existing ones. Returns false on a version mismatch,
   * in which case nothing is written.
   */
  updateIfVersion(
    orgId: string,
    id: string,
    expectedVersion: number,
    changes: UserFieldChanges,
    assignments: AssignmentRow[] | null,
  ): Promise<boolean> {
    const data: Prisma.AppUserUpdateManyMutationInput = { version: { increment: 1 } };
    if (changes.fullName !== undefined) data.fullName = changes.fullName;
    if (changes.phone !== undefined) data.phone = changes.phone;
    if (changes.status !== undefined) data.status = changes.status;

    return this.prisma.$transaction(async (tx) => {
      const result = await tx.appUser.updateMany({
        where: { id, organizationId: orgId, version: expectedVersion },
        data,
      });
      if (result.count === 0) return false;

      if (assignments) {
        await tx.userBranchRole.deleteMany({ where: { userId: id } });
        await tx.userBranchRole.createMany({
          data: assignments.map((a) => ({
            organizationId: orgId,
            userId: id,
            branchId: a.branchId,
            roleId: a.roleId,
          })),
          skipDuplicates: true,
        });
      }
      return true;
    });
  }

  findForLogin(email: string): Promise<LoginRow | null> {
    return this.prisma.appUser.findFirst({
      where: { email },
      select: {
        id: true,
        organizationId: true,
        email: true,
        fullName: true,
        passwordHash: true,
        status: true,
        failedAttempts: true,
        lockedUntil: true,
      },
    });
  }

  findBasicInOrg(orgId: string, id: string) {
    return this.prisma.appUser.findFirst({
      where: { id, organizationId: orgId },
      select: { id: true, email: true, fullName: true, phone: true },
    });
  }

  recordLoginSuccess(id: string): Promise<unknown> {
    return this.prisma.appUser.update({
      where: { id },
      data: { failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
    });
  }

  /** Adds one failed attempt and returns the new total. */
  async incrementFailedAttempts(id: string): Promise<number> {
    const updated = await this.prisma.appUser.update({
      where: { id },
      data: { failedAttempts: { increment: 1 } },
      select: { failedAttempts: true },
    });
    return updated.failedAttempts;
  }

  lockUntil(id: string, until: Date): Promise<unknown> {
    return this.prisma.appUser.update({
      where: { id },
      data: { failedAttempts: 0, lockedUntil: until },
    });
  }
}
