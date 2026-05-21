import { DataTypes, Model, Sequelize, ModelStatic } from 'sequelize';

class Assessment extends Model {
  declare id: string;
  declare user_id: string;
  declare sleep_quality: string;
  declare stress_level: string;
  declare digestion_status: string;
  declare energy_level: string;
  declare daily_activity_level: string;
  declare water_intake: string;
  declare created_at?: Date;

  static associate?: (models: Record<string, ModelStatic<Model>>) => void;

  static initModel(sequelize: Sequelize): typeof Assessment {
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
        sleep_quality: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        stress_level: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        digestion_status: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        energy_level: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        daily_activity_level: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        water_intake: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
      },
      {
        sequelize,
        tableName: 'assessments',
        timestamps: false,
      }
    );
  }
}

export default Assessment;
