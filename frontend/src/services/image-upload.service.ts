import { getAccessToken } from "./authStorage";

export type UploadResponse = {
  id: string;
  url: string;
};

export default async function UploadImage(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append("file", file); // field name must match what the worker reads

    const response = await fetch("/api/image/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${getAccessToken()}` },
      body: formData,
    });

    if (response.status === 401 || response.status === 403) {
      console.error("request failed with status", response.status);
      throw new Error("You are not logged in.");
    }
    if (response.status === 413) {
      console.error("request failed with status", response.status);
      console.error("Image is too large.");
      throw new Error("Image is too large.");
    }
    if (!response.ok) {
      console.error("request failed with status", response.status);
      // console.error("Image is too large.");
      throw new Error("Image upload failed.");
    }
    return response.json(); // { id, url }
}

// export default UploadImage;