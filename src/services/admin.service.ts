import User from '../models/user.model';
import Profile from '../models/profile.model';
import Assessment from '../models/assessment.model';
import Result from '../models/result.model';
import Order from '../models/order.model';
import OrderItem from '../models/order-item.model';
import Product from '../models/product.model';

export class AdminService {
  async getAllUsers(): Promise<User[]> {
    return User.findAll({
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Profile,
          as: 'profile',
        },
      ],
      order: [['created_at', 'DESC']],
    });
  }

  async getAllAssessments(): Promise<Assessment[]> {
    return Assessment.findAll({
      order: [['created_at', 'DESC']],
      include: [
        {
          model: Result,
          as: 'result',
        },
        {
          model: User,
          as: 'user',
          attributes: ['email'],
          include: [{ model: Profile, as: 'profile', attributes: ['name'] }],
        },
      ],
    });
  }

  async getAllOrders(): Promise<Order[]> {
    return Order.findAll({
      order: [['created_at', 'DESC']],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['email'],
          include: [{ model: Profile, as: 'profile', attributes: ['name'] }],
        },
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Product, as: 'product' }],
        },
      ],
    });
  }

  async updateOrderStatus(orderId: string, status: 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled'): Promise<Order> {
    const validStatuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status: ${status}. Must be one of ${validStatuses.join(', ')}`);
    }

    const order = await Order.findByPk(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    await order.update({
      status,
      updated_at: new Date(),
    });

    // Re-fetch with items and products
    const updatedOrder = await Order.findByPk(orderId, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Product, as: 'product' }],
        },
      ],
    });

    return updatedOrder!;
  }
}
