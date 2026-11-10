type UploadResponse = {
    id: string;
    url: string;
};

export async function uploadImage(UploadResponse: UploadResponse): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', UploadResponse as unknown as Blob); 

  const response = await fetch('api/image/upload', {
    method: 'PUT',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Image upload failed');
  }

  const data = await response.json();
  return data.url; // Assuming the server returns the URL of the uploaded image
}