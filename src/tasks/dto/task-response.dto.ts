import { TaskStatus } from '../task.entity';

export class TaskResponseDto {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  userId: string; // ✅ Added — client needs to know who owns the task
  createdAt: Date;
  updatedAt: Date;
}
