export interface GetAllProfileResponse {
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  gender: string | null;
  biography: string | null;
  license_number: string | null;
  linkedin: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  specialty: string | null;
  experience: number | null;
  birth_date: Date | null;
  profile_image: string | null;
}
