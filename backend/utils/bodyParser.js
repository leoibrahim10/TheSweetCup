// backend/utils/bodyParser.js
// Safe JSON body parser for native Node.js HTTP server

const MAX_BODY_SIZE = 10 * 1024 * 1024; // 10 MB

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    // Only parse bodies for methods that send payloads
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      req.body = {};
      return resolve({});
    }

    const contentType = req.headers['content-type'] || '';
    if (!contentType.includes('application/json')) {
      req.body = {};
      return resolve({});
    }

    let rawData = '';
    let size = 0;

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_SIZE) {
        req.destroy();
        const err = new Error('Payload Too Large');
        err.statusCode = 413;
        return reject(err);
      }
      rawData += chunk.toString('utf8');
    });

    req.on('end', () => {
      if (!rawData.trim()) {
        req.body = {};
        return resolve({});
      }
      try {
        const parsed = JSON.parse(rawData);
        req.body = parsed;
        resolve(parsed);
      } catch (err) {
        const error = new Error('Invalid JSON in request body');
        error.statusCode = 400;
        reject(error);
      }
    });

    req.on('error', (err) => {
      reject(err);
    });
  });
}

module.exports = {
  parseJsonBody
};
