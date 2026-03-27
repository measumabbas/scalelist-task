import { PhoneFinderInputs } from './types';

/**
 * CacheKeyGenerator handles the logic for creating resilient identities from 
 * potentially sparse or inconsistent input data.
 * 
 * In a B2B context, the same person might be requested using different data 
 * points (e.g., an Email address in one request, a LinkedIn URL in another).
 * 
 * This class generates multiple "candidate keys" to maximize the chances of 
 * a cache hit.
 */
export class CacheKeyGenerator {
  /**
   * Generates a list of potential cache keys for a given set of inputs.
   * 
   * Priority Order:
   * 1. LinkedIn ID (Strongest Identifier)
   * 2. LinkedIn Profile URL (Canonicalized)
   * 3. Professional Email Address
   * 4. Full Name + Company Domain
   * 5. Full Name + Company Name
   * 
   * @param inputs The 9 data points provided by the user.
   * @returns An array of string keys that can uniquely identify the person.
   */
  static getCandidateKeys(inputs: PhoneFinderInputs): string[] {
    const keys: string[] = [];

    // Basic normalization of string inputs
    const firstName = inputs.first_name?.trim().toLowerCase();
    const lastName = inputs.last_name?.trim().toLowerCase();
    const linkedinId = inputs.linkedin_id?.trim().toLowerCase();
    const linkedinUrl = this.normalizeLinkedinUrl(inputs.linkedin_profile_url);
    const companyName = inputs.company_name?.trim().toLowerCase();
    const companyWebsite = this.normalizeUrl(inputs.company_website);
    const email = inputs.email?.trim().toLowerCase();

    // 1. LinkedIn Identifiers (Highest Priority)
    if (linkedinId) {
      keys.push(`li_id:${linkedinId}`);
    }

    if (linkedinUrl) {
      keys.push(`li_url:${linkedinUrl}`);
    }

    // 2. Email Identifier
    if (email) {
      keys.push(`email:${email}`);
    }

    /**
     * 3. Composite Identifiers (Fallback)
     * 
     * If we don't have a direct ID or email, we use the combination of 
     * First Name, Last Name, and some company context.
     * 
     * We prefer Domain over Company Name as it is a more precise identifier.
     */
    if (firstName && lastName) {
      if (companyWebsite) {
        keys.push(`name_domain:${firstName}:${lastName}:${companyWebsite}`);
      }
      if (companyName) {
        keys.push(`name_co:${firstName}:${lastName}:${companyName}`);
      }
    }

    return keys;
  }

  /**
   * Normalizes a LinkedIn URL by removing protocols, query strings, and trailing slashes.
   * 
   * Example: https://www.linkedin.com/in/john-doe?abc=123 -> linkedin.com/in/john-doe
   * 
   * @param url The raw LinkedIn profile URL.
   * @returns A sanitized, canonical version of the URL.
   */
  private static normalizeLinkedinUrl(url?: string): string | null {
    if (!url) return null;
    try {
      let normalized = url.toLowerCase().trim();
      // Remove https:// and www.
      normalized = normalized.replace(/^(https?:\/\/)?(www\.)?/, '');
      // Remove query parameters and fragments
      normalized = normalized.split(/[?#]/)[0];
      // Consistent trailing slash removal
      normalized = normalized.replace(/\/$/, '');
      return normalized;
    } catch {
      return url.toLowerCase().trim();
    }
  }

  /**
   * Extracts the domain or core hostname from a company website URL.
   * 
   * Example: https://www.scalelist.com/docs -> scalelist.com
   * 
   * @param url The raw company website URL.
   * @returns The normalized domain string.
   */
  private static normalizeUrl(url?: string): string | null {
    if (!url) return null;
    try {
      let normalized = url.toLowerCase().trim();
      // Remove protocol and subdomains
      normalized = normalized.replace(/^(https?:\/\/)?(www\.)?/, '');
      // Extract the domain before any path segments
      normalized = normalized.split(/[?#\/]/)[0];
      return normalized;
    } catch {
      return url.toLowerCase().trim();
    }
  }
}
