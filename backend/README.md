# Backend contact email

Contact form submissions are saved as inquiries and emailed to `syncronai99@gmail.com` through the Resend API.

Configure these environment variables on the server (or in the repository-root `.env` file for local development):

- `RESEND_API_KEY`: API key for the Resend account.
- `CONTACT_FROM_EMAIL`: sender address verified with Resend.

If email delivery fails, the inquiry remains saved and the API returns an error instead of reporting that the email was sent.
