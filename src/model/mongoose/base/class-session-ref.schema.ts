import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';

@Schema({ _id: false })
export class ClassSessionRefDoc {
  @Prop({ required: true }) id: string;
  @Prop({ required: true }) href: string;
  @Prop({ required: true, default: 'ClassSession' }) '@referredType': string;
}
export const ClassSessionRefSchema = SchemaFactory.createForClass(ClassSessionRefDoc);
