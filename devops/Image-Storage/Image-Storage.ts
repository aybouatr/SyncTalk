export interface Env{
    BUCKET:R2Bucket;
}

const MAX_SIZE = 5 * 1024 * 1024;

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        if (request.method === "POST") {
            const contentLength = request.headers.get("content-length");
            if (!contentLength || parseInt(contentLength) > MAX_SIZE) {
                return new Response("File size exceeds the maximum limit of 5MB.", { status: 413 });
            }

            const formData = await request.formData();
            const file = formData.get("file") as File;

            if (!file) {
                return new Response("No file uploaded.", { status: 400 });
            }

            const key = `${Date.now()}-${file.name}`;
            await env.BUCKET.put(key, file.stream(), {
                httpMetadata: {
                    contentType: file.type,
                },
            });

            return new Response(`File uploaded successfully with key: ${key}`, { status: 200 });
        } else {
            return new Response("Method not allowed", { status: 405 });
        }
    },
};