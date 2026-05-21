import { FastifyReply, FastifyRequest } from 'fastify';
import { ProductService } from '../services/product.service';

const productService = new ProductService();

export class ProductController {
  async getAllProducts(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { category } = request.query as any;
      const products = await productService.getAllProducts(category);
      return reply.status(200).send({
        message: 'Products retrieved successfully',
        data: products,
      });
    } catch (error: any) {
      return reply.status(500).send({
        message: error.message || 'Error occurred while fetching products',
      });
    }
  }

  async getProductById(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      if (!id) {
        return reply.status(400).send({ message: 'Product ID is required' });
      }

      const product = await productService.getProductById(id);
      if (!product) {
        return reply.status(404).send({ message: 'Product not found' });
      }

      return reply.status(200).send({
        message: 'Product retrieved successfully',
        data: product,
      });
    } catch (error: any) {
      return reply.status(500).send({
        message: error.message || 'Error occurred while fetching product details',
      });
    }
  }

  async addProduct(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { name, description, price, category, stock } = request.body as any;

      if (!name || !description || price === undefined || !category || stock === undefined) {
        return reply.status(400).send({
          message: 'All fields (name, description, price, category, stock) are required',
        });
      }

      const validCategories = [
        'Detox Kits',
        'Herbal Teas',
        'Wellness Soaps',
        'Ayurvedic Oils',
        'Sleep & Stress Relief Products',
      ];
      if (!validCategories.includes(category)) {
        return reply.status(400).send({
          message: `category must be one of: ${validCategories.join(', ')}`,
        });
      }

      const product = await productService.addProduct({
        name,
        description,
        price: Number(price),
        category,
        stock: Number(stock),
      });

      return reply.status(201).send({
        message: 'Product created successfully',
        data: product,
      });
    } catch (error: any) {
      return reply.status(400).send({
        message: error.message || 'Error occurred while adding product',
      });
    }
  }
}
