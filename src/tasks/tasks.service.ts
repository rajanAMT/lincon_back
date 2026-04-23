import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm'; // ✅ ILike only, no Like
import { Task, TaskStatus } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskResponseDto } from './dto/task-response.dto';
import { UserRole } from '../users/user.entity'; // ✅ import UserRole

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>
  ) {}

  async create(createTaskDto: CreateTaskDto, userId: string): Promise<TaskResponseDto> {
    const task = this.tasksRepository.create({ ...createTaskDto, userId });
    const savedTask = await this.tasksRepository.save(task);
    return this.mapToResponseDto(savedTask);
  }

  // User — own tasks only
  async findAll(userId: string): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' }
    });
    return tasks.map((task) => this.mapToResponseDto(task));
  }

  // ✅ Admin — all tasks across all users
  async findAllTasks(): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksRepository.find({
      order: { createdAt: 'DESC' },
      relations: ['user']
    });
    return tasks.map((task) => this.mapToResponseDto(task));
  }

  // ✅ Role-aware — admin can access any task, user only their own
  async findOne(id: string, userId: string, role: UserRole): Promise<TaskResponseDto> {
    const task =
      role === UserRole.ADMIN
        ? await this.tasksRepository.findOne({ where: { id }, relations: ['user'] })
        : await this.tasksRepository.findOne({ where: { id, userId } });

    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found or doesn't belong to you`);
    }
    return this.mapToResponseDto(task);
  }

  // ✅ Role-aware update
  async update(id: string, userId: string, updateTaskDto: UpdateTaskDto, role: UserRole): Promise<TaskResponseDto> {
    const task = await this.findTaskWithRoleCheck(id, userId, role);

    // ✅ Safe field-by-field update, no Object.assign
    if (updateTaskDto.title !== undefined) task.title = updateTaskDto.title;
    if (updateTaskDto.description !== undefined) task.description = updateTaskDto.description;
    if (updateTaskDto.status !== undefined) task.status = updateTaskDto.status;

    const updatedTask = await this.tasksRepository.save(task);
    return this.mapToResponseDto(updatedTask);
  }

  // ✅ Role-aware remove
  async remove(id: string, userId: string, role: UserRole): Promise<{ message: string }> {
    const task = await this.findTaskWithRoleCheck(id, userId, role);
    await this.tasksRepository.remove(task);
    return { message: `Task "${task.title}" deleted successfully` };
  }

  // ✅ Role-aware updateStatus
  async updateStatus(id: string, userId: string, status: TaskStatus, role: UserRole): Promise<TaskResponseDto> {
    if (!status) {
      throw new BadRequestException('Status is required');
    }
    const task = await this.findTaskWithRoleCheck(id, userId, role);
    task.status = status;
    const updatedTask = await this.tasksRepository.save(task);
    return this.mapToResponseDto(updatedTask);
  }

  // User — search own tasks only
  async search(keyword: string, userId: string): Promise<TaskResponseDto[]> {
    if (!keyword?.trim()) return this.findAll(userId);

    const tasks = await this.tasksRepository.find({
      where: [
        { title: ILike(`%${keyword}%`), userId },
        { description: ILike(`%${keyword}%`), userId }
      ],
      order: { createdAt: 'DESC' }
    });
    return tasks.map((task) => this.mapToResponseDto(task));
  }

  // ✅ Admin — search across all tasks
  async searchAll(keyword: string): Promise<TaskResponseDto[]> {
    if (!keyword?.trim()) return this.findAllTasks();

    const tasks = await this.tasksRepository.find({
      where: [
        { title: ILike(`%${keyword}%`) }, // ✅ ILike, not Like
        { description: ILike(`%${keyword}%`) }
      ],
      order: { createdAt: 'DESC' },
      relations: ['user']
    });
    return tasks.map((task) => this.mapToResponseDto(task));
  }

  // User — filter by status own tasks only
  async findByStatus(status: TaskStatus, userId: string): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksRepository.find({
      where: { status, userId },
      order: { createdAt: 'DESC' }
    });
    return tasks.map((task) => this.mapToResponseDto(task));
  }

  // ✅ Admin — filter by status across all tasks
  async findByStatusAll(status: TaskStatus): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksRepository.find({
      where: { status },
      order: { createdAt: 'DESC' },
      relations: ['user']
    });
    return tasks.map((task) => this.mapToResponseDto(task));
  }

  // ✅ Central role-aware task lookup — replaces all ForAdmin duplicates
  private async findTaskWithRoleCheck(id: string, userId: string, role: UserRole): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id } });

    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }

    // Regular users can only touch their own tasks
    if (role !== UserRole.ADMIN && task.userId !== userId) {
      throw new ForbiddenException(`You don't have permission to access this task`);
    }

    return task;
  }

  private mapToResponseDto(task: Task): TaskResponseDto {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      userId: task.userId,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt
    };
  }
}
