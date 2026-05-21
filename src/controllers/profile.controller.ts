import { FastifyReply, FastifyRequest } from 'fastify';
import { ProfileService } from '../services/profile.service';

const profileService = new ProfileService();

export class ProfileController {
  async upsertProfile(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = request.user?.user_id;
      if (!userId) {
        return reply.status(401).send({ message: 'Unauthorized' });
      }

      const { name, age, gender, lifestyle_type, wellness_goal } = request.body as any;

      // Basic validations
      if (!name || age === undefined || !gender || !lifestyle_type || !wellness_goal) {
        return reply.status(400).send({
          message: 'All fields (name, age, gender, lifestyle_type, wellness_goal) are required',
        });
      }

      const validLifestyles = ['Student', 'Working Professional', 'Founder', 'Homemaker'];
      if (!validLifestyles.includes(lifestyle_type)) {
        return reply.status(400).send({
          message: `lifestyle_type must be one of: ${validLifestyles.join(', ')}`,
        });
      }

      const validGoals = ['Stress', 'Sleep', 'Digestion', 'Weight', 'Detox', 'Energy'];
      if (!validGoals.includes(wellness_goal)) {
        return reply.status(400).send({
          message: `wellness_goal must be one of: ${validGoals.join(', ')}`,
        });
      }

      const profile = await profileService.upsertProfile(userId, {
        name,
        age: Number(age),
        gender,
        lifestyle_type,
        wellness_goal,
      });

      return reply.status(200).send({
        message: 'Profile saved successfully',
        data: profile,
      });
    } catch (error: any) {
      return reply.status(400).send({
        message: error.message || 'Error occurred while saving profile',
      });
    }
  }

  async getProfile(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = request.user?.user_id;
      if (!userId) {
        return reply.status(401).send({ message: 'Unauthorized' });
      }

      const profile = await profileService.getProfile(userId);
      if (!profile) {
        return reply.status(404).send({
          message: 'Profile not found. Please create your profile first.',
        });
      }

      return reply.status(200).send({
        message: 'Profile retrieved successfully',
        data: profile,
      });
    } catch (error: any) {
      return reply.status(500).send({
        message: error.message || 'Error occurred while fetching profile',
      });
    }
  }
}
