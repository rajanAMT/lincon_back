import { Injectable, NotFoundException } from '@nestjs/common';
import { Task, TaskStatus } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskResponseDto } from './dto/task-response.dto';
import { v4 as uuidv4 } from 'uuid';

// @Injectable() tells NestJS this class can be injected into other classes
@Injectable()
export class TasksService {
  // In-memory storage (we'll replace with database later)
  private tasks: Task[] = [];

  // Create a new task
  create(createTaskDto: CreateTaskDto): TaskResponseDto {
    const { title, description, status = TaskStatus.PENDING } = createTaskDto;

    const task: Task = {
      id: uuidv4(), // Generate unique ID
      title,
      description: description || '', // Empty string if no description
      status,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.tasks.push(task);

    // Return task without sensitive data
    return this.mapToResponseDto(task);
  }

  // Get all tasks
  findAll(): TaskResponseDto[] {
    return this.tasks.map((task) => this.mapToResponseDto(task));
  }

  // Get single task by ID
  findOne(id: string): TaskResponseDto {
    const task = this.findTaskById(id);
    return this.mapToResponseDto(task);
  }

  // Update a task
  update(id: string, updateTaskDto: UpdateTaskDto): TaskResponseDto {
    const task = this.findTaskById(id);

    // Update only the fields that are provided
    if (updateTaskDto.title) {
      task.title = updateTaskDto.title;
    }
    if (updateTaskDto.description !== undefined) {
      task.description = updateTaskDto.description;
    }
    if (updateTaskDto.status) {
      task.status = updateTaskDto.status;
    }

    task.updatedAt = new Date();

    // Update in array
    const index = this.tasks.findIndex((t) => t.id === id);
    this.tasks[index] = task;

    return this.mapToResponseDto(task);
  }

  // Delete a task
  remove(id: string): { message: string } {
    const task = this.findTaskById(id);
    const index = this.tasks.findIndex((t) => t.id === id);
    this.tasks.splice(index, 1);

    return { message: `Task "${task.title}" deleted successfully` };
  }

  // Update only the status (useful for marking complete)
  updateStatus(id: string, status: TaskStatus): TaskResponseDto {
    const task = this.findTaskById(id);
    task.status = status;
    task.updatedAt = new Date();

    const index = this.tasks.findIndex((t) => t.id === id);
    this.tasks[index] = task;

    return this.mapToResponseDto(task);
  }

  // Search tasks by title or description
  search(keyword: string): TaskResponseDto[] {
    const lowerKeyword = keyword.toLowerCase();
    const filteredTasks = this.tasks.filter(
      (task) =>
        task.title.toLowerCase().includes(lowerKeyword) ||
        task.description.toLowerCase().includes(lowerKeyword),
    );
    return filteredTasks.map((task) => this.mapToResponseDto(task));
  }

  // Get tasks by status
  findByStatus(status: TaskStatus): TaskResponseDto[] {
    const filteredTasks = this.tasks.filter((task) => task.status === status);
    return filteredTasks.map((task) => this.mapToResponseDto(task));
  }

  // Helper method to find task by ID
  private findTaskById(id: string): Task {
    const task = this.tasks.find((task) => task.id === id);
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

  // Helper method to convert Task to TaskResponseDto
  private mapToResponseDto(task: Task): TaskResponseDto {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }
}
