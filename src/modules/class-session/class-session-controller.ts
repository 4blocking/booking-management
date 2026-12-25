import { Controller, Get, Param, Post, Body, UseInterceptors, Query } from '@nestjs/common';
import { ClassSessionService } from './class-session-service';
import { ClassSession, ClassSessionDto } from '../../model/api/class-session';
import { classSessionCreateJoi } from '../../model/joi/class-session/class-session-create.joi';
import { classSessionListJoi } from '../../model/joi/class-session/class-session-list.joi';
import { LocationInterceptor } from '../../api/interceptors/location.interceptor';
import { TotalCountInterceptor } from '../../api/interceptors/total-count.interceptor';

@Controller('classSession')
export class ClassSessionController {
  constructor(private readonly classSessionService: ClassSessionService) {}

  @Get()
  @UseInterceptors(TotalCountInterceptor)
  async getClassSessions(
    @Query({ schema: classSessionListJoi }) query: { limit: number; offset: number },
  ): Promise<{ items: ClassSession[]; totalCount: number }> {
    return this.classSessionService.listClassSessions(query.limit, query.offset);
  }

  @Get(':id')
  async getClassSession(@Param('id') id: string): Promise<ClassSession> {
    return this.classSessionService.getClassSession(id);
  }

  @Post()
  @UseInterceptors(LocationInterceptor)
  async createClassSession(
    @Body({ schema: classSessionCreateJoi }) classSessionData: ClassSessionDto,
  ): Promise<ClassSession> {
    return this.classSessionService.createClassSession(classSessionData);
  }
}
