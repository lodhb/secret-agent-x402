# secret-agent-x402 (x402 + CDP Hosted Facilitator)

This project exposes one protected endpoint:

- `GET /api/secret`

The endpoint returns one randomly selected value from the configured `SECRET_VALUES` array.

only after a valid x402 payment for:

- `0.01 USDC` on Base (`eip155:8453`)
- paid to `MERCHANT_WALLET` from environment variables

## Architecture

This implementation uses CDP's hosted x402 facilitator:

- `x402-express` for payment middleware
- `@coinbase/x402` default `facilitator` export (Coinbase example pattern)

You do not run your own verifier/settlement service.

## Environment Variables

Copy `.env.example` to `.env.local` and set all values:

- `MERCHANT_WALLET`
- `CDP_API_KEY_ID` (from CDP portal)
- `CDP_API_KEY_SECRET` (from CDP portal):
  - base64 Ed25519 key, or
  - PEM EC private key (`-----BEGIN EC PRIVATE KEY----- ...`)
- `SECRET_VALUES`
  - JSON array of strings, for example `["secret-one","secret-two","secret-three"]`

## Local Run

```bash
npm install
npm run dev
```

Test unpaid challenge:

```bash
curl -i <your-base-url>/api/secret
```

You should get `402 Payment Required` with `PAYMENT-REQUIRED`.

## Pay and Retrieve Secret

```bash
npx awal@latest x402 pay <your-base-url>/api/secret
```

Expected success:

```json
{
  "paid": true,
  "secret": "<one randomly selected value>"
}
```

## Deploy on Vercel

1. Push this repo to GitHub.
2. Import repo into Vercel.
3. Set env vars in Vercel Project Settings:
   - `MERCHANT_WALLET`
   - `CDP_API_KEY_ID`
   - `CDP_API_KEY_SECRET`
   - `SECRET_VALUES`
4. Deploy.

Your live endpoint:

- `https://<your-project>.vercel.app/api/secret`
