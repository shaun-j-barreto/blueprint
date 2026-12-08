import nodemailer, { type Transporter } from "nodemailer";

export type MailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

type TransportKind = "brevo" | "smtp" | "console";

const brevoEndpoint = "https://api.brevo.com/v3/smtp/email";

const brevoApiKey = process.env.BREVO_API_KEY?.trim();
const smtpHost = process.env.SMTP_HOST?.trim();
const smtpPort = Number(process.env.SMTP_PORT ?? 1025);
const smtpUser = process.env.SMTP_USER?.trim();
const smtpPass = process.env.SMTP_PASSWORD;
const from =
  process.env.MAIL_FROM?.trim() || "BluePrint <no-reply@blueprint.local>";

/**
 * Resolves the transport once at startup.
 *
 * `MAIL_TRANSPORT` wins when it names a supported mode. An explicit `brevo` or
 * `smtp` without its credentials falls back to the log preview rather than
 * failing requests. When the variable is unset the HTTP API is preferred over
 * SMTP because managed hosts (Render, Fly, most PaaS free tiers) block
 * outbound SMTP ports; with neither credential set the message is printed to
 * the log, which keeps local development, CI and the test suite free of
 * external services.
 */
const requestedTransport = process.env.MAIL_TRANSPORT?.trim().toLowerCase();

const resolveTransport = (): TransportKind => {
  if (requestedTransport === "console") return "console";
  if (requestedTransport === "brevo") return brevoApiKey ? "brevo" : "console";
  if (requestedTransport === "smtp") return smtpHost ? "smtp" : "console";
  if (requestedTransport) return "console"; // Unrecognised mode.

  if (brevoApiKey) return "brevo";
  if (smtpHost) return "smtp";
  return "console";
};

const transport = resolveTransport();

if (
  requestedTransport &&
  requestedTransport !== "console" &&
  transport === "console"
) {
  const reason =
    requestedTransport === "brevo" || requestedTransport === "smtp"
      ? "its credentials are missing"
      : "it is not a supported mode";
  console.warn(
    `MAIL_TRANSPORT=${requestedTransport} ignored because ${reason}; emails will be logged instead of sent.`,
  );
}

/** True when a real transport is configured; used to decide whether links are surfaced. */
export const isMailerConfigured = transport !== "console";

let transporter: Transporter | null = null;

const getTransporter = (): Transporter | null => {
  if (transport !== "smtp" || !smtpHost) return null;
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: process.env.SMTP_SECURE === "true",
    auth: smtpUser ? { user: smtpUser, pass: smtpPass } : undefined,
  });

  return transporter;
};

/** Splits `Name <address>` into Brevo's sender object, tolerating a bare address. */
const parseSender = (value: string): { name?: string; email: string } => {
  const match = /^\s*(.*?)\s*<([^<>]+)>\s*$/.exec(value);
  if (match) {
    const name = match[1]?.trim();
    const email = match[2]?.trim();
    if (email) return name ? { name, email } : { email };
  }

  return { email: value.trim() };
};

/**
 * Brevo's transactional HTTP API. Used instead of SMTP on hosts that block
 * outbound mail ports; it always runs over 443. Throws on a non-2xx response so
 * the shared handler below can log it and report failure.
 */
const sendWithBrevo = async (message: MailMessage): Promise<void> => {
  if (!brevoApiKey) throw new Error("BREVO_API_KEY is not set");

  const response = await fetch(brevoEndpoint, {
    method: "POST",
    headers: {
      "api-key": brevoApiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: parseSender(from),
      to: [{ email: message.to }],
      subject: message.subject,
      htmlContent: message.html,
      textContent: message.text,
    }),
    // Do not let a stalled API call hold the triggering request open forever.
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Brevo responded ${response.status}: ${
        detail.slice(0, 500) || response.statusText
      }`,
    );
  }
};

const logPreview = (message: MailMessage): void => {
  console.log(
    [
      "",
      "────────── email preview (no mail transport configured) ──────────",
      `To:      ${message.to}`,
      `Subject: ${message.subject}`,
      "",
      message.text,
      "─────────────────────────────────────────────────────────────────",
      "",
    ].join("\n"),
  );
};

/**
 * Sends a message through the configured transport (Brevo HTTP API, SMTP, or a
 * log preview). Without a real transport — local development, CI — the message
 * is printed to the server log instead so flows that depend on a link —
 * invitations, assignments — stay testable without extra services.
 *
 * Never throws: a mail outage must not roll back the database work that
 * triggered the message. Callers get a boolean so they can report delivery.
 */
export const sendMail = async (message: MailMessage): Promise<boolean> => {
  try {
    if (transport === "brevo") {
      await sendWithBrevo(message);
      return true;
    }

    if (transport === "smtp") {
      const smtp = getTransporter();
      if (!smtp) throw new Error("SMTP selected but SMTP_HOST is not set");
      await smtp.sendMail({ from, ...message });
      return true;
    }
  } catch (error) {
    console.error("Failed to send email", {
      transport,
      to: message.to,
      subject: message.subject,
      error,
    });
    return false;
  }

  logPreview(message);
  return false;
};
