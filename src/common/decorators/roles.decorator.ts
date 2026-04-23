import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../users/user.entity';

export const ROLES_KEY = 'roles'; // ✅ exported constant, avoids magic strings
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
