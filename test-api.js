const fetch = require('node-fetch');

async function test() {
  // 1. Login
  const loginRes = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'abdullahaj@outlook.com', password: 'password123' }) // We don't know the password, but let's try to get a user ID manually instead
  });
}
test();
