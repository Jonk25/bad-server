import { Joi, celebrate, Segments } from 'celebrate';
import { Types } from 'mongoose';

// Безопасное регулярное выражение: один класс символов, один квантификатор → линейное время
export const phoneRegExp = /^\+?[\d\s()-]{6,20}$/;

export enum PaymentType {
  Card = 'card',
  Online = 'online',
}

const objectId = Joi.string().custom((value, helpers) => {
  if (Types.ObjectId.isValid(value)) return value;
  return helpers.message({ custom: 'Невалидный id' });
});

const email = Joi.string().trim().max(254).email().message('Поле "email" должно быть валидным email-адресом');
const name = Joi.string().trim().min(2).max(30).messages({
  'string.min': 'Минимальная длина поля "name" - 2',
  'string.max': 'Максимальная длина поля "name" - 30',
});
const phone = Joi.string().trim().max(20).pattern(phoneRegExp).messages({
  'string.pattern.base': 'Указан некорректный телефон',
});

export const validateOrderBody = celebrate({
  [Segments.BODY]: Joi.object().keys({
    items: Joi.array().items(objectId).min(1).max(50).required().messages({
      'array.min': 'Не указаны товары',
    }),
    payment: Joi.string().valid(...Object.values(PaymentType)).required().messages({
      'any.only': 'Указано не валидное значение для способа оплаты, возможные значения - "card", "online"',
    }),
    email: email.required().messages({ 'string.empty': 'Не указан email' }),
    phone: phone.required().messages({ 'string.empty': 'Не указан телефон' }),
    address: Joi.string().trim().max(500).required().messages({ 'string.empty': 'Не указан адрес' }),
    total: Joi.number().min(0).max(100000000).required(),
    comment: Joi.string().max(1000).optional().allow(''),
  }),
});

export const validateProductBody = celebrate({
  [Segments.BODY]: Joi.object().keys({
    title: Joi.string().trim().required().min(2).max(30).messages({
      'string.min': 'Минимальная длина поля "title" - 2',
      'string.max': 'Максимальная длина поля "title" - 30',
      'string.empty': 'Поле "title" должно быть заполнено',
    }),
    image: Joi.object().keys({
      fileName: Joi.string().max(200).required(),
      originalName: Joi.string().max(100).required(),
    }),
    category: Joi.string().trim().max(50).required().messages({ 'string.empty': 'Поле "category" должно быть заполнено' }),
    description: Joi.string().trim().max(2000).required().messages({ 'string.empty': 'Поле "description" должно быть заполнено' }),
    price: Joi.number().min(0).max(100000000).allow(null),
  }),
});

export const validateProductUpdateBody = celebrate({
  [Segments.BODY]: Joi.object().keys({
    title: Joi.string().trim().min(2).max(30),
    image: Joi.object().keys({
      fileName: Joi.string().max(200).required(),
      originalName: Joi.string().max(100).required(),
    }),
    category: Joi.string().trim().max(50),
    description: Joi.string().trim().max(2000),
    price: Joi.number().min(0).max(100000000).allow(null),
  }),
});

export const validateObjId = celebrate({
  [Segments.PARAMS]: Joi.object().keys({ productId: objectId.required() }),
});

export const validateUserBody = celebrate({
  [Segments.BODY]: Joi.object().keys({
    name,
    password: Joi.string().min(6).max(100).required().messages({ 'string.empty': 'Поле "password" должно быть заполнено' }),
    email: email.required().messages({ 'string.empty': 'Поле "email" должно быть заполнено' }),
  }),
});

export const validateAuthentication = celebrate({
  [Segments.BODY]: Joi.object().keys({
    email: email.required().messages({ 'any.required': 'Поле "email" должно быть заполнено' }),
    password: Joi.string().max(100).required().messages({ 'string.empty': 'Поле "password" должно быть заполнено' }),
  }),
});