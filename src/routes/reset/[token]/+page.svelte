<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const message = $derived(data.invalid ?? form?.message);
</script>

<main class="flex min-h-dvh flex-col gap-6 px-4 py-8 sm:items-center sm:justify-center">
	<div class="flex flex-col gap-1 sm:items-center">
		<span class="font-heading text-4xl font-bold">duit</span>
		<p class="text-muted-foreground">Your money, in and out.</p>
	</div>
	<Card.Root class="w-full max-w-md">
		<Card.Header>
			<h1 class="text-3xl">Reset password</h1>
		</Card.Header>
		<Card.Content class="flex flex-col gap-4">
			{#if message}
				<p
					role="alert"
					class="rounded-md border-l-4 border-destructive bg-out-muted p-3 font-semibold text-destructive"
				>
					{message}
				</p>
			{/if}
			{#if !data.invalid}
				<form method="POST" class="flex flex-col gap-4">
					<div class="flex flex-col gap-1.5">
						<Label for="password">New password</Label>
						<Input
							id="password"
							name="password"
							type="password"
							autocomplete="new-password"
							required
							class="h-11 text-base"
						/>
					</div>
					<Button type="submit" class="h-11 w-full text-base">Set password</Button>
				</form>
			{/if}
			<p class="text-center"><a href="/login">Back to log in</a></p>
		</Card.Content>
	</Card.Root>
</main>
