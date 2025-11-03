// Simple backend-only server without Vite middleware
// This runs on port 3000, while Vite dev server runs on port 5000
import express from 'express';
import session from 'express-session';
import { registerRoutes } from './server/routes.js';
import { log } from './server/vite.js';
import { apiLimiter, authLimiter } from './server/middleware/rateLimiter.js';
import { setupConfigRoutes } from './server/routes/config.js';
import { initializeQueues, shutdownQueues } from './server/lib/queue.js';
import { startMonitoring, stopMonitoring } from './server/lib/limitMonitor.js';
import multiTenantAuthRoutes from './server/routes/multiTenantAuth.js';
import { attachUserData, redirectIfNotAuth } from './server/middleware/multiTenantAuth.js';
import { SUPABASE_CONFIGURED } from './server/config/supabaseOwner.js';
import biometricRoutes from './server/routes/biometric.js';

const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: false, limit: '10mb' }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'default-dev-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000
  }
}));

app.use(attachUserData);

(async () => {
  try {
    const { ensureCredentialsLoaded } = await import('./server/lib/credentialsManager.js');
    ensureCredentialsLoaded();
    log('Credentials manager initialized');
  } catch (error) {
    log('Warning: Failed to initialize credentials manager: ' + error.message);
  }
  
  setupConfigRoutes(app);
  app.use('/api/auth', multiTenantAuthRoutes);
  app.use('/api/biometric', biometricRoutes);
  
  if (SUPABASE_CONFIGURED) {
    app.use(redirectIfNotAuth);
    log('🔐 Multi-tenant authentication enabled');
  } else {
    log('⚠️ Multi-tenant authentication disabled - running in open access mode');
  }
  
  app.use('/api/', apiLimiter);
  app.use('/api/auth', authLimiter);
  
  const server = await registerRoutes(app);

  const port = parseInt(process.env.BACKEND_PORT || '3000', 10);
  server.listen({ port, host: "localhost" }, () => {
    log(`Backend API serving on port ${port}`);
    
    setImmediate(() => {
      initializeQueues();
      log('Background job queues initialized');
      
      startMonitoring();
      log('Limit monitoring started');
    });
  });

  process.on('SIGTERM', () => {
    log('SIGTERM signal received: closing HTTP server');
    stopMonitoring();
    shutdownQueues();
    server.close(() => {
      log('HTTP server closed');
      process.exit(0);
    });
  });

  process.on('SIGINT', () => {
    log('SIGINT signal received: closing HTTP server');
    stopMonitoring();
    shutdownQueues();
    server.close(() => {
      log('HTTP server closed');
      process.exit(0);
    });
  });
})().catch((error) => {
  console.error('Fatal error during server startup:', error);
  process.exit(1);
});
