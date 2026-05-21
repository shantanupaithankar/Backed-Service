import { DataTypes, Model, Sequelize, ModelStatic } from 'sequelize';

class Cart extends Model {
  declare id: string;
  declare user_id: string;
  declare product_id: string;
  declare quantity: number;
  declare created_at?: Date;
  declare updated_at?: Date;
  declare product?: any;

  static associate?: (models: Record<string, ModelStatic<Model>>) => void;

  static initModel(sequelize: Sequelize): typeof Cart {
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
        product_id: {
          type: DataTypes.UUID,
          allowNull: false,
        },
        quantity: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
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
        tableName: 'carts',
        timestamps: false,
      }
    );
  }
}

export default Cart;
