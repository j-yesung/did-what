import { type NextRequest, NextResponse } from "next/server";

import { SUPABASE_JWKS } from "@/shared/api/supabase/jwks";
import { createClient } from "@/shared/api/supabase/server";
import { isUuid } from "@/shared/lib/validation/is-uuid";

type Context = { params: Promise<{ avatarId: string; memberId: string }> };

export const getMemberAvatar = async (_request: NextRequest, { params }: Context) => {
  const { avatarId, memberId } = await params;
  if (!isUuid(memberId) || !isUuid(avatarId)) return new NextResponse(null, { status: 404 });

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims(undefined, { jwks: SUPABASE_JWKS });
  if (!auth?.claims.sub) return new NextResponse(null, { status: 401 });

  const { data } = await supabase.storage.from("avatars").download(`${auth.claims.sub}/${memberId}/${avatarId}`);
  if (!data) return new NextResponse(null, { status: 404 });

  return new NextResponse(data, {
    headers: {
      "Cache-Control": "private, max-age=31536000, immutable",
      "Content-Type": "image/jpeg",
      "X-Content-Type-Options": "nosniff",
    },
  });
};
