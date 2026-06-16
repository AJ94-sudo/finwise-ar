const { createClient } = require('@libsql/client');
require('dotenv').config({ path: '.env.local' });

const client = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function makeAdmin() {
  try {
    const result = await client.execute("UPDATE users SET role = 'admin' WHERE id = 1");
    console.log('User 1 is now an admin!', result);
  } catch (e) {
    console.error('Failed to update user:', e);
  }
}

makeAdmin();
