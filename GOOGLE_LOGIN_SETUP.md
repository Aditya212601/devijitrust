# Devi Ji Trust — Google Sign-In setup

The website code is connected to a dedicated Supabase project in the Trust's own organization. Google Sign-In stays hidden until its provider is enabled; donation review remains local and no payment is collected.

## Project and owner dashboard
- Project name: Devi Ji Trust
- Region: Mumbai (ap-south-1)
- Project ID: nqvbyjxlzicpqhkyxgsm
- Dashboard: https://supabase.com/dashboard/project/nqvbyjxlzicpqhkyxgsm
- User management: https://supabase.com/dashboard/project/nqvbyjxlzicpqhkyxgsm/auth/users
- Google provider settings: https://supabase.com/dashboard/project/nqvbyjxlzicpqhkyxgsm/auth/providers?provider=Google
- Redirect configuration: https://supabase.com/dashboard/project/nqvbyjxlzicpqhkyxgsm/auth/url-configuration

## One-time OAuth configuration
1. Sign in to the Trust-owned Google Cloud project and open https://console.cloud.google.com/auth/overview. Create or choose a project for Devi Ji Trust. Configure branding and audience (External if the public should log in). Use the basic OpenID, profile and email scopes only. Supply the Trust's verified support contact, homepage and privacy notice as required by Google.
2. Under Google Auth Platform → Clients → Create client, choose **Web application**.
   - Authorized JavaScript origin: `https://devijitrust.org`
   - Add `https://www.devijitrust.org` only if this hostname is actually served and used.
   - Authorized redirect URI: `https://nqvbyjxlzicpqhkyxgsm.supabase.co/auth/v1/callback`
3. In the Supabase project's Google provider settings, enable Google, paste the Google Client ID and Client Secret directly into the provider configuration, then save. **Do not commit the Client Secret or Supabase secret/service_role key to GitHub and do not send them by chat.** The website uses only the public publishable key.
4. In Supabase Auth → URL Configuration set Site URL to `https://devijitrust.org/`. Allow the exact redirect URL `https://devijitrust.org/` and optionally `https://www.devijitrust.org/` if verified and intentionally served. Avoid wildcard redirects in production.
5. Complete any Google branding/domain verification and audience publishing required by Google; if the OAuth application is in testing, only authorized test accounts may sign in.

## Verification checklist
- Open https://devijitrust.org/#account-page in a new private browser session.
- Confirm the Google sign-in button appears after provider setup.
- Sign in using an authorized test Google account, confirm the profile name/email display and the donation form auto-fill.
- Confirm the new account appears under Supabase Authentication → Users (never in a public data listing).
- Change the displayed name and sign out. Verify name persistence on next sign-in and guest UI when signed out.
- Try a second test account and verify it cannot view the first account's profile.
- Confirm the original donation review and other site navigation continue to work.
- Verify the website privacy notice and data retention/deletion support before public rollout.

No public profile or donation database tables are created: the basic account data lives in Supabase's managed Auth schema. The Trust's Supabase project administrators manage users in the Dashboard. A separate admin portal or donation/payment database needs its own authorization, access control, privacy requirements and implementation.

References: https://supabase.com/docs/guides/auth/social-sign-in/auth-google and https://supabase.com/docs/guides/auth/redirect-urls
