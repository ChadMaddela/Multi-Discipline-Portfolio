# Contact relay

The `/contact` form posts to a Google Apps Script web app that emails each
message to Chad's Gmail. It runs under his own Google account: no form
service, nothing stored (spec Section 6, D11). `Code.gs` is the whole script.

## Deploy (once)

1. Signed in to Gmail, open <https://script.google.com> → **New project**.
   Name it "Portfolio contact relay".
2. Replace the contents of `Code.gs` with this folder's `Code.gs`. Save.
3. **Deploy → New deployment** → type **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. **Deploy**, then **Authorize access** and allow it. Google asks for two
   permissions: send email as you, and see your email address (the script
   uses that to address the message to you). It cannot read your mail.
5. Copy the **Web app URL** (`https://script.google.com/macros/s/…/exec`).
   It goes in `src/content/profile.ts` as `contactEndpoint`.

## Gmail filter (once)

Messages arrive addressed to `charlesmaddela+portfolio@gmail.com`.

1. Gmail → search bar → **Show search options**.
2. **To:** `charlesmaddela+portfolio@gmail.com` → **Create filter**.
3. Tick **Apply the label: Portfolio** (and **Skip the Inbox** if you want
   them only under the label) → **Create filter**.

## Changing the script

Edit, then **Deploy → Manage deployments → Edit → Version: New version**.
The URL stays the same.
