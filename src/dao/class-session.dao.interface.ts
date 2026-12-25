import { ClientSession } from 'mongoose';
import { ClassSessionDto, ClassSession } from '../model/api/class-session';

export interface ClassSessionDao {
  create(classSession: ClassSessionDto): Promise<ClassSession>;

  findById(id: string, session?: ClientSession): Promise<ClassSession | null>;

  list(limit: number, offset: number): Promise<{ items: ClassSession[]; totalCount: number }>;

  reserveSeat(id: string, session?: ClientSession): Promise<ClassSession | null>;
}
