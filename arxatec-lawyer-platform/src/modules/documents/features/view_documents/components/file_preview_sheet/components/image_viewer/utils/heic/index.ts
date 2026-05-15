import heic2any from "heic2any";
import { toast } from "sonner";

/**
 * Checks if the given mime type is HEIC or HEIF format
 */
export const isHeicFormat = (mimeType?: string): boolean => {
  if (!mimeType) return false;
  const lowerMimeType = mimeType.toLowerCase();
  return lowerMimeType === "image/heic" || lowerMimeType === "image/heif";
};

/**
 * Converts a HEIC/HEIF image to JPEG format
 * @param imageUrl - URL of the HEIC image to convert
 * @returns Promise that resolves to the converted blob URL or null if conversion fails
 */
export const convertHeicToJpeg = async (
  imageUrl: string
): Promise<string | null> => {
  try {
    // Download the HEIC image
    const response = await fetch(imageUrl);
    const blob = await response.blob();

    // Convert HEIC to JPEG
    const convertedBlob = await heic2any({
      blob,
      toType: "image/jpeg",
      quality: 0.92,
    });

    // heic2any can return an array or a single blob
    const blobResult = Array.isArray(convertedBlob)
      ? convertedBlob[0]
      : convertedBlob;

    // Create a URL for the converted blob
    return URL.createObjectURL(blobResult);
  } catch (error) {
    console.error("Error converting HEIC image:", error);
    toast.error("Error converting HEIC image");
    // If conversion fails, return null to use original
    return null;
  }
};
