import { fetchWithRefresh } from "./fetchWithRefresh";

export type UploadResponse = {
  id: string;
  url: string;
};

export default async function UploadImage(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetchWithRefresh("/api/image/upload", {
      method: "POST",
      body: formData,
    });

    if (response.status === 401 || response.status === 403) {
      throw new Error("You are not logged in.");
    }
    if (response.status === 413) {
      throw new Error("Image is too large.");
    }
    if (!response.ok) {
      throw new Error("Image upload failed.");
    }
    return response.json();
}