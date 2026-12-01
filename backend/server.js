// backend/server.js
// ==============================================================================
// THE SWEET CUP - PURE NODE.JS HTTP BACKEND SERVER
// Strict Compliance: Built using Node.js built-in `http` module.
// NO Express.js, NestJS, Fastify, Koa, or other frameworks used.
// ==============================================================================

const http = require('http');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
require('dotenv').config();

const { closeMongo } = require('./config/mongodb');

const Router = require('./utils/router');
const { parseJsonBody } = require('./utils/bodyParser');
const { corsMiddleware } = require('./middleware/cors');
const { sendJson } = require('./utils/response');

// Route Registrars
const registerAuthRoutes = require('./routes/auth');
const registerCategoryRoutes = require('./routes/categories');
const registerProductRoutes = require('./routes/products');
const registerInventoryRoutes = require('./routes/inventory');
const registerOrderRoutes = require('./routes/orders');
const registerBillingRoutes = require('./routes/billing');
const registerAnalyticsRoutes = require('./routes/analytics');
const registerUploadRoutes = require('./routes/upload');

const PORT = process.env.PORT || 5000;
const FRONTEND_DIST_DIR = path.resolve(__dirname, '..', 'frontend', 'dist');
const router = new Router();

const STATIC_MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function serveFrontendAsset(pathname, res) {
  const indexHtmlPath = path.join(FRONTEND_DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    return false;
  }

  const relativePath = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).replace(/^\/+/, '');
  const candidatePath = path.resolve(FRONTEND_DIST_DIR, relativePath);

  let targetFile = indexHtmlPath;
  if (
    candidatePath.startsWith(FRONTEND_DIST_DIR + path.sep) &&
    fs.existsSync(candidatePath) &&
    fs.statSync(candidatePath).isFile()
  ) {
    targetFile = candidatePath;
  } else if (path.extname(pathname)) {
    return false;
  }

  const ext = path.extname(targetFile).toLowerCase();
  const contentType = STATIC_MIME_TYPES[ext] || 'application/octet-stream';
  const isHashedAsset = targetFile.startsWith(path.join(FRONTEND_DIST_DIR, 'assets') + path.sep);
  const cacheControl =
    targetFile === indexHtmlPath
      ? 'no-cache'
      : isHashedAsset
        ? 'public, max-age=31536000, immutable'
        : 'no-cache';

  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': cacheControl
  });
  fs.createReadStream(targetFile).pipe(res);
  return true;
}

// 1. Global Middleware: CORS Handling
router.use(corsMiddleware);

// 2. Global Middleware: Body Parser
router.use(async (req, res, next) => {
  try {
    await parseJsonBody(req);
    next();
  } catch (err) {
    next(err);
  }
});

// 3. Health & Status Check Endpoint
router.get('/api/health', (req, res) => {
  sendJson(res, 200, {
    status: 'online',
    business: 'The Sweet Cup',
    tagline: 'Cute things, sweet feelings',
    framework: 'Pure Node.js built-in http module (Zero Express)',
    timestamp: new Date().toISOString()
  });
});

// 4. Register Domain Route Modules
registerAuthRoutes(router);
registerCategoryRoutes(router);
registerProductRoutes(router);
registerInventoryRoutes(router);
registerOrderRoutes(router);
registerBillingRoutes(router);
registerAnalyticsRoutes(router);
registerUploadRoutes(router);

// 5. Create Native HTTP Server
const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  // Static File Serving for /uploads/*
  if (pathname.startsWith('/uploads/') && req.method === 'GET') {
    const filename = path.basename(pathname);
    const filePath = path.join(__dirname, 'uploads', filename);

    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();
      const mimeTypes = {
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.webp': 'image/webp',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml'
      };
      const contentType = mimeTypes[ext] || 'application/octet-stream';
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
        'Access-Control-Allow-Origin': '*'
      });
      return fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'File not found' }));
    }
  }

  // Serve built React frontend in production (Render single Web Service)
  if (req.method === 'GET' && !pathname.startsWith('/api/') && pathname !== '/api') {
    if (serveFrontendAsset(pathname, res)) {
      return;
    }
  }

  // Pass to Router
  router.handle(req, res);
});

server.listen(PORT, () => {
  console.log(`
==================================================================
🌸 THE SWEET CUP - REST API BACKEND SERVER IS RUNNING 🌸
Tagline: Cute things, sweet feelings
Server: Native Node.js built-in 'http' module (No Express.js)
Port: http://localhost:${PORT}
Health check: http://localhost:${PORT}/api/health
==================================================================
`);
});

// Handle graceful shutdown (SIGINT local, SIGTERM on Render)
async function shutdown() {
  console.log('\nGracefully shutting down The Sweet Cup server...');
  await closeMongo();
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

module.exports = server;
