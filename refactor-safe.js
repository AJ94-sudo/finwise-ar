const fs = require('fs');

const getUserIdFn = `import { cookies } from 'next/headers';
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

function fixRoute(file, table) {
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
  if (text.includes("import { db } from '@/db';")) {
      text = text.replace(/import { db } from '@\/db';/, `import { db } from '@/db';\n${getUserIdFn}`);
  } else if (text.includes("import { db } from \"@/db\";")) {
      text = text.replace(/import { db } from "@\/db";/, `import { db } from '@/db';\n${getUserIdFn}`);
  }

  // Replace function signatures
  text = text.replace(/export async function GET\([^)]*\)\s*\{/g, "export async function GET(req: any) {\n  const userId = await getUserId();");
  text = text.replace(/export async function POST\([^)]*\)\s*\{/g, "export async function POST(req: any) {\n  const userId = await getUserId();");
  text = text.replace(/export async function PUT\([^)]*\)\s*\{/g, "export async function PUT(req: any) {\n  const userId = await getUserId();");
  text = text.replace(/export async function DELETE\([^)]*\)\s*\{/g, "export async function DELETE(req: any) {\n  const userId = await getUserId();");

  // Fix GET queries
  // db.select().from(TABLE).all() -> db.select().from(TABLE).where(eq(TABLE.userId, userId)).all()
  text = text.split(`db.select().from(${table}).all()`).join(`db.select().from(${table}).where(eq(${table}.userId, userId)).all()`);
  // Handle order by
  text = text.replace(new RegExp(`db\\.select\\(\\)\\.from\\(${table}\\)\\.orderBy\\(([^)]+)\\)\\.all\\(\\)`, 'g'), `db.select().from(${table}).where(eq(${table}.userId, userId)).orderBy($1).all()`);

  // Fix INSERT
  text = text.replace(new RegExp(`db\\.insert\\(${table}\\)\\.values\\(\\{`, 'g'), `db.insert(${table}).values({\n      userId,`);
  // Special case for transaction POST array
  text = text.replace(new RegExp(`const payload = body\\.map\\(\\(tx: any\\) => \\(\\{`, 'g'), `const payload = body.map((tx: any) => ({\n      userId,`);


  // Fix UPDATE
  text = text.replace(new RegExp(`\\.where\\(eq\\(${table}\\.id, Number\\(id\\)\\)\\)`, 'g'), `.where(and(eq(${table}.id, Number(id)), eq(${table}.userId, userId)))`);
  text = text.replace(new RegExp(`\\.where\\(eq\\(${table}\\.id, id\\)\\)`, 'g'), `.where(and(eq(${table}.id, id), eq(${table}.userId, userId)))`);

  fs.writeFileSync(file, text);
}

fixRoute('src/app/api/income/route.ts', 'incomeSources');
fixRoute('src/app/api/additional-income/route.ts', 'additionalIncome');
fixRoute('src/app/api/debts/route.ts', 'debts');
fixRoute('src/app/api/projects/route.ts', 'projectsFunds');
fixRoute('src/app/api/subscriptions/route.ts', 'subscriptions');
fixRoute('src/app/api/budget/route.ts', 'budgetAllocations');
fixRoute('src/app/api/transactions/route.ts', 'transactions');

console.log("Refactoring complete");
