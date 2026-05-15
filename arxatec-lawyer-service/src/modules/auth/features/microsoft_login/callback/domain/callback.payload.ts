export interface LoginMicrosoftResponse {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  token: string;
  isNewUser: boolean;
}
