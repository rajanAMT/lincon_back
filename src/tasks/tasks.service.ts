import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Task, TaskStatus } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskResponseDto } from './dto/task-response.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
  ) {}

  async create(createTaskDto: CreateTaskDto, userId: string): Promise<TaskResponseDto> {
    const task = this.tasksRepository.create({
      ...createTaskDto,
      userId, // Associate task with current user
    });
    const savedTask = await this.tasksRepository.save(task);
    return this.mapToResponseDto(savedTask);
  }

  async findAll(userId: string): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksRepository.find({
      where: { userId }, // Only get tasks for this user
      order: { createdAt: 'DESC' },
    });
    return tasks.map(task => this.mapToResponseDto(task));
  }

  async findOne(id: string, userId: string): Promise<TaskResponseDto> {
    const task = await this.findTaskByIdAndUser(id, userId);
    return this.mapToResponseDto(task);
  }

  async update(id: string, userId: string, updateTaskDto: UpdateTaskDto): Promise<TaskResponseDto> {
    const task = await this.findTaskByIdAndUser(id, userId);
    Object.assign(task, updateTaskDto);
    const updatedTask = await this.tasksRepository.save(task);
    return this.mapToResponseDto(updatedTask);
  }

  async remove(id: string, userId: string): Promise<{ message: string }> {
    const task = await this.findTaskByIdAndUser(id, userId);
    await this.tasksRepository.remove(task);
    return { message: `Task "${task.title}" deleted successfully` };
  }

  async updateStatus(id: string, userId: string, status: TaskStatus): Promise<TaskResponseDto> {
    const task = await this.findTaskByIdAndUser(id, userId);
    task.status = status;
    const updatedTask = await this.tasksRepository.save(task);
    return this.mapToResponseDto(updatedTask);
  }

  async search(keyword: string, userId: string): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksRepository.find({
      where: [
        { title: Like(`%${keyword}%`), userId },
        { description: Like(`%${keyword}%`), userId },
      ],
    });
    return tasks.map(task => this.mapToResponseDto(task));
  }

  async findByStatus(status: TaskStatus, userId: string): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksRepository.find({
      where: { status, userId },
      order: { createdAt: 'DESC' },
    });
    return tasks.map(task => this.mapToResponseDto(task));
  }

  private async findTaskByIdAndUser(id: string, userId: string): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id, userId } });
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found or doesn't belong to you`);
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