import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TasksModule } from './tasks/tasks.module';
import { AuthModule } from './auth/auth.module';
import { Task } from './tasks/task.entity';
import { User } from './users/user.entity';
import { CommonModule } from '@common/common.module';
import { UsersModule } from './users/users.module';
import { SeederService } from './database/seeds/seeder.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env'
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_DATABASE'),
        // entities: [Task, User], // Add User entity
        autoLoadEntities: true,
        synchronize: true,
        logging: true
      }),
      inject: [ConfigService]
    }),
    CommonModule, // Add CommonModule
    AuthModule, // Add Auth module
    UsersModule,
    TasksModule
  ],
  providers: [SeederService]
})
export class AppModule {}
