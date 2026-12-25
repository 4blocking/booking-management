import * as Joi from 'joi';

export const classSessionListJoi = Joi.object({
  limit: Joi.number().integer().min(1).default(10).max(100),
  offset: Joi.number().integer().min(0).default(0),
}).unknown(false);
