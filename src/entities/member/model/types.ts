import type { Tables } from "@/shared/api/supabase/database.types";

export type AccountMember = Tables<"account_members">;

export type MemberProfile = Pick<AccountMember, "avatar_id" | "id" | "name">;
