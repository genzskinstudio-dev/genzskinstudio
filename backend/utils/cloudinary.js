// backend/utils/cloudinary.js

export const uploadToCloudinary = async (file) => {
  try {
    const formData = new FormData();
    // Convert Buffer to Blob for native fetch FormData
    const blob = new Blob([file.buffer], { type: file.mimetype });
    formData.append('file', blob, file.originalname);
    formData.append('upload_preset', 'genzskinstudio');

    const response = await fetch('https://api.cloudinary.com/v1_1/de2gkzwh5/image/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Cloudinary upload failed: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    return data.secure_url;
  } catch (error) {
    console.error('Cloudinary upload utility error:', error);
    throw error;
  }
};
