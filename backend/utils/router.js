// backend/utils/router.js
// Custom Router for native Node.js HTTP server without Express

const { sendError } = require('./response');

class Router {
  constructor() {
    this.routes = [];
    this.globalMiddlewares = [];
  }

  use(fn) {
    this.globalMiddlewares.push(fn);
  }

  addRoute(method, pathPattern, ...handlers) {
    // Convert path pattern e.g. /api/products/:id to regex
    const paramNames = [];
    const regexPath = pathPattern.replace(/:([a-zA-Z0-9_]+)/g, (_, paramName) => {
      paramNames.push(paramName);
      return '([^/]+)';
    });

    const regex = new RegExp(`^${regexPath}$`);

    this.routes.push({
      method: method.toUpperCase(),
      pathPattern,
      regex,
      paramNames,
      handlers
    });
  }

  get(path, ...handlers) {
    this.addRoute('GET', path, ...handlers);
  }

  post(path, ...handlers) {
    this.addRoute('POST', path, ...handlers);
  }

  put(path, ...handlers) {
    this.addRoute('PUT', path, ...handlers);
  }

  delete(path, ...handlers) {
    this.addRoute('DELETE', path, ...handlers);
  }

  options(path, ...handlers) {
    this.addRoute('OPTIONS', path, ...handlers);
  }

  async handle(req, res) {
    try {
      // Parse URL and Query params
      const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const pathname = parsedUrl.pathname;
      req.pathname = pathname;

      const query = {};
      parsedUrl.searchParams.forEach((val, key) => {
        query[key] = val;
      });
      req.query = query;

      // Run Global Middlewares in sequence
      for (const middleware of this.globalMiddlewares) {
        let proceed = false;
        await new Promise((resolve, reject) => {
          middleware(req, res, (err) => {
            if (err) return reject(err);
            proceed = true;
            resolve();
          });
        });
        if (!proceed || res.writableEnded) return;
      }

      // If it's an OPTIONS preflight request, it may have already ended in CORS middleware
      if (res.writableEnded) return;

      // Find matching route
      const method = req.method.toUpperCase();
      let matchedRoute = null;
      let matchedParams = {};

      for (const route of this.routes) {
        if (route.method !== method) continue;
        const match = pathname.match(route.regex);
        if (match) {
          matchedRoute = route;
          route.paramNames.forEach((name, index) => {
            matchedParams[name] = decodeURIComponent(match[index + 1]);
          });
          break;
        }
      }

      if (!matchedRoute) {
        return sendError(res, 404, `Cannot ${method} ${pathname}`);
      }

      req.params = matchedParams;

      // Execute route handlers/middlewares in sequence
      for (const handler of matchedRoute.handlers) {
        let proceed = false;
        await new Promise((resolve, reject) => {
          // If handler accepts next callback
          if (handler.length >= 3) {
            handler(req, res, (err) => {
              if (err) return reject(err);
              proceed = true;
              resolve();
            });
          } else {
            // Handler is (req, res)
            const result = handler(req, res);
            if (result && typeof result.then === 'function') {
              result.then(() => resolve()).catch(reject);
            } else {
              resolve();
            }
          }
        });
        if (res.writableEnded) return;
      }
    } catch (err) {
      console.error('Server error:', err);
      if (!res.writableEnded) {
        const statusCode = err.statusCode || 500;
        sendError(res, statusCode, err.message || 'Internal Server Error');
      }
    }
  }
}

module.exports = Router;
