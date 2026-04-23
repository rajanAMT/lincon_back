import { Controller, Get, Post, Body, Patch, Param, Delete, Query, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskResponseDto } from './dto/task-response.dto';
import { TaskStatus } from './task.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { RolesGuard } from '@guards/roles.guard';
import { UserRole } from '../users/user.entity';

@Controller('tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createTaskDto: CreateTaskDto, @CurrentUser('id') userId: string): Promise<TaskResponseDto> {
    return this.tasksService.create(createTaskDto, userId);
  }

  // ✅ Admins get ALL tasks, users get only their own
  @Get()
  async findAll(@CurrentUser('id') userId: string, @CurrentUser('role') role: UserRole): Promise<TaskResponseDto[]> {
    if (role === UserRole.ADMIN) {
      return this.tasksService.findAllTasks();
    }
    return this.tasksService.findAll(userId);
  }

  // ✅ Static routes before dynamic /:id
  @Get('search')
  async search(
    @Query('keyword') keyword: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: UserRole
  ): Promise<TaskResponseDto[]> {
    if (role === UserRole.ADMIN) {
      return this.tasksService.searchAll(keyword);
    }
    return this.tasksService.search(keyword, userId);
  }

  @Get('status/:status')
  async findByStatus(
    @Param('status') status: TaskStatus,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: UserRole
  ): Promise<TaskResponseDto[]> {
    if (role === UserRole.ADMIN) {
      return this.tasksService.findByStatusAll(status);
    }
    return this.tasksService.findByStatus(status, userId);
  }

  // ✅ Dynamic routes after static ones
  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentUser('id') userId: string, @CurrentUser('role') role: UserRole): Promise<TaskResponseDto> {
    return this.tasksService.findOne(id, userId, role);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: UserRole
  ): Promise<TaskResponseDto> {
    return this.tasksService.update(id, userId, updateTaskDto, role);
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: TaskStatus,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: UserRole
  ): Promise<TaskResponseDto> {
    return this.tasksService.updateStatus(id, userId, status, role);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: UserRole
  ): Promise<{ message: string }> {
    return this.tasksService.remove(id, userId, role);
  }
}
