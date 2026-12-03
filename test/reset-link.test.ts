import { spawnSync } from 'node:child_process';
import { expect, inject, test } from 'vitest';
import { get, registered, uniqueName } from './app';

const resetLinkCommand = (name: string) =>
	spawnSync('node', ['scripts/reset-link.ts', name], {
		env: { ...process.env, DATABASE_PATH: inject('databasePath') },
		encoding: 'utf8'
	});

test(
	'running the reset link command with a registered name prints a link that opens the reset form',
	{ meta: { scenario: 'S308' } },
	async () => {
		const { name } = await registered();

		const { stdout } = resetLinkCommand(name);
		const { pathname } = new URL(stdout.trim(), 'http://localhost');
		const page = await get(pathname);

		expect(pathname).toMatch(/^\/reset\/[\w-]+$/);
		expect(await page.text()).toContain('name="password"');
	}
);

test(
	'running the reset link command with an unregistered name reports the missing account and fails',
	{ meta: { scenario: 'S309' } },
	() => {
		const name = uniqueName();

		const { status, stderr } = resetLinkCommand(name);

		expect(stderr).toContain(`No account named ${name}.`);
		expect(status).not.toBe(0);
	}
);
