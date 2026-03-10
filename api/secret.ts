import { randomInt } from "node:crypto";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import express, { type NextFunction, type Request, type Response } from "express";
import { facilitator } from "@coinbase/x402";
import { paymentMiddleware } from "x402-express";

const MERCHANT_WALLET = process.env.MERCHANT_WALLET as `0x${string}` | undefined;
const CDP_API_KEY_ID = process.env.CDP_API_KEY_ID;
const CDP_API_KEY_SECRET = process.env.CDP_API_KEY_SECRET;

function parseSecretValues(raw: string): string[] | undefined {
  try {
    const parsed = JSON.parse(raw);
    if (
      Array.isArray(parsed) &&
      parsed.length > 0 &&
      parsed.every((value) => typeof value === "string" && value.length > 0)
    ) {
      return parsed;
    }
  } catch {
    return undefined;
  }

  return undefined;
}

const SECRET_VALUES = process.env.SECRET_VALUES
  ? parseSecretValues(process.env.SECRET_VALUES)
  : process.env.SECRET_VALUE
    ? [process.env.SECRET_VALUE]
    : undefined;
const CONFIG_ERRORS = [
  ...(CDP_API_KEY_ID ? [] : ["CDP_API_KEY_ID"]),
  ...(CDP_API_KEY_SECRET ? [] : ["CDP_API_KEY_SECRET"]),
  ...(MERCHANT_WALLET ? [] : ["MERCHANT_WALLET"]),
  ...(SECRET_VALUES ? [] : [process.env.SECRET_VALUES ? "SECRET_VALUES must be a non-empty JSON array of strings" : "SECRET_VALUES"]),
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
  if (CONFIG_ERRORS.length > 0) {
    res.status(500).json({
      error: "invalid_configuration",
      details: `Fix configuration: ${CONFIG_ERRORS.join(", ")}`,
    });
    return;
  }
  next();
});

if (CONFIG_ERRORS.length === 0) {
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
    secret: (SECRET_VALUES as string[])[randomInt((SECRET_VALUES as string[]).length)],
  });
});

app.all("*", (_req: Request, res: Response) => {
  res.status(405).json({ error: "method_not_allowed" });
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  return app(req, res);
}
