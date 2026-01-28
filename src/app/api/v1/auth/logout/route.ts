import { createSupabaseServerClient } from "@/lib/supabase/server";
import { successResponse, internalError } from "@/lib/utils";

const PATH = "/api/v1/auth/logout";

export async function POST() {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();

    return successResponse({ message: "Sesión cerrada exitosamente" });
  } catch (error) {
    console.error("Logout error:", error);
    return internalError(PATH);
  }
}
