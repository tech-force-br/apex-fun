import { AdminGate } from "@/components/admin-gate";
import { AdminView } from "@/components/admin-view";
import { StudyCurriculumError } from "@/components/study-gate";
import { sessionFromSupabase } from "@/lib/auth-session";
import { loadOwnerCurriculum } from "@/lib/curriculum-db";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Admin · ApexFun",
};

export default async function AdminPage() {
  let isAdmin = false;
  try {
    const session = await sessionFromSupabase(await createClient());
    isAdmin = session?.isAdmin === true;
  } catch {
    isAdmin = false;
  }

  if (!isAdmin) {
    return <AdminGate>{null}</AdminGate>;
  }

  const loaded = await loadOwnerCurriculum();
  if (!loaded.ok) {
    return (
      <AdminGate>
        <StudyCurriculumError />
      </AdminGate>
    );
  }

  return (
    <AdminGate>
      <AdminView modules={loaded.modules} compileFailTests={loaded.compileFailTests} />
    </AdminGate>
  );
}
