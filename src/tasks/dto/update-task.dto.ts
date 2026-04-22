import { PartialType } from '@nestjs/mapped-types';
import { CreateTaskDto } from './create-task.dto';

// ✅ Removed duplicate status field — already inherited from PartialType(CreateTaskDto)
export class UpdateTaskDto extends PartialType(CreateTaskDto) {}
