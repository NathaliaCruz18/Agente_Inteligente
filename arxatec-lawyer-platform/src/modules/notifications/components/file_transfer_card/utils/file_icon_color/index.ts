export const getFileIconColor = (mimeType: string): string => {
  if (mimeType === "application/pdf") return "text-red-500";
  if (mimeType.startsWith("image/")) return "text-blue-500";
  if (mimeType.startsWith("audio/")) return "text-purple-500";
  if (mimeType.startsWith("video/")) return "text-pink-500";

  if (
    mimeType.includes("spreadsheet") ||
    mimeType.includes("excel") ||
    mimeType === "text/csv"
  ) {
    return "text-green-600";
  }

  return "text-blue-600";
};
