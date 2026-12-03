import Database from 'better-sqlite3';
import { createResetLink } from '../src/lib/server/auth.ts';

const name = process.argv[2] ?? '';
const db = new Database(process.env.DATABASE_PATH ?? 'data/duit.db', { fileMustExist: true });
const token = createResetLink(db, name);
db.close();

if (token) {
	console.log(`${process.env.ORIGIN ?? ''}/reset/${token}`);
} else {
	console.error(`No account named ${name}.`);
	process.exitCode = 1;
}
