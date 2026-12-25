import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { BookingStatusEnum } from '../../utils/constants';
import { ClassSessionRefDoc, ClassSessionRefSchema } from './base/class-session-ref.schema';
import { RelatedPartyRefDoc, RelatedPartyRefSchema } from './base/related-party-ref.schema';

@Schema({ collection: 'booking', timestamps: true })
export class BookingDoc {
  @Prop({ required: true })
  href: string;

  @Prop({ required: true, default: 'Booking' })
  '@type': string;

  @Prop({ required: true, type: String, enum: BookingStatusEnum })
  status: BookingStatusEnum;

  @Prop({ required: true, type: ClassSessionRefSchema })
  classSession: ClassSessionRefDoc;

  @Prop({ required: true, type: [RelatedPartyRefSchema] })
  relatedParty: RelatedPartyRefDoc[];
}

export const BookingSchema = SchemaFactory.createForClass(BookingDoc)
  .index({ 'classSession.id': 1 })
  .set('toObject', {
    transform: (_doc, ret) => {
      const { _id, __v, ...rest } = ret;
      return { ...rest, id: _id.toString() };
    },
  });
