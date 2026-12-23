/* Parent accounts live in this app's own Supabase project.
   The URL and the publishable ("anon") key are meant to be public: the
   database's row-level security decides what each signed-in parent can see.
   Leave them empty to run without accounts (everything stays on the device). */
window.BP = window.BP || {};
BP.CONFIG = {
  supabaseUrl: "https://gkvppjtflohapeoblfuj.supabase.co",
  supabaseKey: "sb_publishable_dsYi_wlAuewqs8ynUsn-Gg_znaLk2ql",
  superAdmin: "dawit.jiru@gmail.com",
};
