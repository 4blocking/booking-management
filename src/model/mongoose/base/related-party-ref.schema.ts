import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';

@Schema({ _id: false })
export class RelatedPartyRefDoc {
  // id and href stay optional until auth/customers exist (Phase 4 / Phase 10)
  @Prop() id?: string;
  @Prop() href?: string;
  @Prop({ required: true }) name: string;
  @Prop({ required: true }) role: string;
  @Prop({ required: true, default: 'Individual' }) '@referredType': string;
}
export const RelatedPartyRefSchema = SchemaFactory.createForClass(RelatedPartyRefDoc);
