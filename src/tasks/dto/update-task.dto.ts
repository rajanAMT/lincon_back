import { PartialType } from '@nestjs/mapped-types';
import { TaskStatus } from '../task.entity';
import { isEnum, IsOptional } from '@nestjs/class-validator';
import { CreateTaskDto } from './create-task.dto';

export class UpdateTaskDto extends PartialType(CreateTaskDto) {
  @isEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;
}
