import fastify, { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { Sequelize, QueryTypes, Transaction, Op } from "sequelize";

// Import your extended Sequelize type and ChangeLogsModel
import sequelizeHelper, { getSequelize } from "./sequelize-plugin";

import ChangeLogsModel from "../models/changelog-model";
import { findBestMigrationsDir } from "../utility/directory-finder.utils";

// Define interfaces for configuration and models
interface MigrationConfig {
  migrationsDir: string;
  environment: string;
  autoRun: boolean;
  throwOnModifiedScript: boolean;
}

interface MigrationScript {
  filename: string;
  content: string;
  checksum: string;
  originalChecksum?: string;
}

interface MigrationResult {
  success: boolean;
  executed: number;
  skipped: number;
  error: string | null;
  modified: MigrationScript[];
  migrationsDir: string;
}

// Plugin options interface
interface MigrationPluginOptions {
  migrationsDir?: string;
  environment?: string;
  autoRun?: boolean;
  throwOnModifiedScript?: boolean;
}

// Migration error classes
class MigrationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MigrationError";
  }
}

class ModifiedScriptError extends MigrationError {
  public modifiedScripts: MigrationScript[];

  constructor(message: string, modifiedScripts: MigrationScript[]) {
    super(message);
    this.name = "ModifiedScriptError";
    this.modifiedScripts = modifiedScripts;
  }
}

// Migration service class that works with the extended Sequelize
class MigrationService {
  private sequelize: any;
  private config: MigrationConfig;
  private log: any;

  constructor(sequelize: any, config: MigrationConfig, log: any) {
    this.sequelize = getSequelize();
    this.config = config;
    this.log = log;
  }

  /**
   * Initialize the changelog table if it doesn't exist
   */
  async initChangelogTable(): Promise<boolean> {
    try {
      // Sync the model with the database (create table if it doesn't exist)
      //await ChangeLogsModel.sync();

      this.log.info(
        `Changelog table initialized: ${ChangeLogsModel.tableName}`
      );
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.log.error(`Error initializing changelog table: ${message}`);
      console.error(`Error initializing changelog table: ${message}`);
      throw new MigrationError(
        `Error initializing changelog table: ${message}`
      );
    }
  }

  /**
   * Get all SQL migration scripts from the migrations directory
   */
  getMigrationScripts(): MigrationScript[] {
    // Ensure migrations directory exists
    if (!fs.existsSync(this.config.migrationsDir)) {
      this.log.warn(
        `Migrations directory not found: ${this.config.migrationsDir}`
      );
      console.warn(
        `Migrations directory not found: ${this.config.migrationsDir}`
      );
      try {
        fs.mkdirSync(this.config.migrationsDir, { recursive: true });
        this.log.info(
          `Created migrations directory: ${this.config.migrationsDir}`
        );
      
      } catch (error) {
        this.log.error(
          `Failed to create migrations directory: ${error instanceof Error ? error.message : String(error)}`
        );
        return [];
      }
    }

    try {
      // Get all SQL files and sort them alphabetically
      const files = fs
        .readdirSync(this.config.migrationsDir)
        .filter((file) => file.endsWith(".sql"))
        .sort();

      this.log.info(
        `Found ${files.length} migration scripts in ${this.config.migrationsDir}`
      );
     
      return files
        .map((filename) => {
          const filePath = path.join(this.config.migrationsDir, filename);
          try {
            const content = fs.readFileSync(filePath, "utf8");
            const checksum = this.calculateChecksum(content);

            return {
              filename,
              content,
              checksum,
            };
          } catch (error) {
            this.log.error(
              `Error reading migration file ${filePath}: ${error instanceof Error ? error.message : String(error)}`
            );
            // Return a placeholder that will be filtered out
            return {
              filename,
              content: "",
              checksum: "",
            };
          }
        })
        .filter((script) => script.content !== ""); // Filter out any files we couldn't read
    } catch (error) {
      this.log.error(
        `Error reading migrations directory: ${error instanceof Error ? error.message : String(error)}`
      );
      return [];
    }
  }

  /**
   * Calculate MD5 checksum for a script
   */
  calculateChecksum(content: string): string {
    return crypto.createHash("md5").update(content).digest("hex");
  }

  /**
   * Check if a script has already been executed in this environment
   * Returns the record if found, null otherwise
   */
  async getScriptExecution(filename: string) {
    try {
      let envs = [this.config.environment];
      if (
        this.config.environment == "local" ||
        this.config.environment == "dev"
      ) {
        envs = ["local", "dev"];
      }
      const executionRecord = await ChangeLogsModel.findAll({
        where: {
          filename,
          environment: { [Op.in]: envs },
        },
      });
      return executionRecord
        ? executionRecord.find(
            (executionRecord: any) =>
              executionRecord && executionRecord?.execution_status === "SUCCESS"
          )
        : null;
    } catch (error) {
      console.error("Database query failed:", error);
      // Handle the error appropriately
    }
  }

  /**
   * Verify script integrity - check if any previously executed scripts have been modified
   */
  async verifyScriptIntegrity(): Promise<MigrationScript[]> {
    const scripts = this.getMigrationScripts();
    const modifiedScripts: MigrationScript[] = [];

    for (const script of scripts) {
      const executionRecord: any = await this.getScriptExecution(
        script.filename
      );

      if (executionRecord && executionRecord?.execution_status === "SUCCESS") {
        const storedChecksum: any = executionRecord?.checksum;

        if (storedChecksum !== script.checksum) {
          // Script has been modified after execution
          modifiedScripts.push({
            ...script,
            originalChecksum: storedChecksum,
          });
        }
      }
    }

    return modifiedScripts;
  }

  /**
   * Record script execution in the changelog
   */
  async recordScriptExecution(
    script: MigrationScript,
    status: string,
    transaction?: Transaction
  ): Promise<any> {
    const options = transaction ? { transaction } : {};
    await ChangeLogsModel.destroy({
      where: {
        filename: script.filename,
        environment: this.config.environment,
      },
    });
    return ChangeLogsModel.create(
      {
        filename: script.filename,
        checksum: script.checksum,
        environment: this.config.environment,
        executed_by: process.env.USER || "system",
        execution_status: status,
      },
      options
    );
  }

  /**
   * Execute a single migration script
   */
  async executeMigrationScript(
    script: MigrationScript
  ): Promise<{ executed: boolean; skipped: boolean }> {
    // Check if script has already been executed
    const executionRecord: any = await this.getScriptExecution(script.filename);
    if (executionRecord) {
      if (executionRecord?.execution_status === "SUCCESS") {
        // Verify that the script hasn't been modified
        const storedChecksum = executionRecord?.checksum;

        if (storedChecksum !== script.checksum) {
          throw new MigrationError(
            `Script ${script.filename} has been modified after execution. Original checksum: ${storedChecksum}, current checksum: ${script.checksum}`
          );
        }

        this.log.info(
          `Script already executed in ${this.config.environment}, skipping: ${script.filename}`
        );
        return { executed: false, skipped: true };
      }
    }

    this.log.info(`Executing script: ${script.filename}`);

    // Start a transaction
    const transaction = await this.sequelize.transaction();

    try {
      // Execute the SQL script using Sequelize query method
      await this.sequelize.query(script.content, {
        type: QueryTypes.RAW,
        transaction,
      });

      // Record successful execution
      await this.recordScriptExecution(script, "SUCCESS", transaction);

      // Commit the transaction
      await transaction.commit();

      this.log.info(`Script executed successfully: ${script.filename}`);
      return { executed: true, skipped: false };
    } catch (error) {
      // Rollback the transaction on error
      await transaction.rollback();

      // Record failed execution (outside transaction since the transaction is rolled back)
      await this.recordScriptExecution(script, "FAILED");

      const message = error instanceof Error ? error.message : String(error);
      this.log.error(`Error executing script ${script.filename}: ${message}`);
      throw error;
    }
  }

  /**
   * Execute all pending migrations
   */
  async executeAllMigrations(): Promise<MigrationResult> {
    const result: MigrationResult = {
      success: false,
      executed: 0,
      skipped: 0,
      error: null,
      modified: [],
      migrationsDir: this.config.migrationsDir,
    };

    try {
      // Check connection first - using the checkConnection method from any
      const connectionStatus = await this.sequelize.checkConnection();
      if (connectionStatus.status !== "connected") {
        throw new MigrationError(
          `Database not connected: ${connectionStatus.message}`
        );
      }

      // Initialize changelog table
      await this.initChangelogTable();

      // Verify script integrity before executing any migrations
      const modifiedScripts = await this.verifyScriptIntegrity();
      if (modifiedScripts.length > 0) {
        result.modified = modifiedScripts;

        const errorMsg = `Found ${modifiedScripts.length} modified scripts that were previously executed. Migration aborted.`;
        this.log.error(errorMsg);
        modifiedScripts.forEach((script) => {
          this.log.error(
            `  - ${script.filename} (original: ${script.originalChecksum}, current: ${script.checksum})`
          );
        });

        if (this.config.throwOnModifiedScript) {
          throw new ModifiedScriptError(errorMsg, modifiedScripts);
        } else {
          result.error = errorMsg;
          return result;
        }
      }

      // Get all migration scripts
      const scripts = this.getMigrationScripts();
      this.log.info(`Found ${scripts.length} migration scripts`);

      // Execute each script
      for (const script of scripts) {
        try {
          const scriptResult = await this.executeMigrationScript(script);

          if (scriptResult.executed) {
            result.executed++;
          } else if (scriptResult.skipped) {
            result.skipped++;
          }
        } catch (error) {
          const message =
            error instanceof Error ? error.message : String(error);
          result.error = `Error executing ${script.filename}: ${message}`;
          return result;
        }
      }

      result.success = true;
      this.log.info(
        `Migration complete. Executed: ${result.executed}, Skipped: ${result.skipped}`
      );
    } catch (error) {
      if (error instanceof ModifiedScriptError) {
        result.modified = error.modifiedScripts;
      }

      const message = error instanceof Error ? error.message : String(error);
      result.error = `Migration process failed: ${message}`;
      this.log.error(result.error);
    }

    return result;
  }

  /**
   * Get migration history from the changelog
   */
  async getMigrationHistory(): Promise<any[]> {
    try {
      return ChangeLogsModel.findAll({
        order: [["executed_at", "DESC"]],
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.log.error(`Error fetching migration history: ${message}`);
      return [];
    }
  }

  /**
   * Get the current migration configuration
   */
  getConfig(): MigrationConfig {
    return { ...this.config };
  }
}

// Declare module augmentation for Fastify
declare module "fastify" {
  interface FastifyInstance {
    dbMigration: {
      service: MigrationService;
      executeAllMigrations(): Promise<MigrationResult>;
      getMigrationHistory(): Promise<any[]>;
      getConfig(): MigrationConfig;
    };
  }
}

// Fastify plugin for database migrations
const migrationPlugin: FastifyPluginAsync<MigrationPluginOptions> = fp(
  async (fastify, options: any) => {
    // Scan for migrations directory
    const migrationsDir = findBestMigrationsDir(options.migrationsDir, {
      info: (msg) => fastify.log.info(msg),
      warn: (msg) => fastify.log.warn(msg),
      error: (msg) => fastify.log.error(msg),
      debug: (msg) => fastify.log.debug?.(msg),
    });

    // Merge options with defaults
    const config: MigrationConfig = {
      migrationsDir,
      environment: options.environment || process.env.APP_ENV || "local",
      autoRun: options.autoRun !== undefined ? options.autoRun : true,
      throwOnModifiedScript:
        options.throwOnModifiedScript !== undefined
          ? options.throwOnModifiedScript
          : true,
    };

    fastify.log.info(`Using migrations directory: ${config.migrationsDir}`);
    fastify.log.info(`Environment for migrations: ${config.environment}`);

    // Ensure we have access to the sequelize instance
    if (!fastify.sequelize) {
      throw new Error(
        "Sequelize plugin must be registered before migration plugin"
      );
    }

    // Create migration service with properly typed sequelize instance
    const migrationService = new MigrationService(
      fastify.sequelize as any,
      config,
      fastify.log
    );

    // Decorate fastify instance with migration service
    fastify.decorate("dbMigration", {
      service: migrationService,
      executeAllMigrations: async () => migrationService.executeAllMigrations(),
      getMigrationHistory: async () => migrationService.getMigrationHistory(),
      getConfig: () => migrationService.getConfig(),
    });

    // Auto run migrations if enabled
    if (config.autoRun === true) {
      fastify.log.info(
        `Auto-running database migrations for environment: ${config.environment}`
      );
      const result = await migrationService.executeAllMigrations();

      if (result.success) {
        fastify.log.info(
          `Migration completed successfully. Executed: ${result.executed}, Skipped: ${result.skipped}`
        );
      } else {
        if (result.modified && result.modified.length > 0) {
          fastify.log.error(
            `Found ${result.modified.length} modified scripts that were previously executed:`
          );
          result.modified.forEach((script) => {
            fastify.log.error(
              `  - ${script.filename} (original: ${script.originalChecksum}, current: ${script.checksum})`
            );
          });

          if (config.throwOnModifiedScript) {
            throw new ModifiedScriptError(
              `Migration aborted due to modified scripts. Please fix the scripts or contact your database administrator.`,
              result.modified
            );
          }
        } else if (result.error) {
          fastify.log.error(`Migration failed: ${result.error}`);
          if (config.throwOnModifiedScript) {
            throw new MigrationError(result.error);
          }
        }
      }
    }
  }
);

export default migrationPlugin;
export { MigrationService, MigrationError, ModifiedScriptError };
