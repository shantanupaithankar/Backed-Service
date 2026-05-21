import { DataTypes, Model, Sequelize, ModelStatic } from 'sequelize';

class Result extends Model {
  declare id: string;
  declare user_id: string;
  declare assessment_id: string;
  declare wellness_score: number;
  declare vata_percentage: number;
  declare pitta_percentage: number;
  declare kapha_percentage: number;
  declare lifestyle_suggestions: string[];
  declare created_at?: Date;

  static associate?: (models: Record<string, ModelStatic<Model>>) => void;

  static initModel(sequelize: Sequelize): typeof Result {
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
        assessment_id: {
          type: DataTypes.UUID,
          allowNull: false,
        },
        wellness_score: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        vata_percentage: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        pitta_percentage: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        kapha_percentage: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        lifestyle_suggestions: {
          type: DataTypes.JSONB,
          allowNull: false,
        },
        created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
      },
      {
        sequelize,
        tableName: 'results',
        timestamps: false,
      }
    );
  }
}

export default Result;
