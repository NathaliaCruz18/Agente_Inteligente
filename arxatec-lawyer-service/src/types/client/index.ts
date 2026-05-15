export interface ClientResume {
  id: string;
  profile_image: string | null;
  full_name: string;
  email: string | null;
  phone: string | null;
  created_at: Date;
}
