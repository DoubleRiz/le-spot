// src/lib/auth-guards.ts
import { createClient } from "@/lib/supabase/server";

// requireUser — renvoie l'utilisateur connecté, ou coupe net.
export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Non authentifié.");
  }
  return user;
}

// requireAdmin — comme requireUser, mais exige en plus le rôle admin.
export async function requireAdmin() {
  const user = await requireUser();
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    throw new Error("Accès réservé aux administrateurs.");
  }
  return user;
}