// backend/tests/api.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

// Start server on ephemeral port by setting PORT=0 before requiring server.js
process.env.PORT = '0';
const server = require('../server');
const { closeMongo } = require('../config/mongodb');

function request(method, reqPath, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path: reqPath,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers
        }
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: data ? JSON.parse(data) : {} });
          } catch {
            resolve({ status: res.statusCode, body: data });
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test.after(async () => {
  await closeMongo();
  server.close();
});

test('1. Health endpoint reports Pure Node.js HTTP server & business metadata', async () => {
  const res = await request('GET', '/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'online');
  assert.equal(res.body.business, 'The Sweet Cup');
  assert.match(res.body.framework, /Zero Express|No Express/i);
});

test('2. No Express.js dependency in backend/package.json', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  assert.equal(pkg.dependencies.express, undefined);
});

test('3. Registration & login input validation', async () => {
  const regBadEmail = await request('POST', '/api/auth/register', {
    email: 'invalid-email',
    password: 'password123',
    full_name: 'Test User'
  });
  assert.equal(regBadEmail.status, 400);

  const regShortPass = await request('POST', '/api/auth/register', {
    email: 'test@example.com',
    password: '123',
    full_name: 'Test User'
  });
  assert.equal(regShortPass.status, 400);

  const loginMissing = await request('POST', '/api/auth/login', { email: '' });
  assert.equal(loginMissing.status, 400);

  const forgotBadEmail = await request('POST', '/api/auth/forgot-password', { email: 'bad' });
  assert.equal(forgotBadEmail.status, 400);

  const resetMissingToken = await request('POST', '/api/auth/reset-password', {
    new_password: 'newpassword123'
  });
  assert.equal(resetMissingToken.status, 400);
});

test('4. Guest checkout and unauthenticated customer order access are blocked (401)', async () => {
  const checkoutRes = await request('POST', '/api/orders', {
    customer_name: 'Guest',
    phone: '9999999999',
    email: 'guest@example.com',
    delivery_address: '123 Main St, Bengaluru',
    items: [{ product_id: '00000000-0000-0000-0000-000000000000', quantity: 1 }]
  });
  assert.equal(checkoutRes.status, 401);

  const myOrdersRes = await request('GET', '/api/customer/orders');
  assert.equal(myOrdersRes.status, 401);
});

test('5. Unauthorized admin access is prevented across all admin routes (401)', async () => {
  const endpoints = [
    ['POST', '/api/products'],
    ['PUT', '/api/products/123'],
    ['DELETE', '/api/products/123'],
    ['POST', '/api/categories'],
    ['PUT', '/api/categories/123'],
    ['DELETE', '/api/categories/123'],
    ['GET', '/api/inventory'],
    ['GET', '/api/inventory/alerts'],
    ['PUT', '/api/inventory/123/stock'],
    ['GET', '/api/analytics'],
    ['GET', '/api/billing'],
    ['POST', '/api/billing'],
    ['POST', '/api/upload'],
    ['DELETE', '/api/upload'],
    ['PUT', '/api/orders/123/status']
  ];

  for (const [method, endpoint] of endpoints) {
    const res = await request(method, endpoint, {});
    assert.equal(res.status, 401, `Expected 401 on ${method} ${endpoint}, got ${res.status}`);
  }
});

test('6. POS Billing controller is active by default and requires admin access', () => {
  const billingCtrl = fs.readFileSync(
    path.join(__dirname, '..', 'controllers', 'billingController.js'),
    'utf8'
  );
  const billingRoutes = fs.readFileSync(
    path.join(__dirname, '..', 'routes', 'billing.js'),
    'utf8'
  );
  assert.match(billingCtrl, /process\.env\.ENABLE_POS !== 'false'/);
  assert.match(billingRoutes, /requireAdmin/);
});

test('7. MongoDB dataService enforces atomic stock deduction, Pending payment, and 5-image limit', () => {
  const dataServiceSrc = fs.readFileSync(
    path.join(__dirname, '..', 'services', 'dataService.js'),
    'utf8'
  );
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  assert.equal(pkg.dependencies['@supabase/supabase-js'], undefined);
  assert.ok(pkg.dependencies.mongodb);
  assert.match(dataServiceSrc, /_deductStockAtomically/);
  assert.match(dataServiceSrc, /payment_status:\s*'Pending'/);
  assert.match(dataServiceSrc, /\.slice\(0,\s*5\)/);
  assert.match(dataServiceSrc, /role:\s*'customer'/);
});

test('8. Frontend contains zero Unsplash stock URLs and zero Supabase references', () => {
  const srcDir = path.join(__dirname, '..', '..', 'frontend', 'src');
  function walk(dir) {
    let files = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) files = files.concat(walk(full));
      else files.push(full);
    }
    return files;
  }

  for (const file of walk(srcDir)) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(content.includes('unsplash.com'), false, `Found unsplash.com in ${file}`);
    assert.equal(content.includes('service_role'), false, `Found service_role in ${file}`);
    assert.equal(/supabase/i.test(content), false, `Found supabase reference in ${file}`);
  }
});

test('9. Production server serves built frontend SPA and Render config exists', async () => {
  const renderYaml = fs.readFileSync(path.join(__dirname, '..', '..', 'render.yaml'), 'utf8');
  assert.match(renderYaml, /buildCommand:\s*npm run build/);
  assert.match(renderYaml, /startCommand:\s*npm start/);
  assert.match(renderYaml, /healthCheckPath:\s*\/api\/health/);

  const distIndex = path.join(__dirname, '..', '..', 'frontend', 'dist', 'index.html');
  if (fs.existsSync(distIndex)) {
    const homeRes = await request('GET', '/');
    assert.equal(homeRes.status, 200);
    assert.match(String(homeRes.body), /<!doctype html>/i);

    const spaRes = await request('GET', '/admin/login');
    assert.equal(spaRes.status, 200);
    assert.match(String(spaRes.body), /<!doctype html>/i);
  }
});
