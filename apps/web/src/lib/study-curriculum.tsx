"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { CurriculumModule } from "@/lib/curriculum";

const CurriculumContext = createContext<CurriculumModule[] | null>(null);

/**
 * The catalog loaded with the study layout.
 * Card, topic, and module changes keep this copy. A reload reads it again.
 */
export function StudyCurriculumProvider({
  modules,
  children,
}: {
  modules: CurriculumModule[];
  children: ReactNode;
}) {
  return (
    <CurriculumContext.Provider value={modules}>{children}</CurriculumContext.Provider>
  );
}

export function useStudyCurriculum() {
  const modules = useContext(CurriculumContext);
  if (!modules) throw new Error("Study curriculum is unavailable.");
  return modules;
}
