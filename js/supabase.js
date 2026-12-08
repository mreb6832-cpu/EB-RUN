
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

  window.EBRun = window.EBRun || {};

  if (!window.supabase?.createClient) {
    console.error(
      "EB RUN: Supabase library is not loaded."
    );

    window.EBRun.supabaseStatus = "library-missing";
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

  // Make Supabase available throughout EB RUN.
  window.EBRun.supabase = client;

  // Connect the existing authentication module.
  if (window.EBRun.auth?.setClient) {
    window.EBRun.auth.setClient(client);
  }

  // Database helper functions.
  window.EBRun.database = {
    async select(table, options = {}) {
      let query = client.from(table).select(
        options.columns || "*"
      );

      if (options.order) {
        query = query.order(
          options.order.column,
          { ascending: options.order.ascending ?? true }
        );
      }

      if (options.limit) {
        query = query.limit(options.limit);
      }

      return await query;
    },

    async insert(table, records) {
      return await client
        .from(table)
        .insert(records)
        .select();
    },

    async update(table, values, column, value) {
      return await client
        .from(table)
        .update(values)
        .eq(column, value)
        .select();
    },

    async delete(table, column, value) {
      return await client
        .from(table)
        .delete()
        .eq(column, value);
    }
  };

  window.EBRun.supabaseStatus = "connected";

  document.dispatchEvent(
    new CustomEvent("ebrun:supabase-ready", {
      detail: { client }
    })
  );

  console.info("EB RUN: Supabase initialized successfully.");

})();
