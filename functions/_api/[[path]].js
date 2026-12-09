
export async function onRequest(context) {
  const { request, env, params } = context;

  if (request.method !== "GET") {
    return Response.json(
      { status: 405, msg: "Method not allowed" },
      { status: 405 }
    );
  }

  const apiKey = env.VIDARA_API_KEY;

  if (!apiKey) {
    return Response.json(
      { status: 500, msg: "VIDARA_API_KEY belum dipasang" },
      { status: 500 }
    );
  }

  const parts = Array.isArray(params.path)
    ? params.path
    : [params.path].filter(Boolean);

  const apiPath = parts.join("/");

  const allowedPaths = [
    "v1/video/list",
    "v1/video/info"
  ];

  if (!allowedPaths.includes(apiPath)) {
    return Response.json(
      { status: 404, msg: "Endpoint tidak ditemukan" },
      { status: 404 }
    );
  }

  const incomingUrl = new URL(request.url);
  const targetUrl = new URL(
    `https://api.vidara.so/${apiPath}`
  );

  incomingUrl.searchParams.forEach((value, key) => {
    if (key !== "api_key") {
      targetUrl.searchParams.append(key, value);
    }
  });

  targetUrl.searchParams.set("api_key", apiKey);

  try {
    const response = await fetch(targetUrl.toString());

    return new Response(response.body, {
      status: response.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store"
      }
    });

  } catch (error) {
    return Response.json(
      { status: 502, msg: "Koneksi Vidara gagal" },
      { status: 502 }
    );
  }
}
