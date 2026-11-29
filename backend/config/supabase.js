// backend/config/supabase.js
// Supabase client initialization for The Sweet Cup
// Uses official @supabase/supabase-js with service role key for secure backend operations

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const SUPABASE_ANON_KEY = (process.env.SUPABASE_ANON_KEY || '').trim();

function isSupabaseConfigured() {
  return (
    Boolean(SUPABASE_URL) &&
    Boolean(SUPABASE_SERVICE_ROLE_KEY) &&
    SUPABASE_URL.startsWith('http') &&
    !SUPABASE_URL.includes('your-project-url') &&
    !SUPABASE_URL.includes('your-project-id')
  );
}

let supabase = null;

if (isSupabaseConfigured()) {
  try {
    supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err.message);
  }
}

// Function to create a client authenticated as a specific user (using their JWT)
function createCustomerClient(userToken) {
  if (!isSupabaseConfigured()) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY || SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    },
    global: {
      headers: {
        Authorization: `Bearer ${userToken}`
      }
    }
  });
}

module.exports = {
  supabase,
  createCustomerClient,
  isSupabaseConfigured,
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  SUPABASE_ANON_KEY
};
