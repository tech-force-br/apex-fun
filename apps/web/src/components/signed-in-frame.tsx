"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { PageSpinner } from "@/components/check-result";
import { PageScroll } from "@/components/site-footer";
import { StudyHeader } from "@/components/study-header";
import { useLocale } from "@/components/locale-provider";
import { useMockAuth } from "@/components/mock-auth-provider";
import { chromeCopy } from "@/lib/locale";

/** Signed-in chrome. Study routes use this outside the route group. */
export function SignedInFrame({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { ready, session, recoveryHold } = useMockAuth();

  useEffect(() => {
    if (ready && !session && !recoveryHold) router.replace("/");
  }, [ready, session, recoveryHold, router]);

  if (!ready || !session) {
    return (
      <div className="relative flex min-h-0 flex-1 flex-col">
        <StudyHeader />
        <main
          className="relative flex items-center justify-center px-6 py-12 md:h-[calc(100dvh-var(--study-header-height))] md:min-h-0 md:flex-1"
          aria-busy="true"
        >
          <PageSpinner />
          <span className="sr-only" role="status">
            {chromeCopy[locale].loading}
          </span>
        </main>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <StudyHeader />
      <PageScroll className="relative">{children}</PageScroll>
    </div>
  );
}
