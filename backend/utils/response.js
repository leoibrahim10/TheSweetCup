// backend/utils/response.js
// Standardized JSON response helpers for native Node.js HTTP server

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(data));
}

function sendError(res, statusCode, message, details = null) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store'
  });
  res.end(
    JSON.stringify({
      success: false,
      error: message,
      details: details
    })
  );
}

module.exports = {
  sendJson,
  sendError
};
