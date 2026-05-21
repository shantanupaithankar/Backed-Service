import { DataTypes, Model, Sequelize, ModelStatic } from 'sequelize';

class Order extends Model {
  declare id: string;
  declare user_id: string;
  declare status: 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';
  declare total_price: number;
  declare created_at?: Date;
  declare updated_at?: Date;

  static associate?: (models: Record<string, ModelStatic<Model>>) => void;

  static initModel(sequelize: Sequelize): typeof Order {
    return this.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        user_id: {
          type: DataTypes.UUID,
          allowNull: false,
        },
        status: {
          type: DataTypes.ENUM('Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'),
          allowNull: false,
          defaultValue: 'Pending',
        },
        total_price: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: false,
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
        tableName: 'orders',
        timestamps: false,
      }
    );
  }
}

export default Order;
