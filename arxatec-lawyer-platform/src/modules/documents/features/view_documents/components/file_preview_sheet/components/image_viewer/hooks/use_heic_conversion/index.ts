import { useState, useRef, useEffect } from "react";
import { isHeicFormat, convertHeicToJpeg } from "../../utils/heic";

interface UseHeicConversionParams {
  imageUrl: string | undefined;
  mimeType?: string;
  fileId: string;
}

/**
 * Hook to handle HEIC/HEIF image conversion to JPEG
 */
export const useHeicConversion = ({
  imageUrl,
  mimeType,
  fileId,
}: UseHeicConversionParams) => {
  const [convertedImageUrl, setConvertedImageUrl] = useState<string | null>(
    null
  );
  const [isConverting, setIsConverting] = useState(false);
  const previousBlobUrlRef = useRef<string | null>(null);

  const isHeic = isHeicFormat(mimeType);

  useEffect(() => {
    // Cleanup previous blob URL if it exists
    if (previousBlobUrlRef.current) {
      URL.revokeObjectURL(previousBlobUrlRef.current);
      previousBlobUrlRef.current = null;
    }

    const convertImage = async () => {
      if (!imageUrl || !isHeic) {
        setConvertedImageUrl(null);
        setIsConverting(false);
        return;
      }

      setIsConverting(true);
      const convertedUrl = await convertHeicToJpeg(imageUrl);

      if (convertedUrl) {
        previousBlobUrlRef.current = convertedUrl;
        setConvertedImageUrl(convertedUrl);
      } else {
        // If conversion fails, use original URL
        setConvertedImageUrl(imageUrl);
      }

      setIsConverting(false);
    };

    convertImage();

    // Cleanup: revoke blob URL when component unmounts or changes
    return () => {
      if (previousBlobUrlRef.current) {
        URL.revokeObjectURL(previousBlobUrlRef.current);
        previousBlobUrlRef.current = null;
      }
    };
  }, [imageUrl, isHeic, fileId]);

  // Use converted URL if HEIC, otherwise use original
  const finalImageUrl = isHeic && convertedImageUrl ? convertedImageUrl : imageUrl;

  return {
    imageUrl: finalImageUrl,
    isConverting,
  };
};
