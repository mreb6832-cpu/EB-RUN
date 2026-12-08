
/* =========================================
   EB RUN — SUPABASE CONNECTION
   File: js/supabase.js
========================================= */

(() => {
  "use strict";

  const SUPABASE_URL =
    "https://mrvheuzyrbaqhcsyznpw.supabase.co";

  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_XhAVxWt9YMT6mDnEoRUECw_zktldJ79";

  function initializeSupabase() {
    if (!window.supabase || !window.supabase.createClient) {
      console.error(
        "EB RUN: Supabase library not loaded. Check the CDN script."
      );
      return;
    }

    const client = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY,
      {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true
        }
      }
    );

    window.EBRun = window.EBRun || {};

    // Main Supabase client
    window.EBRun.supabase = client;

    // Database access
    window.EBRun.db = client;

    // Connect existing authentication module
    if (window.EBRun.auth?.setClient) {
      window.EBRun.auth.setClient(client);
    }

    // Notify other modules that Supabase is ready
    document.dispatchEvent(
      new CustomEvent("ebrun:supabase-ready")
    );

    console.info("EB RUN: Supabase connected successfully.");
  }

  initializeSupabase();

})();
