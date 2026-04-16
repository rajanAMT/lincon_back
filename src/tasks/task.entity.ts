import { User } from 'src/users/user.entity';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn
} from 'typeorm';

export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  DONE = 'done'
}

@Entity('tasks') // This decorator tells TypeORM this is a database table
export class Task {
  @PrimaryGeneratedColumn('uuid') // Auto-generates UUID as primary key
  id: string;

  @Column({ length: 100 }) // VARCHAR(100)
  title: string;

  @Column({ type: 'text', nullable: true }) // TEXT column, can be null
  description: string;

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.PENDING
  })
  status: TaskStatus;

  @CreateDateColumn() // Automatically set when record is created
  createdAt: Date;

  @UpdateDateColumn() // Automatically update when record is updated
  updatedAt: Date;

  // Relationship:
  @ManyToOne(() => User, (user) => user.tasks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string; // Foreign key column
}
