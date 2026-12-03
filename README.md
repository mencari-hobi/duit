# duit


## Reset a password

Run this command on the server to create a reset link for an account:

```sh
fly ssh console -C "node /app/scripts/reset-link.ts <name>"
```

The command prints `/reset/<token>`. Put the app's address in front of it, then send the link to the account owner. The link works once, within one hour.
