import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { ordersController } from './orders.controller.js';
import {
  createOrderSchema,
  orderIdParamsSchema,
  updateOrderSchema,
} from './orders.schema.js';

export const ordersRouter = Router();

ordersRouter.use(authenticate);

ordersRouter.get('/', ordersController.list);
ordersRouter.post('/', validate(createOrderSchema), ordersController.create);
ordersRouter.patch(
  '/:id',
  validate(orderIdParamsSchema, 'params'),
  validate(updateOrderSchema),
  ordersController.update,
);
ordersRouter.delete(
  '/:id',
  validate(orderIdParamsSchema, 'params'),
  ordersController.remove,
);