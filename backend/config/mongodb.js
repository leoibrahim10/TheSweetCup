// backend/config/mongodb.js
// MongoDB client initialization and index setup for The Sweet Cup

const path = require('path');
const { MongoClient } = require('mongodb');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
dotenv.config();

const MONGODB_URI = (process.env.MONGODB_URI || '').trim();
const MONGODB_DB_NAME = (process.env.MONGODB_DB_NAME || 'thesweetcup').trim();

const COLLECTIONS = {
  USERS: 'users',
  CATEGORIES: 'categories',
  PRODUCTS: 'products',
  ORDERS: 'orders',
  POS_TRANSACTIONS: 'pos_transactions',
  PAYMENT_RECORDS: 'payment_records'
};

function isMongoConfigured() {
  return (
    Boolean(MONGODB_URI) &&
    (MONGODB_URI.startsWith('mongodb://') || MONGODB_URI.startsWith('mongodb+srv://'))
  );
}

let client = null;
let dbInstance = null;
let initPromise = null;

async function ensureIndexes(db) {
  await Promise.all([
    db.collection(COLLECTIONS.USERS).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.USERS).createIndex({ email: 1 }, { unique: true }),
    db.collection(COLLECTIONS.CATEGORIES).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.CATEGORIES).createIndex({ slug: 1 }, { unique: true }),
    db.collection(COLLECTIONS.PRODUCTS).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.PRODUCTS).createIndex({ item_id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.PRODUCTS).createIndex({ category_id: 1 }),
    db.collection(COLLECTIONS.PRODUCTS).createIndex({ is_active: 1 }),
    db.collection(COLLECTIONS.ORDERS).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.ORDERS).createIndex({ order_number: 1 }, { unique: true }),
    db.collection(COLLECTIONS.ORDERS).createIndex({ user_id: 1 }),
    db.collection(COLLECTIONS.POS_TRANSACTIONS).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.POS_TRANSACTIONS).createIndex({ bill_number: 1 }, { unique: true }),
    db.collection(COLLECTIONS.PAYMENT_RECORDS).createIndex({ id: 1 }, { unique: true })
  ]);
}

async function getDb() {
  if (!isMongoConfigured()) {
    throw new Error('MongoDB is not configured. Please check MONGODB_URI in backend/.env.');
  }

  if (dbInstance) return dbInstance;

  if (!initPromise) {
    initPromise = (async () => {
      try {
        client = new MongoClient(MONGODB_URI, {
          serverSelectionTimeoutMS: 10000
        });
        await client.connect();
        const db = client.db(MONGODB_DB_NAME);
        await ensureIndexes(db);
        dbInstance = db;
        return db;
      } catch (err) {
        initPromise = null;
        if (client) {
          await client.close().catch(() => {});
          client = null;
        }
        throw err;
      }
    })();
  }

  return initPromise;
}

async function closeMongo() {
  initPromise = null;
  dbInstance = null;
  if (client) {
    await client.close().catch(() => {});
    client = null;
  }
}

module.exports = {
  getDb,
  closeMongo,
  isMongoConfigured,
  COLLECTIONS,
  MONGODB_DB_NAME
};
