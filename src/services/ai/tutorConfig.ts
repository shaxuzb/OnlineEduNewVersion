/**
 * Trial of the AI tutor: development builds only. The key sits in
 * `.env.development.local`, which release bundles never read, so it cannot end
 * up in the store. Before release the requests must go through the backend.
 */
export const geminiApiKey = __DEV__
  ? (process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? "")
  : "";

export const isTutorAvailable = geminiApiKey.length > 0;
