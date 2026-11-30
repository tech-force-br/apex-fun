"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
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
      <PageScroll>
        <main
          className="relative flex min-h-full items-center justify-center px-6 py-12"
          aria-busy="true"
        >
          <p className="text-sm text-muted">{chromeCopy[locale].loading}</p>
        </main>
      </PageScroll>
    );
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <StudyHeader />
      <PageScroll className="relative">{children}</PageScroll>
    </div>
  );
}
