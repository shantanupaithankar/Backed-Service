import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import authRoutes from './auth.route';
import profileRoutes from './profile.route';
import assessmentRoutes from './assessment.route';
import productRoutes from './product.route';
import cartRoutes from './cart.route';
import orderRoutes from './order.route';
import adminRoutes from './admin.route';

export default async function routes(fastify: FastifyInstance, opts: FastifyPluginOptions) {
  // Health check endpoint
  fastify.get('/health', async (request, reply) => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // Register feature routes
  fastify.register(authRoutes, { prefix: '/auth' });
  fastify.register(profileRoutes, { prefix: '/profile' });
  fastify.register(assessmentRoutes, { prefix: '/wellness' });
  fastify.register(productRoutes, { prefix: '/products' });
  fastify.register(cartRoutes, { prefix: '/cart' });
  fastify.register(orderRoutes, { prefix: '/orders' });
  fastify.register(adminRoutes, { prefix: '/admin' });
}
