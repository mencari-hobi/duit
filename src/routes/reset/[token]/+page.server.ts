import { fail, redirect } from '@sveltejs/kit';
import { resetLinkUser, resetPassword } from '#lib/server/auth.ts';
import { database } from '#lib/server/db.ts';
import { startSession } from '#lib/server/session.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const result = resetLinkUser(database(), params.token);
	return { invalid: 'message' in result ? result.message : null };
};

export const actions: Actions = {
	default: async ({ params, request, cookies }) => {
		const form = await request.formData();
		const result = resetPassword(database(), params.token, String(form.get('password') ?? ''));
		if ('message' in result) return fail(400, { message: result.message });
		startSession(cookies, result.user.id);
		redirect(303, '/');
	}
};
