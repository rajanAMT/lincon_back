import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskStatus } from './task.entity';
import { TaskResponseDto } from './dto/task-response.dto';

@Controller('tasks') // Base route: /tasks
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  // POST /tasks - Create a new task
  @Post()
  @HttpCode(HttpStatus.CREATED) // Returns 201 status code
  create(@Body() createTaskDto: CreateTaskDto): TaskResponseDto {
    return this.tasksService.create(createTaskDto);
  }

  // GET /tasks - Get all tasks
  @Get()
  findAll(): TaskResponseDto[] {
    return this.tasksService.findAll();
  }

  // GET /tasks/search?keyword=something - Search tasks
  @Get('search')
  search(@Query('keyword') keyword: string): TaskResponseDto[] {
    return this.tasksService.search(keyword);
  }

  // GET /tasks/status/pending - Get tasks by status
  @Get('status/:status')
  findByStatus(@Param('status') status: TaskStatus): TaskResponseDto[] {
    return this.tasksService.findByStatus(status);
  }

  // GET /tasks/:id - Get single task
  @Get(':id')
  findOne(@Param('id') id: string): TaskResponseDto {
    return this.tasksService.findOne(id);
  }

  // PATCH /tasks/:id - Update a task
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTaskDto: UpdateTaskDto): TaskResponseDto {
    return this.tasksService.update(id, updateTaskDto);
  }

  // PATCH /tasks/:id/status - Update only status
  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: TaskStatus): TaskResponseDto {
    return this.tasksService.updateStatus(id, status);
  }

  // DELETE /tasks/:id - Delete a task
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id') id: string): { message: string } {
    return this.tasksService.remove(id);
  }
}
