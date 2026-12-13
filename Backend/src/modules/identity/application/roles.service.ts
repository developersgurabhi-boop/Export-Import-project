import { Injectable } from '@nestjs/common';
import type { AuthContext } from '../../../platform/authorization/auth-context';
import { RoleRepository } from '../infra/role.repository';

@Injectable()
export class RolesService {
  constructor(private readonly roles: RoleRepository) {}

  async listRoles(auth: AuthContext) {
    const roles = await this.roles.listWithPermissions(auth.orgId);
    return roles.map((role) => ({
      id: role.id,
      code: role.code,
      name: role.name,
      isHeadOffice: role.isHeadOffice,
      permissions: role.permissions.map((p) => p.permissionCode),
    }));
  }

  listPermissions() {
    return this.roles.listPermissionCatalogue();
  }
}
