import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { URL } from "node:url";
import handler from "./api/secret.js";

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "127.0.0.1";

const server = createServer(async (req, res) => {
  const requestUrl = new URL(
    req.url ?? "/",
    `http://${req.headers.host ?? `${host}:${port}`}`,
  );
  if (requestUrl.pathname !== "/api/secret") {
    res.statusCode = 404;
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "not_found" }));
    return;
  }

  try {
    await handler(req as never, res as never);
  } catch (error) {
    res.statusCode = 500;
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.end(
      JSON.stringify({
        error: "local_dev_server_error",
        details: error instanceof Error ? error.message : "unknown_error",
      }),
    );
  }
});

server.listen(port, host, () => {
  console.log(`Local dev server listening on http://${host}:${port}`);
});
