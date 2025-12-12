// src/services/removeBgService.ts

const apiKey = process.env.REMOVEBG_API_KEY || process.env.API_KEY || '';

export const removeBackgroundImage = async (imageFile: File): Promise<string> => {
  if (!apiKey) {
    throw new Error("REMOVEBG_API_KEY is not set in environment variables.");
  }

  const formData = new FormData();
  formData.append('image_file', imageFile, imageFile.name);
  formData.append('size', 'auto');
  formData.append('format', 'png');

  try {
    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
      },
      body: formData,
    });

    if (!response.ok) {

      try {
        const errorData = await response.json();
        const errorMessage = errorData.errors?.[0]?.title || response.statusText;
        throw new Error(`Remove.bg API Error: ${errorMessage} (Status: ${response.status})`);
      } catch (e) {
        throw new Error(`Remove.bg API Error: (Status: ${response.status})`);
      }
    }

    const blob = await response.blob();
    return URL.createObjectURL(blob);

  } catch (error) {
    console.error("Error removing background:", error);
    throw error;
  }
};
