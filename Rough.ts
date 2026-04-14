import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Task, TaskStatus } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskResponseDto } from './dto/task-response.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TasksService {
  private tasks: Task[] = [];

  create(createTaskDto: CreateTaskDto): TaskResponseDto {
    const { title, description, status = TaskStatus.PENDING } = createTaskDto;

    const task: Task = {
      id: uuidv4(),
      title,
      description: description || '',
      status,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.tasks.push(task);

    return this.mapToResponseDto(task);
  }

  findAll(): TaskResponseDto[] {
    return this.tasks.map((task) => this.mapToResponseDto(task));
  }

  findOne(id: string): TaskResponseDto {
    const task = this.findTaskById(id);
    return this.mapToResponseDto(task);
  }

  update(id: string, updateTaskDto: UpdateTaskDto): TaskResponseDto {
    const task = this.findTaskById(id);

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

    const index = this.tasks.findIndex((t) => t.id === id);
    this.tasks[index] = task;

    return this.mapToResponseDto(task);
  }

  remove(id: string): { message: string } {
    const task = this.findTaskById(id);
    const index = this.tasks.findIndex((t) => t.id === id);
    this.tasks.splice(index, 1);

    return { message: `Task "${task.title}" deleted successfully` };
  }

  updateStatus(id: string, status: TaskStatus): TaskResponseDto {
    const task = this.findTaskById(id);
    task.status = status;
    task.updatedAt = new Date();

    const index = this.tasks.findIndex((t) => t.id === id);
    this.tasks[index] = task;

    return this.mapToResponseDto(task);
  }

  search(keyword: string): TaskResponseDto[] {
    const lowerKeyword = keyword.toLowerCase();
    const filteredTasks = this.tasks.filter(
      (task) =>
        task.title.toLowerCase().includes(lowerKeyword) ||
        task.description.toLowerCase().includes(lowerKeyword),
    );
    return filteredTasks.map((task) => this.mapToResponseDto(task));
  }

  findByStatus(status: TaskStatus): TaskResponseDto[] {
    const filteredTasks = this.tasks.filter((task) => task.status === status);
    return filteredTasks.map((task) => this.mapToResponseDto(task));
  }

  private findTaskById(id: string): Task {
    const task = this.tasks.find((task) => task.id === id);
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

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
