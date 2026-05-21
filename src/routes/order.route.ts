import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { OrderController } from '../controllers/order.controller';
import { decodeToken } from '../middleware/verify-token';

const controller = new OrderController();

export default async function orderRoutes(fastify: FastifyInstance, opts: FastifyPluginOptions) {
  fastify.post('/', { preHandler: [decodeToken] }, (req, rep) => controller.placeOrder(req, rep));
  fastify.get('/', { preHandler: [decodeToken] }, (req, rep) => controller.getOrderHistory(req, rep));
}
