export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) {
    const expected = env.ADMIN_TOKEN;
    if (expected) {
      const got = request.headers.get("Authorization") || "";
      if (got !== `Bearer ${expected}`) return Response.json({ error: "Unauthorized. Configure ADMIN_TOKEN and enter it in Settings." }, { status: 401 });
    }
  }
  return next();
}
