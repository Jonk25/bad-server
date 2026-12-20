import { Router } from 'express';
import { roleGuardMiddleware } from '../middlewares/auth';
import { Role } from '../models/user'; 
import { getOrders, getOrdersCurrentUser, getOrderByNumber, getOrderCurrentUserByNumber, createOrder, updateOrder, deleteOrder } from '../controllers/order';
import { validateOrderBody, validateObjId } from '../middlewares/validations';

const orderRouter = Router();

orderRouter.get('/', roleGuardMiddleware(Role.Admin), getOrders);
orderRouter.get('/all', roleGuardMiddleware(Role.Admin), getOrders);
orderRouter.get('/my', getOrdersCurrentUser);
orderRouter.get('/:orderNumber', getOrderByNumber);
orderRouter.get('/my/:orderNumber', getOrderCurrentUserByNumber);
orderRouter.post('/', validateOrderBody, createOrder);
orderRouter.patch('/:orderNumber', updateOrder);
orderRouter.delete('/:id', validateObjId, deleteOrder);

export default orderRouter;