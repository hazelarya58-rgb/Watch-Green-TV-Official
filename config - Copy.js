/* Site settings. Fill these in after following README.md. Leave empty to keep the feature switched off.
   Nothing secret belongs here: the Supabase "anon" key and a referrer-restricted YouTube key are designed to be public. */
window.GTV_CONFIG = {
  supabaseUrl: 'https://mmddxzgmtejxssoyczib.supabase.co',        // e.g. 'https://abcdxyz.supabase.co'   (accounts + reviews)
  supabaseAnonKey: 'sb_publishable__1rCJKjRuk9MY-YamtKg1g_2Q1C-k4c',    // the "anon public" key from Supabase > Project Settings > API
  googleLogin: false,     // set true only after enabling Google in Supabase > Authentication > Providers
  aiChat: false,          // true = the chat assistant uses real AI (needs ANTHROPIC_API_KEY on Netlify, see README)
  youtubeApiKey: ''       // optional: YouTube Data API v3 key restricted to your website address (automatic new dramas/videos)
};
