import { DataTypes, Model, Sequelize, ModelStatic } from 'sequelize';

class Product extends Model {
  declare id: string;
  declare name: string;
  declare description: string;
  declare price: number;
  declare category: 'Detox Kits' | 'Herbal Teas' | 'Wellness Soaps' | 'Ayurvedic Oils' | 'Sleep & Stress Relief Products';
  declare stock: number;
  declare created_at?: Date;
  declare updated_at?: Date;

  static associate?: (models: Record<string, ModelStatic<Model>>) => void;

  static initModel(sequelize: Sequelize): typeof Product {
    return this.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        price: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: false,
        },
        category: {
          type: DataTypes.ENUM(
            'Detox Kits',
            'Herbal Teas',
            'Wellness Soaps',
            'Ayurvedic Oils',
            'Sleep & Stress Relief Products'
          ),
          allowNull: false,
        },
        stock: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
      },
      {
        sequelize,
        tableName: 'products',
        timestamps: false,
      }
    );
  }
}

export default Product;
