# Production email OTP setup

## What the repository does

The application uses Supabase Auth for email delivery. It supports
email/password registration followed by email confirmation, password sign-in,
and passwordless email OTP sign-in (which can also create a first-time account).
Signup confirmation uses `verifyOtp` type `signup`; passwordless sign-in uses
type `email`. The interface requires exactly six digits. The application does
not send email itself.

The repository cannot confirm which SMTP provider or OTP settings are currently
active in the Supabase project. Supabase's built-in email service is intended
for testing and has delivery and rate limits, so configure custom SMTP before
relying on email delivery in production. Resend is one supported SMTP provider,
not an application dependency.

## Configure Supabase Auth

Open the [ROAD MANAGER PRO Supabase project](https://supabase.com/dashboard/project/nhbahjwekwefeigdntcp),
then:

1. In **Authentication > Sign In / Providers > Email**, keep Email and new-user
   sign-ups enabled, and keep email confirmation enabled. Set the OTP length to
   **6** and choose an expiry appropriate for your security policy (5–10
   minutes is a common starting point).
2. In **Authentication > Email Templates**, make sure the new-user confirmation
   and passwordless sign-in templates display `{{ .Token }}`. The templates
   must show the numeric code, not only a confirmation link.
3. In **Authentication > URL Configuration**, set the production site URL and
   add the production hostname to the allowed redirect URLs.
4. Configure custom SMTP as described below, then send test messages to both a
   new address and an existing test account. Do not disable confirmation or
   enable automatic email confirmation to work around delivery failures.
5. In the app, password registration sends a signup confirmation code;
   passwordless sign-in continues to use the email OTP flow. The **Resend**
   button resends the code for the active flow, subject to Supabase rate limits.

## Configure Resend SMTP (recommended for production)

1. Create/sign in to [Resend](https://resend.com/) and add a domain you control
   at [Resend Domains](https://resend.com/domains).
2. Publish the exact DNS records Resend provides at your DNS host. Wait until
   Resend reports the domain as verified. Use a sender address on that verified
   domain.
3. Create a Resend API key at [Resend API Keys](https://resend.com/api-keys).
   Treat it as a password; do not paste it into this repository, the app, or
   client-side build variables.
4. In Supabase, open **Authentication > SMTP Settings**, enable custom SMTP,
   and enter the provider values:
   - Host: `smtp.resend.com`
   - Port: `465` (SSL) or `587` (STARTTLS)
   - Username: `resend`
   - Password: the Resend API key, entered only in the Supabase SMTP form
   - Sender email: an address on the verified Resend domain
   - Sender name: `ROAD MANAGER PRO` (or your preferred product name)
5. Save the settings and use Supabase's email test / an end-to-end OTP test.
   Check **Authentication logs** in Supabase and Resend's **Logs** if a
   message does not arrive.

Resend is optional: another reputable SMTP provider can be used if it supports
authenticated SMTP and your sender domain is verified. Supabase's built-in
service may be sufficient for development, but is not recommended for
production delivery.

## Application build variables

Only the public Supabase project URL and public client key belong in the web
build environment:

- `SUPABASE_URL`: `https://nhbahjwekwefeigdntcp.supabase.co`
- `SUPABASE_PUBLISHABLE_KEY`: the project's publishable key (or
  `SUPABASE_ANON_KEY` for a legacy project)

These are configured in the hosting/build environment (for example, GitHub
Actions or Cloudflare Pages) and are emitted into the public app. They are not
SMTP credentials. Do **not** add SMTP host credentials, a Resend API key, a
Supabase service-role/secret key, or any other server-side secret to
`.env.example`, `app-config.json`, the browser app, or public build variables.
SMTP is configured in Supabase's dashboard, not by adding SMTP environment
variables to this repository.

See [the Arabic OTP setup guide](EMAIL_OTP_SETUP_AR.md) for the corresponding
dashboard checklist.
