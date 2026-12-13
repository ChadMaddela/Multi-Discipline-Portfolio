/**
 * Portfolio contact relay: a Google Apps Script web app, deployed from the
 * owner's own Google account (see contact-relay/README.md). The /contact
 * form posts here; the script emails the message to the owner's Gmail and
 * keeps nothing (spec Section 6, D11).
 *
 *   - Sends with MailApp (send-only scope), never reads the mailbox.
 *   - Delivers to <owner>+portfolio@gmail.com, so a Gmail filter on that
 *     address files every message under the "Portfolio" label.
 *   - Reply-To is the sender, so "Reply" answers them directly.
 *   - Stores no submission: no sheet, no log. The only state is an hourly
 *     counter in the script cache (rate limit), which expires on its own.
 *   - A hidden "website" field catches bots: filled in, the post is dropped
 *     with a normal-looking success.
 *   - Line breaks are stripped from the subject, name and address (no header
 *     injection); every field has a length cap.
 *
 * The page sends `format=json` when its script posts the form; without
 * JavaScript the browser posts it directly and gets a small HTML page back.
 */

const SITE_CONTACT_URL = 'https://chadmaddela.github.io/contact/';
const MAX_LENGTH = { name: 100, email: 254, subject: 150, message: 5000 };
/** Messages accepted per hour, across all senders. */
const HOURLY_LIMIT = 20;

function doPost(e) {
  const params = (e && e.parameter) || {};
  const json = params.format === 'json';

  if (params.website) return reply(json, true);

  const name = oneLine(params.name, MAX_LENGTH.name);
  const email = oneLine(params.email, MAX_LENGTH.email);
  const subject = oneLine(params.subject_custom, MAX_LENGTH.subject) || oneLine(params.subject, MAX_LENGTH.subject);
  const message = String(params.message || '').trim().slice(0, MAX_LENGTH.message);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || !message) {
    return reply(json, false, 'Please give your email address, a subject and a message.');
  }
  if (!withinHourlyLimit()) {
    return reply(json, false, 'Too many messages this hour. Please try again later, or email me directly.');
  }

  const owner = Session.getEffectiveUser().getEmail();
  MailApp.sendEmail({
    to: owner.replace('@', '+portfolio@'),
    replyTo: email,
    name: 'Portfolio contact form',
    subject: subject,
    body: 'From: ' + (name || '(no name given)') + ' <' + email + '>\n\n' + message + '\n\n-- Sent from the contact form on ' + SITE_CONTACT_URL,
  });
  return reply(json, true);
}

/** Text on one line, trimmed and capped. */
function oneLine(value, max) {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);
}

/** Counts this message against the hour's limit; false once it is reached. */
function withinHourlyLimit() {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const cache = CacheService.getScriptCache();
    const key = 'sent-' + Math.floor(Date.now() / 3600000);
    const count = Number(cache.get(key) || 0);
    if (count >= HOURLY_LIMIT) return false;
    cache.put(key, String(count + 1), 3600);
    return true;
  } finally {
    lock.releaseLock();
  }
}

function reply(json, ok, error) {
  if (json) {
    return ContentService.createTextOutput(JSON.stringify(ok ? { ok: true } : { ok: false, error: error }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  const text = ok ? 'Thank you. Your message has been sent.' : error;
  return HtmlService.createHtmlOutput(
    '<p style="font-family:serif;font-size:18px">' + text + '</p>' +
    '<p style="font-family:serif;font-size:18px"><a href="' + SITE_CONTACT_URL + '" target="_top">Back to the site</a></p>'
  ).setTitle(ok ? 'Message sent' : 'Message not sent');
}
