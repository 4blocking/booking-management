import { Injectable, Inject } from '@nestjs/common';
import { ClassSessionDao } from '../class-session.dao.interface';
import { ClassSession, ClassSessionDto } from '../../model/api/class-session';
import { ClassSessionDoc } from '../../model/mongoose/class-session.schema';
import { Model, isValidObjectId, Types, ClientSession } from 'mongoose';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ClassSessionMongooseImpl implements ClassSessionDao {
  constructor(
    @Inject('CLASS_SESSION_MODEL') private readonly model: Model<ClassSessionDoc>,
    private readonly configService: ConfigService,
  ) {}
  async create(classSession: ClassSessionDto): Promise<ClassSession> {
    const _id = new Types.ObjectId();
    const baseUrl = this.configService.get<string>('API_URL');
    const startTimeDateFormat = new Date(classSession.startTime);
    const created = await this.model.create({
      _id,
      ...classSession,
      startTime: startTimeDateFormat,
      href: `${baseUrl}/classSession/${_id.toString()}`,
    });
    const createdObject = created.toObject<ClassSession>();

    return createdObject;
  }

  async findById(id: string, session?: ClientSession): Promise<ClassSession | null> {
    const valid = isValidObjectId(id);
    if (!valid) {
      return null;
    }

    const classSessionDoc = await this.model.findById(id, null, { session }).exec();
    if (!classSessionDoc) {
      return null;
    }

    const classSession = classSessionDoc.toObject<ClassSession>();
    return classSession;
  }

  async list(
    limit: number,
    offset: number,
  ): Promise<{ items: ClassSession[]; totalCount: number }> {
    const classSessionDocs = await this.model
      .find()
      .sort({ startTime: 1 })
      .skip(offset)
      .limit(limit)
      .exec();

    const totalCount = await this.model.countDocuments().exec();

    const classSessions = classSessionDocs.map((doc) => doc.toObject<ClassSession>());

    return { items: classSessions, totalCount };
  }

  async reserveSeat(id: string, session?: ClientSession): Promise<ClassSession | null> {
    const valid = isValidObjectId(id);
    if (!valid) {
      return null;
    }

    const updatedClassSessionDoc = await this.model.findOneAndUpdate(
      { _id: id, $expr: { $lt: ['$bookedCount', '$capacity'] } },
      { $inc: { bookedCount: 1 } },
      { returnDocument: 'after', session },
    );

    if (!updatedClassSessionDoc) {
      return null;
    }

    const updatedClassSession = updatedClassSessionDoc.toObject<ClassSession>();
    return updatedClassSession;
  }
}
