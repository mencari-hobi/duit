import { beforeEach, expect, test, vi } from 'vitest';
import { createResetLink, createSession, login, register, resetLinkUser, resetPassword, sessionUser } from './auth';
import { openDatabase, type Db } from './db';

let db: Db;

beforeEach(() => {
	db = openDatabase(':memory:');
});

const accountCount = () => (db.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number }).count;

test(
	'registering a name in use is refused as taken and adds no account',
	{ meta: { scenario: 'S6' } },
	() => {
		register(db, 'alice', 'password1');

		const result = register(db, 'alice', 'password2');

		expect(result).toEqual({ message: 'That name is taken.' });
		expect(accountCount()).toBe(1);
	}
);

test(
	'registering a name differing only in case from an existing account is refused as taken',
	{ meta: { scenario: 'S7' } },
	() => {
		register(db, 'alice', 'password1');

		const result = register(db, 'ALICE', 'password1');

		expect(result).toEqual({ message: 'That name is taken.' });
	}
);

test(
	'registering with a blank name is refused and adds no account',
	{ meta: { scenario: 'S8' } },
	() => {
		const result = register(db, '   ', 'password1');

		expect(result).toEqual({ message: 'Name is required.' });
		expect(accountCount()).toBe(0);
	}
);

test(
	'registering with a 7-character password is refused and adds no account',
	{ meta: { scenario: 'S9' } },
	() => {
		const result = register(db, 'alice', 'abc1234');

		expect(result).toEqual({ message: 'Password must be at least 8 characters.' });
		expect(accountCount()).toBe(0);
	}
);

test(
	'the account row stored on registering lacks the typed password',
	{ meta: { scenario: 'S10' } },
	() => {
		register(db, 'alice', 'secret-password');

		const row = db.prepare('SELECT * FROM users').get();

		expect(JSON.stringify(row)).not.toContain('secret-password');
	}
);

test(
	'logging in with a registered name and a wrong password is refused',
	{ meta: { scenario: 'S12' } },
	() => {
		register(db, 'alice', 'password1');

		const result = login(db, 'alice', 'password2');

		expect(result).toEqual({ message: 'Wrong name or password.' });
	}
);

test(
	'logging in with an unregistered name is refused',
	{ meta: { scenario: 'S13' } },
	() => {
		const result = login(db, 'nobody', 'password1');

		expect(result).toEqual({ message: 'Wrong name or password.' });
	}
);

const accountId = () => (db.prepare("SELECT id FROM users WHERE name = 'alice'").get() as { id: number }).id;

test(
	'the database lacks the token of a created reset link',
	{ meta: { scenario: 'S310' } },
	() => {
		register(db, 'alice', 'password1');

		const token = createResetLink(db, 'alice');

		expect(token).toBeTruthy();
		expect(JSON.stringify(db.prepare('SELECT * FROM password_resets').all())).not.toContain(token);
	}
);

test(
	'after a reset, logging in with the new password succeeds',
	{ meta: { scenario: 'S312' } },
	() => {
		register(db, 'alice', 'password1');
		const token = createResetLink(db, 'alice')!;

		resetPassword(db, token, 'password2');

		expect(login(db, 'alice', 'password2')).toEqual({ user: { id: accountId(), name: 'alice' } });
	}
);

test(
	'after a reset, a session the account held before matches no user',
	{ meta: { scenario: 'S317' } },
	() => {
		register(db, 'alice', 'password1');
		const session = createSession(db, accountId());
		const token = createResetLink(db, 'alice')!;

		resetPassword(db, token, 'password2');

		expect(sessionUser(db, session)).toBeNull();
	}
);

test(
	'a reset link used once is refused as invalid or expired',
	{ meta: { scenario: 'S314' } },
	() => {
		register(db, 'alice', 'password1');
		const token = createResetLink(db, 'alice')!;
		resetPassword(db, token, 'password2');

		const result = resetLinkUser(db, token);

		expect(result).toEqual({ message: 'This reset link is invalid or expired.' });
	}
);

test(
	'a reset link created more than one hour ago is refused as invalid or expired',
	{ meta: { scenario: 'S315' } },
	() => {
		register(db, 'alice', 'password1');
		vi.useFakeTimers({ now: Date.now() - 61 * 60 * 1000 });
		const token = createResetLink(db, 'alice')!;
		vi.useRealTimers();

		const result = resetLinkUser(db, token);

		expect(result).toEqual({ message: 'This reset link is invalid or expired.' });
	}
);

test(
	'a reset with a 7-character password is refused and the link stays usable',
	{ meta: { scenario: 'S318' } },
	() => {
		register(db, 'alice', 'password1');
		const token = createResetLink(db, 'alice')!;

		const result = resetPassword(db, token, 'abc1234');

		expect(result).toEqual({ message: 'Password must be at least 8 characters.' });
		expect(resetLinkUser(db, token)).toEqual({ user: { id: accountId(), name: 'alice' } });
	}
);
