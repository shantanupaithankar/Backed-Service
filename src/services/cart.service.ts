import Cart from '../models/cart.model';
import Product from '../models/product.model';
import { Cart as CartInterface } from '../interfaces/cart.interface';

export class CartService {
  async addToCart(userId: string, productId: string, quantity: number): Promise<CartInterface> {
    // Validate product existence
    const product = await Product.findByPk(productId);
    if (!product) {
      throw new Error('Product not found');
    }

    if (product.stock < quantity) {
      throw new Error(`Insufficient stock. Only ${product.stock} items available.`);
    }

    let cartItem = await Cart.findOne({
      where: { user_id: userId, product_id: productId },
    });

    if (cartItem) {
      const newQuantity = cartItem.quantity + quantity;
      if (product.stock < newQuantity) {
        throw new Error(`Cannot add more. Insufficient stock. Only ${product.stock} items available.`);
      }
      await cartItem.update({
        quantity: newQuantity,
        updated_at: new Date(),
      });
    } else {
      cartItem = await Cart.create({
        user_id: userId,
        product_id: productId,
        quantity,
      });
    }

    return cartItem.toJSON() as CartInterface;
  }

  async getCart(userId: string): Promise<any[]> {
    return Cart.findAll({
      where: { user_id: userId },
      include: [
        {
          model: Product,
          as: 'product',
        },
      ],
    });
  }

  async removeFromCart(userId: string, productId: string): Promise<void> {
    const deletedCount = await Cart.destroy({
      where: { user_id: userId, product_id: productId },
    });
    
    if (deletedCount === 0) {
      throw new Error('Item not found in your cart');
    }
  }

  async clearCart(userId: string): Promise<void> {
    await Cart.destroy({
      where: { user_id: userId },
    });
  }
}
