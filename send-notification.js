const { createClient } = require('@libsql/client');
require('dotenv').config({ path: '.env.local' });

const client = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function sendTest() {
  try {
    const result = await client.execute("INSERT INTO notifications (user_id, title, message, type) VALUES (1, 'مرحباً بك في نظام الإشعارات', 'هذا إشعار تجريبي للوحة الإدارة الجديدة. شكراً لاستخدامك FinWise.', 'info')");
    console.log('Notification sent!', result);
  } catch (e) {
    console.error('Failed:', e);
  }
}

sendTest();
