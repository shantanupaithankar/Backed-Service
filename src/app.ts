import fastify from "fastify";
import dotenv from "dotenv";
import cors from "@fastify/cors";
import formBodyPlugin from "@fastify/formbody";
import modelInitializationPlugin from "./plugins/modelinitializer-plugin";
import sequelizePlugin from './plugins/sequelize-plugin';
import { initializeMigrations } from "./loaders/migrations";
import registerRoutes from "./routes";

dotenv.config();

// Server configuration
const PORT = parseInt(process.env.PORT || '8801', 10);
const HOST = process.env.HOST || '0.0.0.0';

/**
 * Create and configure Fastify server instance
 */
const app = fastify({
  logger: {
    level: process.env.LOG_LEVEL || "info",
    transport: {
      target: "pino-pretty",
    },
  },
});

function registerGlobalErrorHandling() {
  // Add request logging
  app.addHook('onRequest', async (request, reply) => {
    (app.log as any).info('Incoming request', {
      method: request.method,
      url: request.url,
      headers: {
        origin: request.headers.origin,
        authorization: request.headers.authorization ? 'Bearer [PRESENT]' : 'NOT_PRESENT',
        'content-type': request.headers['content-type'],
        'user-agent': request.headers['user-agent']
      },
      query: request.query,
      ip: request.ip
    });
  });

  // Add response logging
  app.addHook('onResponse', async (request, reply) => {
    (app.log as any).info('Outgoing response', {
      method: request.method,
      url: request.url,
      statusCode: reply.statusCode,
      responseTime: reply.getResponseTime()
    });
  });

  // Add error logging hook
  app.addHook('onError', async (request, reply, error) => {
    (app.log as any).error('Request error', {
      method: request.method,
      url: request.url,
      error: error.message,
      stack: error.stack,
      statusCode: reply.statusCode
    });
  });

  // Set global error handler
  app.setErrorHandler((error, request, reply) => {
    (app.log as any).error('Global error handler:', {
      error: error.message,
      stack: error.stack,
      method: request.method,
      url: request.url,
      statusCode: error.statusCode
    });
    
    // Handle CORS errors specifically
    if (error.message.includes('CORS') || error.statusCode === 403) {
      reply.status(500).send({
        error: 'CORS Error',
        message: 'Cross-origin request blocked',
        details: error.message
      });
      return;
    }

    // Handle Sequelize validation errors
    if (error.message.includes('WHERE parameter') && error.message.includes('undefined')) {
      reply.status(400).send({
        error: 'Invalid Parameters',
        message: 'One or more required parameters are missing or invalid',
        details: error.message
      });
      return;
    }
    
    // Handle other errors
    const statusCode = error.statusCode || 500;
    reply.status(statusCode).send({
      error: statusCode >= 500 ? 'Internal Server Error' : 'Bad Request',
      message: error.message,
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
  });
}

/**
 * Register CORS and body parser plugins
 */
function registerCorePlugins() {
  app.register(cors, {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: "*",
  });

  app.register(formBodyPlugin);
}

/**
 * Setup PostgreSQL connection check endpoint
 */
function setupHealthCheck() {
  app.get("/auth/health-check", async (request, reply) => {
    try {
      await app.sequelize.authenticate();

      return reply.status(200).send({
        message: "PostgreSQL Connected",
        name: "Auth API",
        version: "1.0.0",
        status: 200,
        dependencies: [
          {
            type: "database-postgresql",
            status: true,
            required: true,
          },
        ],
        timestamp: new Date().toUTCString(),
      });
    } catch (error) {
      return reply.status(503).send({
        message: "PostgreSQL connection failed",
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });
}

// In-memory log storage for debugging
const logs: any[] = [];

app.post("/", (request, reply) => {
  const logEntry = {
    method: request.method,
    url: request.url,
    headers: request.headers,
    query: request.query,
    body: request.body,
    timestamp: new Date()
  };

  logs.push(logEntry);
  reply.send({ message: "POST request logged" });
});

app.get("/", (request, reply) => {
  const logEntry = {
    method: request.method,
    url: request.url,
    headers: request.headers,
    query: request.query,
    timestamp: new Date()
  };

  logs.push(logEntry);
  reply.send({ message: "GET request logged", logs });
});

/**
 * Main startup function
 */
const start = async () => {
  try {
    // 1. Setup global request/response logging and error handling
    registerGlobalErrorHandling();

    // 2. Register core plugins (CORS, FormBody)
    registerCorePlugins();
    
    // 3. Register sequelize plugin (DB connection)
    await app.register(sequelizePlugin);

    // 4. Register models and their associations
    await app.register(modelInitializationPlugin);
    
    // 5. Sync models to database tables
    await app.sequelize.sync({ force: false });

    // 6. Run database migrations
    await initializeMigrations(app);

    // 7. Setup endpoints
    setupHealthCheck();

    // 8. Register application API routes
    await app.register(registerRoutes, { prefix: "/auth/api" });

    // 9. Start the server
    await app.listen({ port: PORT, host: HOST });
    app.log.info(`Server is running on http://${HOST}:${PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
