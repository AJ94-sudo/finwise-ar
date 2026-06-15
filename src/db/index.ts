import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './schema';
import path from 'path';

const isProduction = process.env.NODE_ENV === 'production';

// Use Turso cloud DB in production or if env is set, otherwise fallback to local file
const url = process.env.TURSO_DATABASE_URL || `file:${path.join(process.cwd(), 'finwise.db')}`;
const authToken = process.env.TURSO_AUTH_TOKEN || undefined;

const client = createClient({ url, authToken });

export const db = drizzle(client, { schema });
export type DB = typeof db;
