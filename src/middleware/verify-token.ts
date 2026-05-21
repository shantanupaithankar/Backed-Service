import { FastifyReply, FastifyRequest } from 'fastify'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
import { DecodedToken } from "../interfaces/decode-token.interface";

dotenv.config();
declare module 'fastify' {
  interface FastifyRequest {
    user?: any;
  }
}
dotenv.config();

export const decodeToken = async (request: FastifyRequest, reply: FastifyReply) => {
  
  const authHeader = request.headers?.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return reply.status(401).send({
      message: "Authorization token is missing or invalid format.",
    });
  }

    const token = authHeader.split(" ")[1];
    const rawSecret = process.env.JWT_SECRET || "JWT_SECRET_1234";
    const secretKey = rawSecret.replace(/^['"]|['"]$/g, '');

    try {
        const decoded = jwt.verify(token, secretKey) as any;
        if (decoded) {
            const user: DecodedToken = {
                user_id: decoded.user_id,
                user_type: decoded.user_type,
                clients: decoded.clients || [],
            };
            request.user = user;
            return user;
        }

        return reply.status(401).send({
            is_token_expired: true,
            message: 'Invalid or expired refresh token',
        });
    } catch (error: any) {
      request.log.error('JWT Verification Error:', error);
      if (error.name === 'TokenExpiredError') {
         return reply.status(401).send({
            is_token_expired: true,
            message: 'Invalid or expired refresh token',
         });
      }

      return reply.status(401).send({
        message: 'Unauthorized - Invalid token',
        details: error.message
      });
    }
};