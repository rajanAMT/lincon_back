import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from './user.entity';
import { CommonModule } from '../common/common.module'; // ✅ Added

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    CommonModule // ✅ Makes RolesGuard available in this module
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService]
})
export class UsersModule {}
