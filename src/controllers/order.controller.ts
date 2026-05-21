import { FastifyReply, FastifyRequest } from 'fastify';
import { OrderService } from '../services/order.service';

const orderService = new OrderService();

export class OrderController {
  async placeOrder(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = request.user?.user_id;
      if (!userId) {
        return reply.status(401).send({ message: 'Unauthorized' });
      }

      const order = await orderService.placeOrder(userId);
      return reply.status(201).send({
        message: 'Order placed successfully',
        data: order,
      });
    } catch (error: any) {
      return reply.status(400).send({
        message: error.message || 'Error occurred while placing order',
      });
    }
  }

  async getOrderHistory(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = request.user?.user_id;
      if (!userId) {
        return reply.status(401).send({ message: 'Unauthorized' });
      }

      const history = await orderService.getOrderHistory(userId);
      return reply.status(200).send({
        message: 'Order history retrieved successfully',
        data: history,
      });
    } catch (error: any) {
      return reply.status(500).send({
        message: error.message || 'Error occurred while fetching order history',
      });
    }
  }
}
