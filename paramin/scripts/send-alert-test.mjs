import nodemailer from "nodemailer";
import { mail } from "./alert-template.mjs";

const {
  SMTP_USER: user,
  SMTP_PASS: pass,
  SMTP_HOST: host,
  SMTP_PORT,
  PARAMIN_ALERT_FROM,
} = process.env;
const external = process.argv[2] === "--external";
const recipient = external ? process.env.TEST_ADDRESS?.trim() : user;
if (!recipient || !/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(recipient)) throw Error("Missing test mailbox");
const messageId = external ? "<paramini-test-" + crypto.randomUUID() + "@paramini.tn>" : process.argv[2];
if (
  host !== "ssl0.ovh.net" ||
  !/^[a-z0-9._+-]+@paramini\.tn$/i.test(user) ||
  !/^<paramini-test-[a-f0-9-]{36}@paramini\.tn>$/.test(messageId)
)
  throw Error("Invalid test settings");
const port = Number(SMTP_PORT || 465);
const transport = nodemailer.createTransport({
  host,
  port,
  secure: port === 465,
  requireTLS: true,
  auth: { user, pass },
});
const test = mail(
  {
    lang: "fr",
    token: "00000000-0000-0000-0000-000000000000",
    start_price: 30,
  },
  {
    title: "SVR Sebiaclear Micro Peel 150 ml",
    slug: "svr-sebiaclear-micro-peel-150ml-e0986ff7",
    minPrice: 25,
  },
  "Boutique de démonstration",
  "https://paramini.tn",
);
try {
  const result = await transport.sendMail({
    from: PARAMIN_ALERT_FROM || user,
    to: recipient,
    messageId,
    subject: "[TEST PARAMINI] " + test.subject,
    html:
      "<p>Test de réception Paramini. Prix fictifs, aucune action requise.</p>" +
      test.html,
    headers: { "List-Unsubscribe": "<" + test.unsub + ">" },
  });
  if (result.accepted.length !== 1) throw Error();
  console.log("Paramini SMTP accepted");
} catch {
  process.exitCode = 1;
}
