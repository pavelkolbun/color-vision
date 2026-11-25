'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { internalPath } from '../lib/links';

/** Открывает ссылку из CMS: свой сайт — через роутер, чужой — в новой вкладке. */
export function useOpenLink() {
  const router = useRouter();
  return useCallback(
    (url: string) => {
      const path = internalPath(url, window.location.origin);
      if (path) return router.push(path);
      try {
        new URL(url);
      } catch {
        return;
      }
      window.open(url, '_blank', 'noopener,noreferrer');
    },
    [router],
  );
}
