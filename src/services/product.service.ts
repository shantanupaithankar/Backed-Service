import Product from '../models/product.model';
import { Product as ProductInterface } from '../interfaces/product.interface';

export class ProductService {
  private dummyProducts = [
    {
      name: 'Panchakarma Detox Kit',
      description: 'A complete 7-day Ayurvedic detoxification program designed to cleanse the body and restart digestion.',
      price: 49.99,
      category: 'Detox Kits' as const,
      stock: 120,
    },
    {
      name: 'Organic Shanti Herbal Tea',
      description: 'A soothing blend of chamomile, peppermint, and licorice root to calm the mind and ease tension.',
      price: 12.99,
      category: 'Herbal Teas' as const,
      stock: 350,
    },
    {
      name: 'Neem & Turmeric Wellness Soap',
      description: 'Handcrafted wellness soap loaded with neem extracts and turmeric to naturally purify and nourish the skin.',
      price: 6.50,
      category: 'Wellness Soaps' as const,
      stock: 500,
    },
    {
      name: 'Brahmi & Sesame Hair Oil',
      description: 'Traditional hair oil formula to enrich hair roots, promote sleep, and relieve daily mental stress.',
      price: 22.00,
      category: 'Ayurvedic Oils' as const,
      stock: 180,
    },
    {
      name: 'Nidra Sleep & Stress Relief Capsules',
      description: 'A synergy of Ashwagandha and Valerian root extracts formulated to support healthy sleep cycles and lower cortisol.',
      price: 18.99,
      category: 'Sleep & Stress Relief Products' as const,
      stock: 250,
    },
  ];

  async seedIfEmpty(): Promise<void> {
    const count = await Product.count();
    if (count === 0) {
      await Product.bulkCreate(this.dummyProducts);
    }
  }

  async getAllProducts(category?: string): Promise<ProductInterface[]> {
    await this.seedIfEmpty();
    const filter = category ? { where: { category } } : {};
    const products = await Product.findAll(filter);
    return products.map((p) => p.toJSON() as ProductInterface);
  }

  async getProductById(id: string): Promise<ProductInterface | null> {
    const product = await Product.findByPk(id);
    return product ? (product.toJSON() as ProductInterface) : null;
  }

  async addProduct(data: ProductInterface): Promise<ProductInterface> {
    const product = await Product.create({
      name: data.name,
      description: data.description,
      price: data.price,
      category: data.category,
      stock: data.stock,
    });
    return product.toJSON() as ProductInterface;
  }
}
