async function test() {
  const loginRes = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'abdullahaj@outlook.com', password: 'password123' })
  });
  
  const rawCookie = loginRes.headers.get('set-cookie');
  const cookie = rawCookie ? rawCookie.split(';')[0] : '';

  console.log('\\n--- TEST GET ---');
  const getRes = await fetch('http://localhost:3000/api/projects', {
    headers: { 'Cookie': cookie }
  });
  console.log('GET status:', getRes.status);
  console.log('GET headers:', Object.fromEntries(getRes.headers.entries()));
}
test();
