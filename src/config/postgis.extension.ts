import { FastifyPluginAsync } from "fastify";
import { Sequelize } from "sequelize";
import logger from "../plugins/logger-plugins";

const log = logger;
interface PostGISOptions {}
let postgisEnabled = false;
let postgisChecked = false;
/**
 * Enable PostGIS extension in the database
 * @param sequelize - Sequelize instance
 */
export async function enablePostGIS(sequelize: Sequelize): Promise<boolean> {
  // If we've already checked and enabled PostGIS, skip
  if (postgisChecked) {
    return postgisEnabled;
  }
  
  try {
    // Check if PostGIS extension is already enabled
    const [result]: any = await sequelize.query(
      "SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname = 'postgis') as exists"
    );
    
    if (result && result[0] && result[0].exists) {
      log.info("PostGIS extension already enabled");
      postgisEnabled = true;
      postgisChecked = true;
      return true;
    }
    // Enable PostGIS extension
    await sequelize.query('CREATE EXTENSION IF NOT EXISTS postgis');
    log.info("PostGIS extension enabled successfully");
    postgisEnabled = true;
    postgisChecked = true;
    return true;
  } catch (error) {
    log.error("Failed to enable PostGIS extension:", error);
    postgisChecked = true;
    return false;
  }
}

/**
 * Create PostGIS entry in system_settings table
 * This function should be called after the system_settings table is created
 * @param sequelize - Sequelize instance
 */
export async function createPostGISSystemSetting(sequelize: Sequelize): Promise<void> {
  // Only proceed if PostGIS was enabled
  if (!postgisEnabled) {
    log.info("PostGIS was not enabled, skipping system setting creation");
    return;
  }
  try {
    // Check if system_settings table exists
    const [tableExists]: any = await sequelize.query(
      "SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'system_settings')"
    );
    
    if (!tableExists || !tableExists[0].exists) {
      log.info("system_settings table does not exist, skipping PostGIS log entry");
      return;
    }
    // Check if PostGIS setting already exists
    const [results]: any = await sequelize.query(
      "SELECT * FROM system_settings WHERE key = :key",
      { replacements: { key: 'postgis_enabled' } }
    );

    if (results && results.length === 0) {
      // Create PostGIS entry in system_settings
      await sequelize.query(
        "INSERT INTO system_settings (key, value, created_at, updated_at) VALUES (:key, :value, NOW(), NOW())",
        { 
          replacements: { 
            key: 'postgis_enabled', 
            value: 'true' 
          } 
        }
      );
      log.info("PostGIS extension created successfully");
    } else {
      log.info("PostGIS extension already exists");
    }
  } catch (error) {
    log.error("Failed to create PostGIS extension:", error);
    throw error;
  }
}

/**
 * Fastify plugin for PostGIS extension setup
 * This only enables the PostGIS extension, not create the log entry
 */
const postGISPlugin: FastifyPluginAsync<PostGISOptions> = async (fastify, options) => {
  if (!fastify.sequelize) {
    throw new Error("Sequelize not initialized. Please register sequelize plugin first.");
  }
  try {
    await enablePostGIS(fastify.sequelize);
  } catch (error) {
    (fastify.log as any).error("Failed to enable PostGIS extension:", error);
    throw error;
  }
};

export default postGISPlugin;
