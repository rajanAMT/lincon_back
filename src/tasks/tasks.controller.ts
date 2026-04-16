import { Controller, Get, Post, Body, Patch, Param, Delete, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskResponseDto } from './dto/task-response.dto';
import { TaskStatus } from './task.entity';

@Controller('tasks') // Base route: /tasks
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  // POST /tasks - Create a new task
  @Post()
  @HttpCode(HttpStatus.CREATED) // Returns 201 status code
  async create(@Body() createTaskDto: CreateTaskDto): Promise<TaskResponseDto> {
    return await this.tasksService.create(createTaskDto);
  }

  // GET /tasks - Get all tasks
  @Get()
  async findAll(): Promise<TaskResponseDto[]> {
    return await this.tasksService.findAll();
  }

  // GET /tasks/search?keyword=something - Search tasks
  @Get('search')
  async search(@Query('keyword') keyword: string): Promise<TaskResponseDto[]> {
    return await this.tasksService.search(keyword);
  }

  // GET /tasks/status/pending - Get tasks by status
  @Get('status/:status')
  async findByStatus(@Param('status') status: TaskStatus): Promise<TaskResponseDto[]> {
    return await this.tasksService.findByStatus(status);
  }

  // GET /tasks/:id - Get single task
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<TaskResponseDto> {
    return await this.tasksService.findOne(id);
  }

  // PATCH /tasks/:id - Update a task
  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateTaskDto: UpdateTaskDto): Promise<TaskResponseDto> {
    return await this.tasksService.update(id, updateTaskDto);
  }

  // PATCH /tasks/:id/status - Update only status
  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body('status') status: TaskStatus): Promise<TaskResponseDto> {
    return await this.tasksService.updateStatus(id, status);
  }

  // DELETE /tasks/:id - Delete a task
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string): Promise<{ message: string }> {
    return await this.tasksService.remove(id);
  }
}
