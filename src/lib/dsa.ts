// Shared DSA-licence plan check. A DSA licence is the same Pro account
// (isPro stays true — fonts, TTS, export, grammar check all still work),
// just with Simplify, Rewrite sentence, the Writing Coach and the Writing
// Mentor refused server-side rather than only hidden in the UI, per the
// DfE policy constraint on "spelling and grammar software" doing the
// writing for a student under assessment.
export const DSA_PLAN = 'dsa';

export function isDsaPlan(plan: unknown): boolean {
  return plan === DSA_PLAN;
}
