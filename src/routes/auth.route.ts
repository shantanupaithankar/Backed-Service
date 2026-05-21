import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { AuthController } from '../controllers/auth.controller';

const controller = new AuthController();

export default async function authRoutes(fastify: FastifyInstance, opts: FastifyPluginOptions) {
  fastify.post('/signup', (req, rep) => controller.signup(req, rep));
  fastify.post('/login', (req, rep) => controller.login(req, rep));
}
