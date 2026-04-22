import { IsString, IsOptional, IsBoolean, MinLength, MaxLength, IsEnum } from 'class-validator';
import { UserRole } from '../user.entity';

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  @MinLength(2)
  @MaxLength(50)
  name?: string;

  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @IsBoolean() // ✅ Added missing validator
  @IsOptional()
  isActive?: boolean;
}
