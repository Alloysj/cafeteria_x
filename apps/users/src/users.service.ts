import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import * as bcrypt from 'bcrypt';



@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}
  async createUser(data: { name: string; email: string; password?: string }) {
    try {
      const password = data.password
        ? await bcrypt.hash(data.password, 10)
        : undefined;
      await this.prisma.user.create({
        data: { name: data.name, email: data.email, password },
        select: { id: true },
      });
      return { success: true, message: 'Registration successful' };
    } catch {
      return { success: false, message: 'Registration failed' };
    }
  }

  async loginUser(data: { email: string; password: string }) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: data.email },
        select: { id: true, name: true, email: true, password: true },
      });
      const valid = user?.password
        ? await bcrypt.compare(data.password, user.password)
        : false;
      if (!user || !valid) {
        return { success: false, message: 'Invalid credentials' };
      }
      return {
        success: true,
        message: 'Login successful',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: 'customer' as const,
        },
      };
    } catch {
      return { success: false, message: 'Login failed' };
    }
  }

  async updateUser(id: string, data: any) {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    try {
      return await this.prisma.user.update({
        where: { id },
        data,
      });
    } catch {
      throw new NotFoundException(`User with id ${id} not found`);
    }
  }

  async deleteUser(id: string) {
    try {
      await this.prisma.user.delete({ where: { id } });
      return { message: `User with id ${id} deleted` };
    } catch {
      throw new NotFoundException(`User with id ${id} not found`);
    }
  }

  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    const { password, ...result } = user;
    return result;
  }

  async findAll() {
    return this.prisma.user.findMany();
  }
}
