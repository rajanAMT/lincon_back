import { Injectable, NotFoundException } from '@nestjs/common';
import { Task, TaskStatus } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskResponseDto } from './dto/task-response.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task> // Inject TypeORM repository
  ) {}

  // Create a new task
  async create(createTaskDto: CreateTaskDto): Promise<TaskResponseDto> {
    const task = this.tasksRepository.create(createTaskDto); // create entity
    const savedTask = await this.tasksRepository.save(task); // save to database
    return this.mapToResponseDto(savedTask);
  }

  // Get all tasks
  async findAll(): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksRepository.find();
    return tasks.map((task) => this.mapToResponseDto(task));
  }

  // Get single task by ID
  async findOne(id: string): Promise<TaskResponseDto> {
    const task = await this.findTaskById(id);
    return this.mapToResponseDto(task);
  }

  // Update a task
  async update(id: string, updateTaskDto: UpdateTaskDto): Promise<TaskResponseDto> {
    const task = await this.findTaskById(id);

    Object.assign(task, updateTaskDto);

    const updatedTask = await this.tasksRepository.save(task);

    return this.mapToResponseDto(updatedTask);
  }

  // Delete a task
  async remove(id: string): Promise<{ message: string }> {
    const task = await this.findTaskById(id);
    await this.tasksRepository.remove(task);

    return { message: `Task "${task.title}" deleted successfully` };
  }

  // Update only the status (useful for marking complete)
  async updateStatus(id: string, status: TaskStatus): Promise<TaskResponseDto> {
    const task = await this.findTaskById(id);
    task.status = status;
    const updatedTask = await this.tasksRepository.save(task);
    return this.mapToResponseDto(updatedTask);
  }

  // Search tasks by title or description
  async search(keyword: string): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksRepository.find({
      where: [
        { title: Like(`%${keyword}%`) }, // SQL LIKE '%keyword%'
        { description: Like(`%${keyword}%`) }
      ]
    });
    return tasks.map((task) => this.mapToResponseDto(task));
  }

  // Get tasks by status
  async findByStatus(status: TaskStatus): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksRepository.find({
      where: { status },
      order: { createdAt: 'DESC' }
    });

    return tasks.map((task) => this.mapToResponseDto(task));
  }

  // Helper method to find task by ID
  private async findTaskById(id: string): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id } });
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
      updatedAt: task.updatedAt
    };
  }
}
