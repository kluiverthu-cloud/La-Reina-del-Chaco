import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { internalError } from "@/lib/utils";

const PATH = "/api/v1/auth/google";

export async function GET(request: NextRequest) {
  try {
    const origin = request.headers.get("origin") || request.nextUrl.origin;
    const redirectTo = `${origin}/api/v1/auth/google/callback`;

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    });

    if (error) {
      console.error("Google OAuth error:", error);
      return internalError(PATH);
    }

    if (data.url) {
      return NextResponse.redirect(data.url);
    }

    return internalError(PATH);
  } catch (error) {
    console.error("Google OAuth error:", error);
    return internalError(PATH);
  }
}
