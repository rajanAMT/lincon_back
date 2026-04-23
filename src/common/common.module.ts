import { Module } from '@nestjs/common';
import { RolesGuard } from './guards/roles.guard';

@Module({
  providers: [RolesGuard],
  exports: [RolesGuard] // ✅ exported so TasksModule, UsersModule can use it
})
export class CommonModule {}
