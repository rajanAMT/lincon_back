import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { Task } from './task.entity';
import { CommonModule } from '../common/common.module'; // ✅ Added

@Module({
  imports: [
    TypeOrmModule.forFeature([Task]),
    CommonModule // ✅ Makes RolesGuard available in this module
  ],
  controllers: [TasksController],
  providers: [TasksService],
  exports: [TasksService]
})
export class TasksModule {}
