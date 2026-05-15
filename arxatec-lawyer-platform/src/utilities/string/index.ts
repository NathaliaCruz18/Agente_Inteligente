export const firstLetterUpperCase = (string: string) => {
  if (!string) return "";
  const word = string.toLowerCase();
  return word.charAt(0).toUpperCase() + word.slice(1);
};

export const getInitials = (fullName: string | undefined | null): string => {
  if (!fullName) return "";
  const parts = fullName.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0][0]?.toUpperCase() || "";
  return (
    (parts[0][0]?.toUpperCase() || "") + (parts[1][0]?.toUpperCase() || "")
  );
};
