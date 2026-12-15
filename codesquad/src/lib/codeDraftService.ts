
import { supabase } from "./supabase";
import type { CodeLanguage } from "../types/editor";

export interface CodeDraft {
  id: string;
  user_id: string;
  challenge_id: string;
  language: CodeLanguage;
  source_code: string;
  updated_at: string;
}

export async function getCodeDraft(
  userId: string,
  challengeId: string,
  language: CodeLanguage
): Promise<CodeDraft | null> {
  const { data, error } = await supabase
    .from("code_drafts")
    .select("*")
    .eq("user_id", userId)
    .eq("challenge_id", challengeId)
    .eq("language", language)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data as CodeDraft | null;
}

export async function saveCodeDraft(
  userId: string,
  challengeId: string,
  language: CodeLanguage,
  sourceCode: string
): Promise<void> {
  const { error } = await supabase
    .from("code_drafts")
    .upsert(
      {
        user_id: userId,
        challenge_id: challengeId,
        language,
        source_code: sourceCode,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "user_id,challenge_id,language",
      }
    );

  if (error) {
    throw new Error(error.message);
  }
}
