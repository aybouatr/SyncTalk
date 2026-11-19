export interface Env {
  BUCKET: R2Bucket;
  PUBLIC_URL: string;
}

const MAX_SIZE = 5 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {

    if (request.method === "GET") {
      let key = new URL(request.url).pathname.replace(/^\/+/, "");
      if (key.startsWith("api/image/")) {
        key = key.slice("api/image/".length);
      }
      if (!key) return new Response("Not found", { status: 404 });

      const obj = await env.BUCKET.get(key);
      if (!obj) return new Response("Not found", { status: 404 });

      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      headers.set("Cache-Control", "public, max-age=31536000, immutable");
      return new Response(obj.body, { headers });
    }
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
    }

    const userId = request.headers.get("X-User-Id");
    if (!userId) {
      return new Response("Verified user identity required.", { status: 403 });
    }

    const contentLength = Number(request.headers.get("content-length"));
    if (!contentLength) {
      return new Response("Content-Length required.", { status: 411 });
    }
    if (contentLength > MAX_SIZE) {
      return new Response("File size exceeds the maximum limit of 5MB.", { status: 413 });
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return new Response("Invalid form data.", { status: 400 });
    }

    const file = formData.get("file");
    if (!file || typeof file === "string") {
      return new Response("No file uploaded.", { status: 400 });
    }
    if (file.size === 0 || file.size > MAX_SIZE) {
      return new Response("Invalid file size.", { status: 413 });
    }

    const extension = EXTENSIONS[file.type];
    if (!extension) {
      return new Response("Only JPEG, PNG and WebP images are allowed.", { status: 415 });
    }

    const key = `${userId}/${crypto.randomUUID()}.${extension}`;

    await env.BUCKET.put(key, file.stream(), {
      httpMetadata: { contentType: file.type },
    });

    return Response.json(
      { id: key, url: `${env.PUBLIC_URL}/${key}` },
      { status: 201 }
    );
  },
};