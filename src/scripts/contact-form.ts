/**
 * Posts the /contact form in the background (ContactForm.astro) and reports
 * in its live region, so the sender stays on the page. Without this script
 * the browser posts the form itself; nothing depends on it.
 *
 * The relay (contact-relay/Code.gs) answers `format=json` with
 * { ok: true } or { ok: false, error }. The request is a plain form-encoded
 * POST (no preflight); CSP connect-src allows only the relay's hosts.
 */
interface RelayReply {
  ok: boolean;
  error?: string;
}

const isRelayReply = (value: unknown): value is RelayReply =>
  typeof value === 'object' && value !== null && 'ok' in value && typeof value.ok === 'boolean';

export function mountContactForm(): void {
  const form = document.querySelector<HTMLFormElement>('form[data-contact-form]');
  const status = form?.querySelector<HTMLElement>('[data-contact-status]');
  const button = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (!form || !status || !button) return;

  const say = (text: string) => {
    status.textContent = text;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const body = new URLSearchParams();
    for (const [key, value] of new FormData(form)) if (typeof value === 'string') body.append(key, value);
    body.append('format', 'json');

    button.disabled = true;
    say('Sending…');
    fetch(form.action, { method: 'POST', body })
      .then((response) => response.json() as Promise<unknown>)
      .then((reply) => {
        if (isRelayReply(reply) && reply.ok) {
          form.reset();
          say('Thank you. Your message has been sent.');
        } else {
          say(isRelayReply(reply) && reply.error ? reply.error : 'Something went wrong. Please try again.');
        }
      })
      .catch(() => {
        say(`The message could not be sent. Please email ${form.dataset['fallbackEmail'] ?? 'me'} directly.`);
      })
      .finally(() => {
        button.disabled = false;
      });
  });
}
