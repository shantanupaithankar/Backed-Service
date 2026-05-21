import { getSequelize } from '../plugins/sequelize-plugin';
import Order from '../models/order.model';
import OrderItem from '../models/order-item.model';
import Product from '../models/product.model';
import Cart from '../models/cart.model';
import { Order as OrderInterface } from '../interfaces/order.interface';

export class OrderService {
  async placeOrder(userId: string): Promise<OrderInterface> {
    const sequelize = getSequelize();
    const transaction = await sequelize.transaction();

    try {
      // 1. Fetch user's cart items
      const cartItems = await Cart.findAll({
        where: { user_id: userId },
        include: [{ model: Product, as: 'product' }],
        transaction,
      });

      if (!cartItems || cartItems.length === 0) {
        throw new Error('Your cart is empty. Add products to place an order.');
      }

      // 2. Compute total price and validate stock levels
      let totalPrice = 0;
      const itemsToCreate: any[] = [];
      const productsToUpdate: { product: Product; newStock: number }[] = [];

      for (const item of cartItems) {
        const product: any = item.product;
        if (!product) {
          throw new Error('Product in cart not found in database');
        }

        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for product "${product.name}". Available: ${product.stock}, requested: ${item.quantity}`);
        }

        const price = Number(product.price);
        totalPrice += price * item.quantity;

        itemsToCreate.push({
          product_id: product.id,
          quantity: item.quantity,
          price: price,
        });

        productsToUpdate.push({
          product,
          newStock: product.stock - item.quantity,
        });
      }

      // 3. Create the Order
      const order = await Order.create(
        {
          user_id: userId,
          status: 'Pending',
          total_price: totalPrice,
        },
        { transaction }
      );

      // 4. Create OrderItems
      const orderItems = itemsToCreate.map((item) => ({
        ...item,
        order_id: order.id,
      }));
      await OrderItem.bulkCreate(orderItems, { transaction });

      // 5. Decrement Product Stock levels
      for (const update of productsToUpdate) {
        await update.product.update({ stock: update.newStock }, { transaction });
      }

      // 6. Clear user's cart
      await Cart.destroy({
        where: { user_id: userId },
        transaction,
      });

      await transaction.commit();

      // Fetch the complete order with items and products to return
      const completeOrder = await Order.findByPk(order.id, {
        include: [
          {
            model: OrderItem,
            as: 'items',
            include: [{ model: Product, as: 'product' }],
          },
        ],
      });

      return completeOrder?.toJSON() as OrderInterface;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getOrderHistory(userId: string): Promise<OrderInterface[]> {
    const orders = await Order.findAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Product, as: 'product' }],
        },
      ],
    });
    return orders.map((o) => o.toJSON() as OrderInterface);
  }
}
