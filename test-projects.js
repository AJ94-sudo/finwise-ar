const crypto = require('crypto');

const SECRET = process.env.JWT_SECRET || 'finwise-ar-secret-2026-change-in-production';

function createToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${signature}`;
}

async function test() {
  const token = createToken({ userId: 1, exp: Math.floor(Date.now() / 1000) + 3600 });
  const cookie = `fw_session=${token}`;
  
  console.log('\\n--- TEST POST ---');
  const postRes = await fetch('http://localhost:3000/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cookie': cookie },
    body: JSON.stringify({
      type: 'project',
      name: 'Test Project New',
      targetAmount: 5000,
      currentAmount: 0,
      monthlyContrib: 0,
      color: '#6366f1'
    })
  });
  console.log('POST status:', postRes.status);
  console.log('POST body:', await postRes.text());

  console.log('\\n--- TEST PUT ---');
  const putRes = await fetch('http://localhost:3000/api/projects', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Cookie': cookie },
    body: JSON.stringify({
      id: 1, // assume 1 exists
      type: 'project',
      name: 'Test Project Updated',
      targetAmount: 6000,
      currentAmount: 100,
      monthlyContrib: 10,
      color: '#6366f1'
    })
  });
  console.log('PUT status:', putRes.status);
  console.log('PUT body:', await putRes.text());
}
test();
