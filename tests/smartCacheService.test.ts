import { SmartCacheService } from '../src/smartCacheService';
import { PhoneFinderInputs } from '../src/types';

describe('SmartCacheService', () => {
  let service: SmartCacheService;

  beforeEach(() => {
    service = new SmartCacheService();
  });

  test('should fetch from provider on first call and cache result', async () => {
    const inputs: PhoneFinderInputs = { email: 'test@example.com' };
    
    const start = Date.now();
    const result1 = await service.getPhoneNumber(inputs);
    const end = Date.now();

    expect(result1.status).toBe('found');
    expect(end - start).toBeGreaterThanOrEqual(2000); // 2s delay

    // Second call should be instant
    const start2 = Date.now();
    const result2 = await service.getPhoneNumber(inputs);
    const end2 = Date.now();

    expect(result2.phone_number).toBe(result1.phone_number);
    expect(end2 - start2).toBeLessThan(100); // Cache hit
  });

  test('should handle thundering herd (concurrent requests)', async () => {
    const inputs: PhoneFinderInputs = { linkedin_id: 'john-doe' };
    
    const start = Date.now();
    // Trigger 5 concurrent requests
    const results = await Promise.all([
      service.getPhoneNumber(inputs),
      service.getPhoneNumber(inputs),
      service.getPhoneNumber(inputs),
      service.getPhoneNumber(inputs),
      service.getPhoneNumber(inputs),
    ]);
    const end = Date.now();

    // All should have the same result
    results.forEach(res => {
      expect(res.phone_number).toBe('+1-555-010-999');
    });

    // Total time should still be around 2 seconds (not 10 seconds if sequential, or not triggering multiple provider calls)
    expect(end - start).toBeGreaterThanOrEqual(2000);
    expect(end - start).toBeLessThan(2500); 
  });

  test('should handle multi-key aliasing (hit cache with different inputs)', async () => {
    const inputs1: PhoneFinderInputs = { 
        email: 'jane@example.com', 
        linkedin_profile_url: 'https://linkedin.com/in/jane-doe' 
    };
    
    // First call with both
    await service.getPhoneNumber(inputs1);

    // Second call with ONLY linkedin URL
    const start2 = Date.now();
    const result2 = await service.getPhoneNumber({ linkedin_profile_url: 'https://linkedin.com/in/jane-doe' });
    const end2 = Date.now();

    expect(end2 - start2).toBeLessThan(100); // Cache hit via URL
    expect(result2.status).toBe('found');

    // Third call with ONLY email
    const start3 = Date.now();
    const result3 = await service.getPhoneNumber({ email: 'jane@example.com' });
    const end3 = Date.now();

    expect(end3 - start3).toBeLessThan(100); // Cache hit via Email
    expect(result3.status).toBe('found');
  });
});
