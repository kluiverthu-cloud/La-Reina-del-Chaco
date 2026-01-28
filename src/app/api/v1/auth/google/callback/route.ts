import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const origin = request.nextUrl.origin;

  // Default redirect URLs
  const successRedirect = `${origin}/`;
  const errorRedirect = `${origin}/login?error=oauth`;

  if (!code) {
    return NextResponse.redirect(errorRedirect);
  }

  try {
    const supabase = await createSupabaseServerClient();

    // Exchange code for session
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error || !data.user) {
      console.error("OAuth callback error:", error);
      return NextResponse.redirect(errorRedirect);
    }

    // Check if user exists in database
    const existingUser = await prisma.user.findUnique({
      where: { id: data.user.id },
    });

    if (!existingUser) {
      // Create new user from OAuth data
      const userMetadata = data.user.user_metadata;
      const firstName = userMetadata?.full_name?.split(" ")[0] || "";
      const lastName =
        userMetadata?.full_name?.split(" ").slice(1).join(" ") || "";

      await prisma.user.create({
        data: {
          id: data.user.id,
          email: data.user.email!,
          role: "CUSTOMER",
          profile: {
            create: {
              first_name: firstName,
              last_name: lastName,
              phone: null,
            },
          },
        },
      });
    }

    return NextResponse.redirect(successRedirect);
  } catch (error) {
    console.error("OAuth callback error:", error);
    return NextResponse.redirect(errorRedirect);
  }
}
