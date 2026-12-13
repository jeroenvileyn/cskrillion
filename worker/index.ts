// Cloudflare Worker entry point. Configuration lives in wrangler.toml.
import { handle, type Env } from "./app";

export default {
  fetch(request: Request, env: Env): Promise<Response> {
    return handle(request, env);
  }
};
