import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../platform/prisma/prisma.service';

/** Branch and role lookups used by identity. Prisma is used only in infra/ and platform/. */
@Injectable()
export class RoleRepository {
  constructor(private readonly prisma: PrismaService) {}

  findBranchIdsInOrg(orgId: string, branchIds: string[]): Promise<{ id: string }[]> {
    return this.prisma.branch.findMany({
      where: { organizationId: orgId, id: { in: branchIds } },
      select: { id: true },
    });
  }

  findRolesByCodes(orgId: string, codes: string[]): Promise<{ id: string; code: string }[]> {
    return this.prisma.role.findMany({
      where: { organizationId: orgId, code: { in: codes } },
      select: { id: true, code: true },
    });
  }

  listWithPermissions(orgId: string) {
    return this.prisma.role.findMany({
      where: { organizationId: orgId },
      orderBy: { code: 'asc' },
      select: {
        id: true,
        code: true,
        name: true,
        isHeadOffice: true,
        permissions: { select: { permissionCode: true }, orderBy: { permissionCode: 'asc' } },
      },
    });
  }

  listPermissionCatalogue(): Promise<{ code: string; description: string }[]> {
    return this.prisma.permission.findMany({
      orderBy: { code: 'asc' },
      select: { code: true, description: true },
    });
  }
}
