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
const router = new Router();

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

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nGracefully shutting down The Sweet Cup server...');
  await closeMongo();
  server.close(() => {
    process.exit(0);
  });
});

module.exports = server;
