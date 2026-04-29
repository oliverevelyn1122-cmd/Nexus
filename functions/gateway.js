const REMOTE_ENDPOINT = (Deno.env.get("REMOTE_ENDPOINT") || "").replace(/\/$/, "");

const STRIP_LIST = new Set([
  "host", "connection", "upgrade", "x-nf-client-connection-ip", 
  "x-forwarded-proto", "x-real-ip", "x-netlify-messages"
]);

export default async (request) => {
  if (!REMOTE_ENDPOINT) {
    return new Response("Configuration Error: REMOTE_ENDPOINT is not defined.", { status: 500 });
  }

  try {
    const url = new URL(request.url);
    const target = REMOTE_ENDPOINT + url.pathname + url.search;

    const filteredHeaders = new Headers();
    for (const [key, value] of request.headers) {
      if (!STRIP_LIST.has(key.toLowerCase()) && !key.startsWith("x-nf-")) {
        filteredHeaders.set(key, value);
      }
    }

    const response = await fetch(target, {
      method: request.method,
      headers: filteredHeaders,
      body: request.method !== "GET" && request.method !== "HEAD" ? request.body : null,
      redirect: "manual",
    });

    return response;
  } catch (err) {
    return new Response("Service Unavailable", { status: 503 });
  }
};