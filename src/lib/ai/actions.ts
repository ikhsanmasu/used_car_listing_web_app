"use server";

import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { buildSystemPrompt, askOpenAI } from "./advisor";

export async function hasAIKey(): Promise<boolean> {
  return Boolean(env.OPENAI_API_KEY);
}

export async function askAdvisor(
  listingId: string,
  question: string,
): Promise<{ text: string } | { error: string }> {
  if (!env.OPENAI_API_KEY) {
    return { error: "Fitur AI tidak tersedia — API key belum dikonfigurasi." };
  }

  const listing = await db.listing.findUnique({
    where: { id: listingId },
    include: { images: { orderBy: { order: "asc" } } },
  });

  if (!listing) {
    return { error: "Listing tidak ditemukan." };
  }

  try {
    const system = buildSystemPrompt(listing);
    const text = await askOpenAI(system, question, env.OPENAI_API_KEY);
    return { text };
  } catch (err) {
    console.error("AI advisor error:", err);
    return {
      error:
        err instanceof Error
          ? `Gagal menghubungi AI: ${err.message}`
          : "Gagal menghubungi AI. Coba lagi nanti.",
    };
  }
}
