export interface PhoneFinderInputs {
  first_name?: string;
  last_name?: string;
  linkedin_id?: string;
  linkedin_profile_url?: string;
  company_name?: string;
  company_website?: string;
  job_title?: string;
  email?: string;
  city?: string;
}

export interface PhoneFinderResponse {
  phone_number: string | null;
  status: 'found' | 'not_found' | 'error';
  timestamp: number;
}
