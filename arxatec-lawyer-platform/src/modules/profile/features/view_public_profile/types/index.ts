export interface GetPublicUserResponse {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  profile_image?: string;
  linkedin?: string;
  biography?: string;
  specialty?: string;
  locations?: {
    latitude?: number;
    longitude?: number;
    full_address?: string;
  };
}
