import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from './task.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Task]) // Register Task repository
  ],
  controllers: [TasksController], // Register controllers
  providers: [TasksService], // Register services
  exports: [TasksService] // Make TasksService available to other modules
})
export class TasksModule {}
