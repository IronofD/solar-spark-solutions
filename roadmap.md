# Roadmap

- [x] Blog section: /blog index + /blog/$slug with 4 Kerala solar articles, JSON-LD, sitemap entries, nav link
- [x] Verify blog builds and renders
- [x] Dedicated Kerala landing page at /solar-company-kerala with useful content, LocalBusiness JSON-LD, sitemap + footer link
- [x] Diagnose and fix inquiry delivery to the external database, including a native form-submit fallback
- [x] Add admin inquiry delivery-status visibility and a secure retry action for unsynced leads
- [ ] Finish replacing all Supabase-backed features (including MCP authorization and the scheduled keep-alive) only after each replacement is verified
- [ ] Revoke the Turso token that was shared in chat; the replacement database connection has been verified
- [x] Use Clerk for sign-in; store the admin role and app records in Turso
- [x] Set up Clerk for this project after the setup checklist was approved and its keys were securely connected
- [ ] Sign in at /admin with the verified administrator account, then use “Move existing records”; verify the migrated projects, inquiries, and photos before retiring the old backend
