declare module "cloudflare:workers" {
  /** Cloudflare Worker bindings injected by the runtime. */
  export const env: {
    DB?: any;
  };
}

interface Fetcher {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

interface D1Database {
  [key: string]: any;
}
