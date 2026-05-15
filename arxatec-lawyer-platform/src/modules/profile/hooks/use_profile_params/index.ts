import { useParams } from "react-router-dom";

type Params = {
  user_id: string;
};

export const useProfileParams = () => {
  const { user_id } = useParams<Params>();
  return { userId: user_id! };
};
