import { Controller, Get, Post, Body, Patch, Param, Delete, Query, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskResponseDto } from './dto/task-response.dto';
import { TaskStatus } from './task.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('tasks')
@UseGuards(JwtAuthGuard) // Protect all routes in this controller
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createTaskDto: CreateTaskDto, @CurrentUser('id') userId: string): Promise<TaskResponseDto> {
    return this.tasksService.create(createTaskDto, userId);
  }

  @Get()
  async findAll(@CurrentUser('id') userId: string): Promise<TaskResponseDto[]> {
    return this.tasksService.findAll(userId);
  }

  @Get('search')
  async search(@Query('keyword') keyword: string, @CurrentUser('id') userId: string): Promise<TaskResponseDto[]> {
    return this.tasksService.search(keyword, userId);
  }

  @Get('status/:status')
  async findByStatus(@Param('status') status: TaskStatus, @CurrentUser('id') userId: string): Promise<TaskResponseDto[]> {
    return this.tasksService.findByStatus(status, userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentUser('id') userId: string): Promise<TaskResponseDto> {
    return this.tasksService.findOne(id, userId);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateTaskDto: UpdateTaskDto, @CurrentUser('id') userId: string): Promise<TaskResponseDto> {
    return this.tasksService.update(id, userId, updateTaskDto);
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: TaskStatus,
    @CurrentUser('id') userId: string
  ): Promise<TaskResponseDto> {
    return this.tasksService.updateStatus(id, userId, status);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string, @CurrentUser('id') userId: string): Promise<{ message: string }> {
    return this.tasksService.remove(id, userId);
  }
}
