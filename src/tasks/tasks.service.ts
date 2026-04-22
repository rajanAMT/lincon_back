import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm'; // ✅ ILike for case-insensitive search
import { Task, TaskStatus } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskResponseDto } from './dto/task-response.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>
  ) {}

  async create(createTaskDto: CreateTaskDto, userId: string): Promise<TaskResponseDto> {
    const task = this.tasksRepository.create({
      ...createTaskDto,
      userId
    });
    const savedTask = await this.tasksRepository.save(task);
    return this.mapToResponseDto(savedTask);
  }

  async findAll(userId: string): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' }
    });
    return tasks.map((task) => this.mapToResponseDto(task));
  }

  async findOne(id: string, userId: string): Promise<TaskResponseDto> {
    const task = await this.findTaskByIdAndUser(id, userId);
    return this.mapToResponseDto(task);
  }

  async update(id: string, userId: string, updateTaskDto: UpdateTaskDto): Promise<TaskResponseDto> {
    const task = await this.findTaskByIdAndUser(id, userId);

    // ✅ Safe field-by-field update instead of Object.assign
    if (updateTaskDto.title !== undefined) task.title = updateTaskDto.title;
    if (updateTaskDto.description !== undefined) task.description = updateTaskDto.description;
    if (updateTaskDto.status !== undefined) task.status = updateTaskDto.status;

    const updatedTask = await this.tasksRepository.save(task);
    return this.mapToResponseDto(updatedTask);
  }

  async remove(id: string, userId: string): Promise<{ message: string }> {
    const task = await this.findTaskByIdAndUser(id, userId);
    await this.tasksRepository.remove(task);
    return { message: `Task "${task.title}" deleted successfully` };
  }

  async updateStatus(id: string, userId: string, status: TaskStatus): Promise<TaskResponseDto> {
    // ✅ Validate status exists before hitting the DB
    if (!status) {
      throw new BadRequestException('Status is required');
    }
    const task = await this.findTaskByIdAndUser(id, userId);
    task.status = status;
    const updatedTask = await this.tasksRepository.save(task);
    return this.mapToResponseDto(updatedTask);
  }

  async search(keyword: string, userId: string): Promise<TaskResponseDto[]> {
    // ✅ Guard against empty keyword
    if (!keyword?.trim()) {
      return this.findAll(userId);
    }

    const tasks = await this.tasksRepository.find({
      where: [
        { title: ILike(`%${keyword}%`), userId }, // ✅ ILike = case-insensitive
        { description: ILike(`%${keyword}%`), userId }
      ],
      order: { createdAt: 'DESC' } // ✅ Consistent ordering
    });
    return tasks.map((task) => this.mapToResponseDto(task));
  }

  async findByStatus(status: TaskStatus, userId: string): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksRepository.find({
      where: { status, userId },
      order: { createdAt: 'DESC' }
    });
    return tasks.map((task) => this.mapToResponseDto(task));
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
      userId: task.userId, // ✅ Added
      createdAt: task.createdAt,
      updatedAt: task.updatedAt
    };
  }
}
