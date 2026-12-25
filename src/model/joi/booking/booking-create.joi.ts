import * as Joi from 'joi';

export const BookingCreateJoi = Joi.object({
  classSessionId: Joi.string().required(),
  customerName: Joi.string().required().max(100),
}).unknown(false);
