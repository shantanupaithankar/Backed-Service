import { DataTypes, Model, Sequelize, ModelStatic } from 'sequelize';

class User extends Model {
  declare id: string;
  declare email: string;
  declare password?: string;
  declare user_type: 'user' | 'admin';
  declare created_at?: Date;
  declare updated_at?: Date;

  static associate?: (models: Record<string, ModelStatic<Model>>) => void;

  static initModel(sequelize: Sequelize): typeof User {
    return this.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        email: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
        },
        password: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        user_type: {
          type: DataTypes.ENUM('user', 'admin'),
          defaultValue: 'user',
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
        tableName: 'users',
        timestamps: false,
      }
    );
  }
}

export default User;
