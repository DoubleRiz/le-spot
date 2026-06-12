"use server";

// =============================================================================
// src/app/actions/bookings.ts — Server Actions de réservation
// =============================================================================
//
// "use server" : ces fonctions tournent sur le serveur, déclenchées par des
// <form action={...}> dans les composants (client ou serveur).
//
// C'est le modèle "une fonction côté serveur déclenchée par un bouton" :
// l'analogie directe avec un scénario Make ou un workflow n8n.
// Le navigateur envoie les données du formulaire → le serveur exécute la
// fonction → revalidatePath() force Next.js à rafraîchir les pages concernées.

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth-guards";
import { bookingSchema } from "@/lib/schemas";

// BookingResult — ce que renvoie createBooking.
// ok: true  = réservation créée
// ok: false + error: "..." = problème
export type BookingResult = { ok: boolean; error: string | null };

// createBooking — crée une réservation pour l'utilisateur connecté.
//
// src/app/actions/bookings.ts (extrait corrigé)

export async function createBooking(
  _prevState: BookingResult,
  formData: FormData,
): Promise<BookingResult> {
  const user = await requireUser();      // garde du chapitre 5

  // 1. On valide AVANT tout. Object.fromEntries transforme le FormData en objet.
  const parsed = bookingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, error: "Données de réservation invalides." };
  }

  // 2. parsed.data est propre ET bien typé : court_id et start_hour sont des
  //    nombres, date est une chaîne validée. Plus aucun Number() à la main.
  const { court_id, date, start_hour } = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase.from("bookings").insert({
    court_id,
    user_id: user.id,   // toujours la session, jamais le formulaire
    date,
    start_hour,
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/");
  revalidatePath("/mes-reservations");
  return { ok: true, error: null };
}

// cancelBooking — annule une réservation (passe son status à "annulee").
//
// src/app/actions/bookings.ts (extrait corrigé)

export async function cancelBooking(formData: FormData): Promise<void> {
  const user = await requireUser();      // 1. connecté ?
  const supabase = await createClient();
  const id = Number(formData.get("id"));

  await supabase
    .from("bookings")
    .update({ status: "annulee" })
    .eq("id", id)
    .eq("user_id", user.id);             // 2. ET la réservation est la sienne

  revalidatePath("/");
  revalidatePath("/mes-reservations");
}