const fs = require('fs');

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

function fixRoute(file) {
  if (!fs.existsSync(file)) return;
  let text = fs.readFileSync(file, 'utf8');
  if (text.includes('getUserId()')) return;

  // Add eq, and to imports
  text = text.replace(/import {([^}]+)} from 'drizzle-orm';/, (m, p) => {
    let parts = p.split(',').map(s => s.trim());
    if (!parts.includes('eq')) parts.push('eq');
    if (!parts.includes('and')) parts.push('and');
    return `import { ${parts.join(', ')} } from 'drizzle-orm';`;
  });
  if (!text.includes("from 'drizzle-orm'")) {
    text = `import { eq, and } from 'drizzle-orm';\n` + text;
  }

  // Add getUserId
  text = text.replace(/import { db } from '@\/db';/, `import { db } from '@/db';\n${getUserIdFn}`);

  // Replace function signatures
  text = text.replace(/export async function GET\([^)]*\)\s*\{/, "export async function GET(req: any) {\n  const userId = await getUserId();");
  text = text.replace(/export async function POST\([^)]*\)\s*\{/, "export async function POST(req: any) {\n  const userId = await getUserId();");
  text = text.replace(/export async function PUT\([^)]*\)\s*\{/, "export async function PUT(req: any) {\n  const userId = await getUserId();");
  text = text.replace(/export async function DELETE\([^)]*\)\s*\{/, "export async function DELETE(req: any) {\n  const userId = await getUserId();");

  // Fix db.select().from(TABLE).all() -> where(eq(TABLE.userId, userId))
  text = text.replace(/db\.select\(\)\.from\(([a-zA-Z0-9_]+)\)\.all\(\)/g, "db.select().from($1).where(eq($1.userId, userId)).all()");
  text = text.replace(/db\.select\(\)\.from\(([a-zA-Z0-9_]+)\)\.orderBy\(([^)]+)\)\.all\(\)/g, "db.select().from($1).where(eq($1.userId, userId)).orderBy($2).all()");

  // Fix db.insert(TABLE).values({ -> db.insert(TABLE).values({ userId, 
  text = text.replace(/db\.insert\(([a-zA-Z0-9_]+)\)\.values\(\{/g, "db.insert($1).values({\n      userId,");

  // Fix db.update(TABLE).set({...}).where(eq(TABLE.id, id)) -> where(and(eq(TABLE.id, id), eq(TABLE.userId, userId)))
  text = text.replace(/\.where\(eq\(([a-zA-Z0-9_]+)\.id,\s*([^)]+)\)\)/g, ".where(and(eq($1.id, $2), eq($1.userId, userId)))");

  // Fix db.delete(TABLE).where(eq(TABLE.id, id))
  // (handled by the previous replace as well)

  fs.writeFileSync(file, text);
}

['income', 'additional-income', 'debts', 'projects', 'subscriptions', 'budget', 'transactions']
  .forEach(d => fixRoute(`src/app/api/${d}/route.ts`));
