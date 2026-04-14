import { TaskStatus } from '../task.entity';

export class TaskResponseDto {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: Date;
  updatedAt: Date;
}
