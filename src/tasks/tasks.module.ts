import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

@Module({
  controllers: [TasksController], // Register controllers
  providers: [TasksService], // Register services
  exports: [TasksService], // Make TasksService available to other modules
})
export class TasksModule {}
