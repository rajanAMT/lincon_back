// import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import { User } from './user.entity';
// import { UpdateUserDto } from './dto/update-user.dto';
// import { UserResponseDto } from './dto/user-response.dto';

// @Injectable()
// export class UsersService {
//   constructor(
//     @InjectRepository(User)
//     private usersRepository: Repository<User>
//   ) {}

//   async findOne(id: string): Promise<UserResponseDto> {
//     const user = await this.usersRepository.findOne({
//       where: { id, isActive: true },
//       relations: ['tasks'] // Include user's tasks
//     });

//     if (!user) {
//       throw new NotFoundException(`User with ID "${id}" not found`);
//     }

//     return this.mapToResponseDto(user);
//   }

//   async findByEmail(email: string): Promise<User | null> {
//     return await this.usersRepository.findOne({ where: { email } });
//   }

//   async findAll(): Promise<UserResponseDto[]> {
//     const users = await this.usersRepository.find({
//       where: { isActive: true },
//       relations: ['tasks']
//     });
//     return users.map((user) => this.mapToResponseDto(user));
//   }

//   async findUserWithTasks(id: string): Promise<User | null> {
//     return await this.usersRepository.findOne({
//       where: { id, isActive: true },
//       relations: ['tasks']
//     });
//   }

//   async update(id: string, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
//     const user = await this.usersRepository.findOne({ where: { id } });

//     if (!user) {
//       throw new NotFoundException(`User with ID "${id}" not found`);
//     }

//     // Update user properties
//     Object.assign(user, updateUserDto);

//     const updatedUser = await this.usersRepository.save(user);
//     return this.mapToResponseDto(updatedUser);
//   }

//   async remove(id: string): Promise<{ message: string }> {
//     const user = await this.usersRepository.findOne({ where: { id } });

//     if (!user) {
//       throw new NotFoundException(`User with ID "${id}" not found`);
//     }

//     // Soft delete - just deactivate instead of hard delete
//     user.isActive = false;
//     await this.usersRepository.save(user);

//     return { message: `User "${user.email}" has been deactivated` };
//   }

//   async create(userData: Partial<User>): Promise<User> {
//     const user = this.usersRepository.create(userData);
//     return await this.usersRepository.save(user);
//   }

//   private mapToResponseDto(user: User): UserResponseDto {
//     return {
//       id: user.id,
//       email: user.email,
//       name: user.name,
//       role: user.role,
//       isActive: user.isActive,
//       createdAt: user.createdAt,
//       updatedAt: user.updatedAt
//     };
//   }
// }

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>
  ) {}

  async findOne(id: string): Promise<UserResponseDto> {
    const user = await this.usersRepository.findOne({
      where: { id, isActive: true }
      // ✅ Removed unnecessary tasks relation — not used in UserResponseDto
    });

    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }

    return this.mapToResponseDto(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.usersRepository.findOne({ where: { email } });
  }

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.usersRepository.find({
      where: { isActive: true }
      // ✅ Removed unnecessary tasks relation
    });
    return users.map((user) => this.mapToResponseDto(user));
  }

  async findUserWithTasks(id: string): Promise<User | null> {
    return await this.usersRepository.findOne({
      where: { id, isActive: true },
      relations: ['tasks'] // ✅ Kept here — this method is explicitly for tasks
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.usersRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }

    // ✅ Only update fields that are actually provided
    if (updateUserDto.name !== undefined) user.name = updateUserDto.name;
    if (updateUserDto.role !== undefined) user.role = updateUserDto.role;
    if (updateUserDto.isActive !== undefined) user.isActive = updateUserDto.isActive;

    const updatedUser = await this.usersRepository.save(user);
    return this.mapToResponseDto(updatedUser);
  }

  async remove(id: string): Promise<{ message: string }> {
    const user = await this.usersRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }

    user.isActive = false;
    await this.usersRepository.save(user);

    return { message: `User "${user.email}" has been deactivated` };
  }

  async create(userData: Partial<User>): Promise<User> {
    const user = this.usersRepository.create(userData);
    return await this.usersRepository.save(user);
  }

  private mapToResponseDto(user: User): UserResponseDto {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
}
