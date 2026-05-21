import { DataTypes, Model, Sequelize, ModelStatic } from 'sequelize';

class ChangeLogsModel extends Model {
  declare id: number;
  declare filename: string;
  declare checksum: string;
  declare environment: string;
  declare executed_by: string;
  declare execution_status: string;
  declare executed_at?: Date;

  static associate?: (models: Record<string, ModelStatic<Model>>) => void;

  static initModel(sequelize: Sequelize): typeof ChangeLogsModel {
    return this.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        filename: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        checksum: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        environment: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        executed_by: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        execution_status: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        executed_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
          field: 'executed_at',
        },
      },
      {
        sequelize,
        tableName: 'changelogs',
        timestamps: false,
      }
    );
  }
}

export default ChangeLogsModel;
