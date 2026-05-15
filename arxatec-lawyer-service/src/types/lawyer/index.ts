// Basic lawyer information
export interface LawyerBasic {
  id: string;
  first_name: string;
  last_name: string;
  full_name?: string;
}

// Complete lawyer profile
export interface LawyerProfile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  profile_image: string | null;
  lawyer_details: LawyerDetails | null;
}

export interface LawyerDetails {
  license_number: string | null;
  specialty: string | null;
  experience: number | null;
  biography: string | null;
  linkedin: string | null;
  address: string | null;
}

// Legacy alias for backward compatibility
export interface LawyerResume extends LawyerProfile {}
