// Reference Supabase Edge Function for ÖGRENGO AI Teacher Provider Abstraction
// Deploy with: supabase functions deploy ai-teacher
// Required secret: supabase secrets set GEMINI_API_KEY=...

export interface AITeacherRequest {
  teacherId: 'ogo' | 'emma' | 'alex';
  cefrLevel: string;
  userMessage: string;
  supportTurkish: boolean;
  scenarioTitle?: string;
}

export interface AITeacherProvider {
  reply(input: AITeacherRequest, verifiedAgeGroup: 'child' | 'teen' | 'adult' | 'senior'): Promise<{
    reply: string;
    turkishTranslation: string;
    grammarCorrection: string;
    betterExpression: string;
    vocabularySuggestions: string[];
  }>;
}

/*
 * Production implementation checklist:
 * 1. Verify Supabase JWT Authorization header (`supabase.auth.getUser()`). Never trust client role/ageGroup.
 * 2. Query `user_profiles.age_group` and `parental_controls.consent_verified` server-side.
 *    Block `age_group = 'child'` when `consent_verified = false` with HTTP 403 PARENTAL_CONSENT_REQUIRED.
 * 3. Enforce per-user rate limit & daily quota from `subscriptions.tier`.
 * 4. Call Google Gemini server-side using Deno.env.get('GEMINI_API_KEY') with model 'gemini-helium'.
 * 5. Persist sanitized session turns to `speaking_sessions` and `speaking_messages`.
 * 6. Return structured JSON with user-friendly errors and zero raw stack traces or secrets.
 */
