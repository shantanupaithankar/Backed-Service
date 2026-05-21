import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { ProductController } from '../controllers/product.controller';
import { decodeToken } from '../middleware/verify-token';

const controller = new ProductController();

export default async function productRoutes(fastify: FastifyInstance, opts: FastifyPluginOptions) {
  fastify.get('/', (req, rep) => controller.getAllProducts(req, rep));
  fastify.get('/:id', (req, rep) => controller.getProductById(req, rep));
  fastify.post('/', { preHandler: [decodeToken] }, (req, rep) => controller.addProduct(req, rep));
}
