import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { AssessmentController } from '../controllers/assessment.controller';
import { decodeToken } from '../middleware/verify-token';

const controller = new AssessmentController();

export default async function assessmentRoutes(fastify: FastifyInstance, opts: FastifyPluginOptions) {
  fastify.post('/submit', { preHandler: [decodeToken] }, (req, rep) => controller.submitAssessment(req, rep));
  fastify.get('/history', { preHandler: [decodeToken] }, (req, rep) => controller.getHistory(req, rep));
  fastify.get('/result', { preHandler: [decodeToken] }, (req, rep) => controller.getLatestResult(req, rep));
}
