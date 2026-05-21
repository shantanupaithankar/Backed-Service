import fs from "fs";
import path from "path";

/**
 * Logger interface to handle different logging systems
 */
interface Logger {
  info(message: string): void;
  warn(message: string): void;
  error(message: string): void;
  debug?(message: string): void;
}

/**
 * Scan the current working directory to find all folders
 * @param logger Optional logger for debugging
 * @returns Array of folder paths found in CWD
 */
export function scanCwdFolders(logger?: Logger): string[] {
  const cwd = process.cwd();
  logger?.info(`Scanning directories in CWD: ${cwd}`);

  try {
    const entries = fs.readdirSync(cwd, { withFileTypes: true });
    const folders = entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => {
        const fullPath = path.join(cwd, entry.name);
        logger?.debug?.(`Found directory: ${fullPath}`);
        return fullPath;
      });

    logger?.info(`Found ${folders.length} directories in CWD`);
    return folders;
  } catch (error) {
    logger?.error(
      `Error scanning CWD: ${error instanceof Error ? error.message : String(error)}`
    );
    return [];
  }
}

/**
 * Find SQL migration files in all potential directories
 * @param logger Optional logger for debugging
 * @returns Array of objects containing directory path and SQL files found
 */
export function findAllMigrationFiles(
  logger?: Logger
): Array<{ dir: string; files: string[] }> {
  const cwd = process.cwd();
  logger?.info(`Searching for migration files in: ${cwd}`);

  // First check common migration directory names
  const commonDirs = [
    "migrations",
    "db/migrations",
    "database/migrations",
    "sql/migrations",
    "src/migrations",
    "src/db/migrations",
    "dist/migrations",
    "app/migrations",
  ];

  const results: Array<{ dir: string; files: string[] }> = [];

  // Check common migration directories first
  for (const dirName of commonDirs) {
    const dirPath = path.join(cwd, dirName);
    const sqlFiles = getSqlFilesInDir(dirPath);

    if (sqlFiles.length > 0) {
      logger?.info(`Found ${sqlFiles.length} SQL files in ${dirPath}`);
      results.push({ dir: dirPath, files: sqlFiles });
    }
  }

  // If no files found in common locations, recursively check all directories in CWD
  if (results.length === 0) {
    logger?.info(
      "No migration files found in common locations, scanning all directories"
    );
    const allFolders = scanCwdFolders(logger);

    // Filter out node_modules and other typically large directories
    const foldersToCheck = allFolders.filter((folder) => {
      const dirName = path.basename(folder);
      return !["node_modules", ".git", "build", "coverage"].includes(dirName);
    });

    // Search for SQL files in each directory recursively (up to 3 levels deep)
    for (const folder of foldersToCheck) {
      findSqlFilesInDirRecursive(folder, results, 3, logger);
    }
  }

  return results;
}

/**
 * Find SQL files in a directory recursively up to maxDepth
 */
function findSqlFilesInDirRecursive(
  dirPath: string,
  results: Array<{ dir: string; files: string[] }>,
  maxDepth: number,
  logger?: Logger
): void {
  if (maxDepth <= 0) return;

  try {
    // Check for SQL files in current directory
    const sqlFiles = getSqlFilesInDir(dirPath);

    if (sqlFiles.length > 0) {
      logger?.info(`Found ${sqlFiles.length} SQL files in ${dirPath}`);
      results.push({ dir: dirPath, files: sqlFiles });
    }

    // Recursively check subdirectories
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        const subDir = path.join(dirPath, entry.name);
        findSqlFilesInDirRecursive(subDir, results, maxDepth - 1, logger);
      }
    }
  } catch (error) {
    // Silently fail for permission errors
    logger?.info(
      `Error reading directory ${dirPath}: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Get SQL files in a directory
 */
function getSqlFilesInDir(dirPath: string): string[] {
  try {
    if (fs.existsSync(dirPath)) {
      return fs
        .readdirSync(dirPath)
        .filter((file) => file.endsWith(".sql"))
        .sort();
    }
  } catch (error) {
    // Silently fail
  }
  return [];
}

/**
 * Find the best migrations directory based on available SQL files
 * @param configuredDir Optional manually configured directory
 * @param logger Optional logger for debugging
 * @returns The path to the best migrations directory
 */
export function findBestMigrationsDir(
  configuredDir?: string,
  logger?: Logger
): string {
  // Check configured directory first if provided
  if (configuredDir && fs.existsSync(configuredDir)) {
    const sqlFiles = getSqlFilesInDir(configuredDir);
    if (sqlFiles.length > 0) {
      logger?.info(
        `Using configured migrations directory: ${configuredDir} (${sqlFiles.length} SQL files found)`
      );
      return configuredDir;
    }
  }

  const cwd = process.cwd();
  logger?.info(`Searching for best migrations directory from CWD: ${cwd}`);

  // Find all directories with SQL files
  const allMigrationDirs = findAllMigrationFiles(logger);

  // If we found directories with SQL files, use the one with the most files
  if (allMigrationDirs.length > 0) {
    // Sort by number of SQL files (descending)
    allMigrationDirs.sort((a, b) => b.files.length - a.files.length);
    const bestDir = allMigrationDirs[0].dir;
    logger?.info(
      `Selected best migrations directory: ${bestDir} (${allMigrationDirs[0].files.length} SQL files found)`
    );
    return bestDir;
  }

  // If no directory with SQL files found, use the default
  const defaultDir = path.join(cwd, "db/migrations");
  logger?.info(
    `No migrations directory with SQL files found, using default: ${defaultDir}`
  );

  // Create the default directory if it doesn't exist
  try {
    if (!fs.existsSync(defaultDir)) {
      fs.mkdirSync(defaultDir, { recursive: true });
      logger?.info(`Created default migrations directory: ${defaultDir}`);
    }
  } catch (error) {
    logger?.error(
      `Failed to create migrations directory: ${error instanceof Error ? error.message : String(error)}`
    );
  }

  return defaultDir;
}
