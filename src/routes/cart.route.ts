import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { CartController } from '../controllers/cart.controller';
import { decodeToken } from '../middleware/verify-token';

const controller = new CartController();

export default async function cartRoutes(fastify: FastifyInstance, opts: FastifyPluginOptions) {
  fastify.post('/', { preHandler: [decodeToken] }, (req, rep) => controller.addToCart(req, rep));
  fastify.get('/', { preHandler: [decodeToken] }, (req, rep) => controller.getCart(req, rep));
  fastify.delete('/:productId', { preHandler: [decodeToken] }, (req, rep) => controller.removeFromCart(req, rep));
}
