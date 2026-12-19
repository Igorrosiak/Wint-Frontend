import { expect } from "@playwright/test";

const MAILPIT = process.env.E2E_MAILPIT_URL ?? "http://localhost:18025";

type Message = { subject: string; text: string };

/** The newest email sent to `to`, waiting for it: the API sends after its transaction commits. */
export async function latestEmail(to: string, subject?: RegExp): Promise<Message> {
  let found: Message | undefined;
  await expect(async () => {
    const search = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`);
    const { messages } = (await search.json()) as { messages: { ID: string; Subject: string }[] };
    const match = messages.find((message) => !subject || subject.test(message.Subject));
    expect(match, `no email to ${to}`).toBeDefined();
    const message = (await (await fetch(`${MAILPIT}/api/v1/message/${match?.ID}`)).json()) as { Subject: string; Text: string };
    found = { subject: message.Subject, text: message.Text };
  }).toPass({ timeout: 10_000 });
  return found as Message;
}

/** The link in an email, made relative so it opens on the app under test. */
export function linkIn(email: Message): string {
  const url = email.text.match(/https?:\/\/\S+#token=[\w-]+/)?.[0];
  if (!url) throw new Error(`No link in: ${email.text}`);
  const { pathname, hash } = new URL(url);
  return pathname + hash;
}
