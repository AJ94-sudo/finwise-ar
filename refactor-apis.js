const fs = require('fs');
const path = require('path');

const routes = [
  'src/app/api/income/route.ts',
  'src/app/api/additional-income/route.ts',
  'src/app/api/debts/route.ts',
  'src/app/api/projects/route.ts',
  'src/app/api/subscriptions/route.ts',
  'src/app/api/budget/route.ts',
  'src/app/api/transactions/route.ts'
];

const getUserIdFn = `
import { cookies } from 'next/headers';
async function getUserId() {
  const cookieStore = await cookies();
  const token = cookieStore.get('fw_session')?.value;
  if (!token) return 1;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.userId || 1;
  } catch {
    return 1;
  }
}
`;

routes.forEach(route => {
  if (!fs.existsSync(route)) return;
  let content = fs.readFileSync(route, 'utf8');

  // Check if already refactored
  if (content.includes('getUserId()')) {
    console.log(`Already refactored: ${route}`);
    return;
  }

  // 1. Add eq to drizzle-orm import if not there
  if (!content.includes('import { eq }') && !content.includes('import { eq,')) {
    content = content.replace(/import {([^}]+)} from 'drizzle-orm';/, (match, p1) => {
      return `import { eq, ${p1.trim()} } from 'drizzle-orm';`;
    });
    if (!content.includes('from \'drizzle-orm\'')) {
      content = `import { eq, and } from 'drizzle-orm';\n` + content;
    }
  } else if (!content.includes('and }') && !content.includes(', and')) {
      content = content.replace(/import {([^}]+)} from 'drizzle-orm';/, (match, p1) => {
          return `import { and, ${p1.trim()} } from 'drizzle-orm';`;
      });
  }

  // Add getUserId
  content = content.replace(/import { db } from '@\/db';/, `import { db } from '@/db';\n${getUserIdFn}`);

  // Determine table name from db.select().from(...)
  const tableMatch = content.match(/db\.select\(\)\.from\(([a-zA-Z0-9_]+)\)/);
  if (!tableMatch) {
    console.log(`Could not find table name for ${route}`);
    return;
  }
  const tableName = tableMatch[1];

  // 2. Refactor GET
  content = content.replace(/export async function GET\([^)]*\) {/, `export async function GET(req: any) {\n  const userId = await getUserId();`);
  content = content.replace(/db\.select\(\)\.from\([a-zA-Z0-9_]+\)\.all\(\)/g, `db.select().from(${tableName}).where(eq(${tableName}.userId, userId)).all()`);
  // Handle order by
  content = content.replace(/db\.select\(\)\.from\([a-zA-Z0-9_]+\)\.orderBy\(([^)]+)\)\.all\(\)/g, `db.select().from(${tableName}).where(eq(${tableName}.userId, userId)).orderBy($1).all()`);

  // 3. Refactor POST
  content = content.replace(/export async function POST\([^)]*\) {/, `export async function POST(req: NextRequest) {\n  const userId = await getUserId();`);
  // inject userId into values({ ... })
  content = content.replace(/db\.insert\([a-zA-Z0-9_]+\)\.values\(\{/g, `db.insert(${tableName}).values({\n      userId,`);

  // 4. Refactor PUT
  content = content.replace(/export async function PUT\([^)]*\) {/, `export async function PUT(req: NextRequest) {\n  const userId = await getUserId();`);
  // change where(eq(id)) to where(and(eq(id), eq(userId)))
  content = content.replace(new RegExp(`\\.where\\(eq\\(${tableName}\\.id,([^)]+)\\)\\)`, 'g'), `.where(and(eq(${tableName}.id, $1), eq(${tableName}.userId, userId)))`);

  // 5. Refactor DELETE
  content = content.replace(/export async function DELETE\([^)]*\) {/, `export async function DELETE(req: NextRequest) {\n  const userId = await getUserId();`);

  fs.writeFileSync(route, content);
  console.log(`Refactored: ${route}`);
});

