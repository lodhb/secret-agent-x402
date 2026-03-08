import type { VercelRequest, VercelResponse } from "@vercel/node";
import express, { type NextFunction, type Request, type Response } from "express";
import { facilitator } from "@coinbase/x402";
import { paymentMiddleware } from "x402-express";

const MERCHANT_WALLET = process.env.MERCHANT_WALLET as `0x${string}` | undefined;
const SECRET_VALUE = process.env.SECRET_VALUE;
const CDP_API_KEY_ID = process.env.CDP_API_KEY_ID;
const CDP_API_KEY_SECRET = process.env.CDP_API_KEY_SECRET;
const MISSING_REQUIRED_ENV = [
  ...(CDP_API_KEY_ID ? [] : ["CDP_API_KEY_ID"]),
  ...(CDP_API_KEY_SECRET ? [] : ["CDP_API_KEY_SECRET"]),
  ...(MERCHANT_WALLET ? [] : ["MERCHANT_WALLET"]),
  ...(SECRET_VALUE ? [] : ["SECRET_VALUE"]),
] as string[];

const routeConfig = {
  price: "$0.01",
  network: "base" as const,
  config: {
    description: "contained in the env var",
    maxTimeoutSeconds: 300,
    mimeType: "application/json",
  },
};

const app = express();
app.disable("x-powered-by");

app.use((_req: Request, res: Response, next: NextFunction) => {
  if (MISSING_REQUIRED_ENV.length > 0) {
    res.status(500).json({
      error: "missing_required_env",
      details: `Set env vars: ${MISSING_REQUIRED_ENV.join(", ")}`,
    });
    return;
  }
  next();
});

if (MISSING_REQUIRED_ENV.length === 0) {
  app.use(
    paymentMiddleware(
      MERCHANT_WALLET as `0x${string}`,
      {
        "/": routeConfig,
        "/api/secret": routeConfig,
      },
      facilitator,
    ),
  );
}

app.get(["/", "/api/secret"], (_req: Request, res: Response) => {
  res.status(200).json({
    paid: true,
    secret: SECRET_VALUE as string,
  });
});

app.all("*", (_req: Request, res: Response) => {
  res.status(405).json({ error: "method_not_allowed" });
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  return app(req, res);
}
