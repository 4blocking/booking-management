import { Injectable, Inject, NotFoundException, ConflictException } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { ClassSession, ClassSessionDto } from '../../model/api/class-session';
import { ClassSessionDao } from '../../dao/class-session.dao.interface';
import { ClientSession } from 'mongoose';

@Injectable()
export class ClassSessionService {
  private readonly logger = new Logger(ClassSessionService.name);

  constructor(@Inject('CLASS_SESSION_DAO') private readonly classSessionDao: ClassSessionDao) {}

  async createClassSession(classSessionData: ClassSessionDto): Promise<ClassSession> {
    this.logger.log(`Creating new class session: ${classSessionData.name}`);
    return await this.classSessionDao.create(classSessionData);
  }

  async getClassSession(id: string): Promise<ClassSession> {
    this.logger.log(`Fetching class session with ID: ${id}`);
    const classSession = await this.classSessionDao.findById(id);
    if (!classSession) {
      this.logger.warn(`Class session with ID: ${id} not found`);
      throw new NotFoundException(`Class session with ID: ${id} not found`);
    }
    return classSession;
  }

  async listClassSessions(
    limit: number,
    offset: number,
  ): Promise<{ items: ClassSession[]; totalCount: number }> {
    return await this.classSessionDao.list(limit, offset);
  }

  async reserveSeat(id: string, session?: ClientSession): Promise<ClassSession> {
    this.logger.log(`Attempting to reserve seat for class session: ${id}`);
    const updatedClassSession = await this.classSessionDao.reserveSeat(id, session);
    if (!updatedClassSession) {
      const classSession = await this.classSessionDao.findById(id, session);
      if (!classSession) {
        this.logger.warn(`Class session with ID: ${id} not found`);
        throw new NotFoundException(`Class session with ID: ${id} not found`);
      }
      this.logger.warn(`No available seats for class session with ID: ${id}`);
      throw new ConflictException(`No available seats for class session with ID: ${id}`);
    }
    return updatedClassSession;
  }
}
