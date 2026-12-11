'use client';

import { useUser } from '@clerk/nextjs';
import { useMemo } from 'react';
import { isDsaPlan } from '@/lib/dsa';

export interface DsaModeContext {
  isDsa: boolean;
}

// Mirrors useSchoolMode's pattern: a DSA licence is just another value of
// the same publicMetadata.plan field set by the Stripe webhook.
export function useDsaMode(): DsaModeContext {
  const { user, isLoaded } = useUser();

  return useMemo(() => {
    if (!isLoaded || !user) return { isDsa: false };
    const plan = (user.publicMetadata as any)?.plan;
    return { isDsa: isDsaPlan(plan) };
  }, [user, isLoaded]);
}
