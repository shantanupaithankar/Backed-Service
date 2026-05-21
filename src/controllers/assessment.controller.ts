import { FastifyReply, FastifyRequest } from 'fastify';
import { AssessmentService } from '../services/assessment.service';

const assessmentService = new AssessmentService();

export class AssessmentController {
  async submitAssessment(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = request.user?.user_id;
      if (!userId) {
        return reply.status(401).send({ message: 'Unauthorized' });
      }

      const {
        sleep_quality,
        stress_level,
        digestion_status,
        energy_level,
        daily_activity_level,
        water_intake,
      } = request.body as any;

      // Basic validations
      if (
        !sleep_quality ||
        !stress_level ||
        !digestion_status ||
        !energy_level ||
        !daily_activity_level ||
        !water_intake
      ) {
        return reply.status(400).send({
          message: 'All fields (sleep_quality, stress_level, digestion_status, energy_level, daily_activity_level, water_intake) are required',
        });
      }

      const result = await assessmentService.submitAssessment(userId, {
        sleep_quality,
        stress_level,
        digestion_status,
        energy_level,
        daily_activity_level,
        water_intake,
      });

      return reply.status(201).send({
        message: 'Assessment submitted successfully. Here are your wellness results.',
        data: result,
      });
    } catch (error: any) {
      return reply.status(400).send({
        message: error.message || 'Error occurred while submitting assessment',
      });
    }
  }

  async getHistory(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = request.user?.user_id;
      if (!userId) {
        return reply.status(401).send({ message: 'Unauthorized' });
      }

      const history = await assessmentService.getHistory(userId);
      return reply.status(200).send({
        message: 'Assessment history retrieved successfully',
        data: history,
      });
    } catch (error: any) {
      return reply.status(500).send({
        message: error.message || 'Error occurred while fetching assessment history',
      });
    }
  }

  async getLatestResult(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = request.user?.user_id;
      if (!userId) {
        return reply.status(401).send({ message: 'Unauthorized' });
      }

      const result = await assessmentService.getLatestResult(userId);
      if (!result) {
        return reply.status(404).send({
          message: 'No wellness results found. Please complete an assessment first.',
        });
      }

      return reply.status(200).send({
        message: 'Latest wellness results retrieved successfully',
        data: result,
      });
    } catch (error: any) {
      return reply.status(500).send({
        message: error.message || 'Error occurred while fetching latest results',
      });
    }
  }
}
