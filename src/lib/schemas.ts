// src/lib/schemas.ts
import { z } from "zod";
import { todayISO } from "@/lib/dates";

export const bookingSchema = z.object({
    // un entier strictement positif (un id de terrain réel)
    court_id: z.coerce.number().int().positive(),

    // une chaîne "YYYY-MM-DD" qui n'est pas dans le passé
    date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Date au mauvais format")
        .refine((d) => d >= todayISO(), "On ne réserve pas dans le passé"),

    // une heure d'ouverture : entier entre 9 et 21
    start_hour: z.coerce.number().int().min(9).max(21),
});