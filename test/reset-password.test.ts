import Database from 'better-sqlite3';
import { expect, inject, test } from 'vitest';
import { createResetLink } from '#lib/server/auth.ts';
import { get, post, registered, sessionCookie } from './app';

test(
	'setting an 8-character password through a fresh reset link opens the home page greeting the account',
	{ meta: { scenario: 'S311' } },
	async () => {
		const { name } = await registered();
		const db = new Database(inject('databasePath'));
		const token = createResetLink(db, name);
		db.close();

		const reset = await post(`/reset/${token}`, { password: 'password2' });
		const home = await get(reset.headers.get('location')!, sessionCookie(reset));

		expect(reset.status).toBe(303);
		expect(await home.text()).toContain(`Welcome, ${name}`);
	}
);
