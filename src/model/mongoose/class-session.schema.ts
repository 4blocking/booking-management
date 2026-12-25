import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';

@Schema({ collection: 'classSession', timestamps: true })
export class ClassSessionDoc {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  href: string;

  @Prop({ required: true, default: 'ClassSession' })
  '@type': string;

  @Prop()
  instructor: string;

  @Prop()
  startTime: Date;

  @Prop({ required: true, min: 1 })
  capacity: number;

  @Prop({ required: true, default: 0, min: 0 })
  bookedCount: number;
}

export const ClassSessionSchema = SchemaFactory.createForClass(ClassSessionDoc).set('toObject', {
  transform: (_doc, ret) => {
    const { _id, __v, startTime, ...rest } = ret;
    return { ...rest, id: _id.toString(), startTime: startTime?.toISOString() };
  },
});
