import { describe, expect, it } from 'vitest';
import { onboardingOrgSchema, signInSchema } from '@/features/organizations/schemas';

describe('Auth & Organization Onboarding Zod Schemas', () => {
  it('validates sign-in credentials', () => {
    expect(signInSchema.safeParse({ email: 'owner@pgverse.in', password: 'password123' }).success).toBe(true);
    expect(signInSchema.safeParse({ email: 'bad-email', password: '123' }).success).toBe(false);
  });

  it('validates organization onboarding fields and Indian phone format', () => {
    const valid = onboardingOrgSchema.safeParse({
      legalName: 'Sri Sai Residency Pvt Ltd',
      displayName: 'Sri Sai Co-Living',
      slug: 'sri-sai-coliving',
      contactPhone: '9876543210',
      contactEmail: 'ops@srisai.in',
    });
    expect(valid.success).toBe(true);

    const badSlug = onboardingOrgSchema.safeParse({
      legalName: 'Sri Sai',
      displayName: 'Sri Sai',
      slug: 'Invalid Slug!',
    });
    expect(badSlug.success).toBe(false);
  });
});
