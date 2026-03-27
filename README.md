# Smart Caching Layer for Phone Finder API

This project implements a robust caching layer for a B2B phone number search service. It handles sparse inputs, generates resilient cache keys, and protects against the "Thundering Herd" problem.

## Features

- **Smart Cache Key Generation**: Normalizes and prioritizes 9 different input data points.
- **Multi-Key Aliasing**: Maps different combinations of inputs (e.g., LinkedIn URL vs. Email) to the same cached record if they were provided together in a previous request.
- **Thundering Herd Protection**: Ensures that multiple concurrent requests for the same missing cache entry only trigger a single call to the 3rd-party provider.
- **365-Day Cache Expiry**: Automatically refreshes stale records.
- **TypeScript Support**: Fully typed for better developer experience and reliability.

## Project Structure

- `src/types.ts`: Core interfaces for inputs and responses.
- `src/mockProvider.ts`: Mock 3rd-party API with artificial delay.
- `src/cacheKeyGenerator.ts`: Logic for normalizing inputs and generating candidate cache keys.
- `src/smartCacheService.ts`: Main service implementing the caching logic and concurrency control.
- `tests/smartCacheService.test.ts`: Jest tests verifying cache hits, misses, and concurrency.

## Getting Started

### Prerequisites

- Node.js (v14 or later)
- npm

### Installation

```bash
npm install
```

### Running Tests

To verify the caching logic and thundering herd protection:

```bash
npm test
```

### Usage Example

```typescript
import { SmartCacheService } from './src/smartCacheService';

const service = new SmartCacheService();

async function run() {
  const inputs = {
    first_name: 'John',
    last_name: 'Doe',
    email: 'john@doe.com'
  };

  const result = await service.getPhoneNumber(inputs);
  console.log(result);
}

run();
```

## Cache Key Strategy

The `CacheKeyGenerator` creates multiple "candidate keys" for a single request:
1. `li_id:<linkedin_id>`
2. `li_url:<normalized_linkedin_url>`
3. `email:<email>`
4. `name_domain:<first_name>:<last_name>:<normalized_domain>`
5. `name_co:<first_name>:<last_name>:<company_name>`

When a request comes in, the service checks if *any* of its candidate keys exist in the cache. If not, it fetches from the provider and then stores the result under *all* generated candidate keys. This creates an aliasing effect, allowing future requests with different (but overlapping) inputs to hit the cache.

## Thundering Herd Protection

We use a `pendingRequests` Map to store active `Promise` objects indexed by the primary cache key. If a second request for the same key arrives while the first is still fetching, it simply waits for the existing Promise to resolve instead of starting a new network call.
