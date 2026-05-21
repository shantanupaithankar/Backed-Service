import { FastifyReply, FastifyRequest } from 'fastify';
import { AuthService } from '../services/auth.service';

const authService = new AuthService();

export class AuthController {
  async signup(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { email, password } = request.body as any;

      if (!email || !password) {
        return reply.status(400).send({
          message: 'Email and password are required',
        });
      }

      const result = await authService.signup({ email, password });
      return reply.status(201).send({
        message: 'User created successfully',
        data: result,
      });
    } catch (error: any) {
      return reply.status(400).send({
        message: error.message || 'Error occurred during signup',
      });
    }
  }

  async login(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { email, password } = request.body as any;

      if (!email || !password) {
        return reply.status(400).send({
          message: 'Email and password are required',
        });
      }

      const result = await authService.login({ email, password });
      return reply.status(200).send({
        message: 'Login successful',
        data: result,
      });
    } catch (error: any) {
      return reply.status(401).send({
        message: error.message || 'Invalid email or password',
      });
    }
  }
}
