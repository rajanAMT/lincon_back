import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TasksModule } from './tasks/tasks.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from './tasks/task.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres', // Change to your PostgreSQL username
      password: 'postgres', // Change to your PostgreSQL password
      database: 'task_management_db',
      entities: [Task], // Register our Task entity
      synchronize: true, // Auto-create database tables (dev only!)
      logging: true // Log SQL queries to console
    }),
    TasksModule
  ], // TasksModule provides its own controllers and services
  controllers: [AppController], // Only app-level controllers
  providers: [AppService] // Only app-level providers
})
export class AppModule {}
