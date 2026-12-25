import { Module } from '@nestjs/common';
import { ClassSessionController } from './class-session-controller';
import { ClassSessionService } from './class-session-service';
import { ClassSessionMongooseImpl } from '../../dao/mongoose/class-session.mongoose.impl';
import { getConnectionToken } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { ClassSessionDoc, ClassSessionSchema } from '../../model/mongoose/class-session.schema';

@Module({
  imports: [],
  controllers: [ClassSessionController],
  providers: [
    ClassSessionService,
    {
      provide: 'CLASS_SESSION_DAO',
      useClass: ClassSessionMongooseImpl,
    },
    {
      provide: 'CLASS_SESSION_MODEL',
      useFactory: (connection: Connection) =>
        connection.model(ClassSessionDoc.name, ClassSessionSchema),
      inject: [getConnectionToken()],
    },
  ],
  exports: [ClassSessionService],
})
export class ClassSessionModule {}
