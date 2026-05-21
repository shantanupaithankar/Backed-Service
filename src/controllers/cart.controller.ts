import { FastifyReply, FastifyRequest } from 'fastify';
import { CartService } from '../services/cart.service';

const cartService = new CartService();

export class CartController {
  async addToCart(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = request.user?.user_id;
      if (!userId) {
        return reply.status(401).send({ message: 'Unauthorized' });
      }

      const { product_id, quantity } = request.body as any;

      if (!product_id || !quantity) {
        return reply.status(400).send({
          message: 'product_id and quantity are required',
        });
      }

      const item = await cartService.addToCart(userId, product_id, Number(quantity));
      return reply.status(200).send({
        message: 'Item added to cart successfully',
        data: item,
      });
    } catch (error: any) {
      return reply.status(400).send({
        message: error.message || 'Error occurred while adding to cart',
      });
    }
  }

  async getCart(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = request.user?.user_id;
      if (!userId) {
        return reply.status(401).send({ message: 'Unauthorized' });
      }

      const cart = await cartService.getCart(userId);
      return reply.status(200).send({
        message: 'Cart retrieved successfully',
        data: cart,
      });
    } catch (error: any) {
      return reply.status(500).send({
        message: error.message || 'Error occurred while retrieving cart',
      });
    }
  }

  async removeFromCart(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = request.user?.user_id;
      if (!userId) {
        return reply.status(401).send({ message: 'Unauthorized' });
      }

      const { productId } = request.params as any;
      if (!productId) {
        return reply.status(400).send({ message: 'Product ID parameter is required' });
      }

      await cartService.removeFromCart(userId, productId);
      return reply.status(200).send({
        message: 'Item removed from cart successfully',
      });
    } catch (error: any) {
      return reply.status(400).send({
        message: error.message || 'Error occurred while removing from cart',
      });
    }
  }
}
