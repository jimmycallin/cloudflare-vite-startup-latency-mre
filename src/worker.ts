export interface Env {
  DB?: D1Database;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === "/binding-check") {
      return Response.json({ hasDbBinding: Boolean(env.DB) });
    }

    return new Response("ok", {
      headers: {
        "content-type": "text/plain; charset=utf-8",
      },
    });
  },
};
