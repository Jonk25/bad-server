import { Router } from 'express';
import { roleGuardMiddleware } from '../middlewares/auth';
import { Role } from '../models/user'; // ← добавить импорт
import { getCustomers, getCustomerById, updateCustomer, deleteCustomer } from '../controllers/customers';

const customerRouter = Router();

customerRouter.get('/', roleGuardMiddleware(Role.Admin), getCustomers);
customerRouter.get('/:id', roleGuardMiddleware(Role.Admin), getCustomerById);
customerRouter.patch('/:id', roleGuardMiddleware(Role.Admin), updateCustomer);
customerRouter.delete('/:id', roleGuardMiddleware(Role.Admin), deleteCustomer);

export default customerRouter;