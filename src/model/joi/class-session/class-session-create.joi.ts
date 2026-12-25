import * as Joi from 'joi';

export const classSessionCreateJoi = Joi.object({
  name: Joi.string().required().max(100),
  instructor: Joi.string().required(),
  startTime: Joi.string().required().isoDate(),
  capacity: Joi.number().integer().min(1).required(),
}).unknown(false);
