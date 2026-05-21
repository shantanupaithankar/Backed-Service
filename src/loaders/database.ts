
import { FastifyInstance } from "fastify";
import sequelizePlugin from "../plugins/sequelize-plugin";
import modelInitializationPlugin from "../plugins/modelinitializer-plugin";

export async function initializeDatabase(app: FastifyInstance) {
  try {
    const cleanEnv = (val?: string) => val ? val.replace(/^['"]|['"]$/g, '') : '';
    
    const host = cleanEnv(process.env.DATABASE_HOST) || 'localhost';
    const port = Number(cleanEnv(process.env.DATABASE_PORT)) || 5432;
    const username = cleanEnv(process.env.DATABASE_USER) || 'postgres';
    const password = cleanEnv(process.env.DATABASE_PASSWORD) || '';
    const database = cleanEnv(process.env.DATABASE_NAME) || 'qa';

    // Register Sequelize plugin with direct environment variables
    await app.register(sequelizePlugin, {
      host,
      port,
      username,
      password,
      database,
      dialect: "postgres",
    });

    try {
      await app.register(modelInitializationPlugin);
      app.log.info('Database connection and models initialized successfully');
    } catch (modelError) {
      (app.log as any).error('Failed to initialize models:', modelError);
      throw modelError;
    }
  } catch (error) {
    (app.log as any).error('Failed to initialize database connection:', error);
    throw error;
  }
}



