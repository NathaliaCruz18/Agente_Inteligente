import { useViewTrashContext } from "../../context";

export const InfoAlert = () => {
  const { data } = useViewTrashContext();

  if (data?.files?.length === 0 && data?.folders?.length === 0) return null;
  return (
    <div className="p-2 bg-card text-sm rounded-md mb-2 border">
      Los elementos de papelera se eliminan permanentemente después de 30 días.
    </div>
  );
};
