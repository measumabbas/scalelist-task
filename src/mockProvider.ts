import { PhoneFinderInputs, PhoneFinderResponse } from './types';

/**
 * fetchFromProvider is a mock asynchronous function that simulates an 
 * external 3rd-party API call.
 * 
 * In a real scenario, this would be a network request (e.g., using axios or fetch)
 * to a provider like Scalelist, Lusha, or Apollo.
 * 
 * @param inputs The 9 data points for the person search.
 * @returns A Promise that resolves to a mock phone response with a 2-second delay.
 */
export const fetchFromProvider = async (inputs: PhoneFinderInputs): Promise<PhoneFinderResponse> => {
  console.log('--- Calling Mock Provider ---');
  
  /**
   * ARTIFICIAL DELAY
   * 
   * This represents the typical latency of a 3rd-party API call.
   * This delay is crucial for testing "Thundering Herd" protection.
   */
  await new Promise((resolve) => setTimeout(resolve, 2000));

  /**
   * MOCK MATCHING LOGIC
   * 
   * For the purpose of this trial, we've implemented a simple heuristic:
   * 1. If we have a strong ID (LinkedIn or Email), we always find a number.
   * 2. If we have at least Name + Company, we find a different number.
   * 3. Otherwise, we return 'not_found'.
   */
  const hasStrongIdentifier = !!(inputs.linkedin_id || inputs.linkedin_profile_url || inputs.email);
  
  if (hasStrongIdentifier) {
    return {
      phone_number: '+1-555-010-999',
      status: 'found',
      timestamp: Date.now(),
    };
  }

  const hasNameAndCompany = !!(inputs.first_name && inputs.last_name && (inputs.company_name || inputs.company_website));
  
  if (hasNameAndCompany) {
    return {
      phone_number: '+1-555-020-888',
      status: 'found',
      timestamp: Date.now(),
    };
  }

  // Default fallback for sparse or incomplete inputs
  return {
    phone_number: null,
    status: 'not_found',
    timestamp: Date.now(),
  };
};
