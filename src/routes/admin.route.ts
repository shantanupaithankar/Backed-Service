import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { AdminController } from '../controllers/admin.controller';
import { decodeToken } from '../middleware/verify-token';

const controller = new AdminController();

export default async function adminRoutes(fastify: FastifyInstance, opts: FastifyPluginOptions) {
  fastify.get('/users', { preHandler: [decodeToken] }, (req, rep) => controller.getAllUsers(req, rep));
  fastify.get('/assessments', { preHandler: [decodeToken] }, (req, rep) => controller.getAllAssessments(req, rep));
  fastify.get('/orders', { preHandler: [decodeToken] }, (req, rep) => controller.getAllOrders(req, rep));
  fastify.put('/orders/:orderId/status', { preHandler: [decodeToken] }, (req, rep) => controller.updateOrderStatus(req, rep));
}
