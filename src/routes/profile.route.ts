import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { ProfileController } from '../controllers/profile.controller';
import { decodeToken } from '../middleware/verify-token';

const controller = new ProfileController();

export default async function profileRoutes(fastify: FastifyInstance, opts: FastifyPluginOptions) {
  fastify.post('/', { preHandler: [decodeToken] }, (req, rep) => controller.upsertProfile(req, rep));
  fastify.get('/', { preHandler: [decodeToken] }, (req, rep) => controller.getProfile(req, rep));
}
