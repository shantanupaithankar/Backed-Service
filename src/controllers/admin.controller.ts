import { FastifyReply, FastifyRequest } from 'fastify';
import { AdminService } from '../services/admin.service';

const adminService = new AdminService();

export class AdminController {
  private verifyAdmin(request: FastifyRequest, reply: FastifyReply): boolean {
    if (!request.user) {
      reply.status(401).send({ message: 'Unauthorized' });
      return false;
    }
    if (request.user.user_type !== 'admin') {
      reply.status(403).send({ message: 'Forbidden - Admin access required' });
      return false;
    }
    return true;
  }

  async getAllUsers(request: FastifyRequest, reply: FastifyReply) {
    if (!this.verifyAdmin(request, reply)) return;

    try {
      const users = await adminService.getAllUsers();
      return reply.status(200).send({
        message: 'All users retrieved successfully',
        data: users,
      });
    } catch (error: any) {
      return reply.status(500).send({
        message: error.message || 'Error occurred while retrieving users',
      });
    }
  }

  async getAllAssessments(request: FastifyRequest, reply: FastifyReply) {
    if (!this.verifyAdmin(request, reply)) return;

    try {
      const assessments = await adminService.getAllAssessments();
      return reply.status(200).send({
        message: 'All assessment submissions retrieved successfully',
        data: assessments,
      });
    } catch (error: any) {
      return reply.status(500).send({
        message: error.message || 'Error occurred while retrieving assessments',
      });
    }
  }

  async getAllOrders(request: FastifyRequest, reply: FastifyReply) {
    if (!this.verifyAdmin(request, reply)) return;

    try {
      const orders = await adminService.getAllOrders();
      return reply.status(200).send({
        message: 'All orders retrieved successfully',
        data: orders,
      });
    } catch (error: any) {
      return reply.status(500).send({
        message: error.message || 'Error occurred while retrieving orders',
      });
    }
  }

  async updateOrderStatus(request: FastifyRequest, reply: FastifyReply) {
    if (!this.verifyAdmin(request, reply)) return;

    try {
      const { orderId } = request.params as any;
      const { status } = request.body as any;

      if (!orderId || !status) {
        return reply.status(400).send({
          message: 'Order ID and status are required',
        });
      }

      const updatedOrder = await adminService.updateOrderStatus(orderId, status);
      return reply.status(200).send({
        message: `Order status updated to "${status}" successfully`,
        data: updatedOrder,
      });
    } catch (error: any) {
      return reply.status(400).send({
        message: error.message || 'Error occurred while updating order status',
      });
    }
  }
}
