import { DataTypes, Model, Sequelize, ModelStatic } from 'sequelize';

class Profile extends Model {
  declare id: string;
  declare user_id: string;
  declare name: string;
  declare age: number;
  declare gender: string;
  declare lifestyle_type: 'Student' | 'Working Professional' | 'Founder' | 'Homemaker';
  declare wellness_goal: 'Stress' | 'Sleep' | 'Digestion' | 'Weight' | 'Detox' | 'Energy';
  declare created_at?: Date;
  declare updated_at?: Date;

  static associate?: (models: Record<string, ModelStatic<Model>>) => void;

  static initModel(sequelize: Sequelize): typeof Profile {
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
          unique: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        age: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        gender: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        lifestyle_type: {
          type: DataTypes.ENUM('Student', 'Working Professional', 'Founder', 'Homemaker'),
          allowNull: false,
        },
        wellness_goal: {
          type: DataTypes.ENUM('Stress', 'Sleep', 'Digestion', 'Weight', 'Detox', 'Energy'),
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
        tableName: 'profiles',
        timestamps: false,
      }
    );
  }
}

export default Profile;
