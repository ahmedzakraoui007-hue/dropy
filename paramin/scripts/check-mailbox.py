import imaplib
import os
import ssl
import subprocess
import sys
import time
import uuid

host = "ssl0.ovh.net"
user = os.environ["SMTP_USER"]
mid = f"<paramini-test-{uuid.uuid4()}@paramini.tn>"
stage = "IMAP"
try:
    with imaplib.IMAP4_SSL(host, ssl_context=ssl.create_default_context(), timeout=20) as inbox:
        inbox.login(user, os.environ["SMTP_PASS"])
        if inbox.select("INBOX", readonly=True)[0] != "OK":
            raise RuntimeError()
        print("IMAP read-only OK", flush=True)
        stage = "SMTP"
        subprocess.run(["node", "scripts/send-alert-test.mjs", mid], check=True, timeout=45)
        stage = "INBOX"
        for attempt in range(18):
            status, matches = inbox.search(None, "HEADER", "Message-ID", '"' + mid + '"')
            if status == "OK" and matches[0]:
                print("Paramini alert received in INBOX", flush=True)
                break
            time.sleep(5)
            inbox.noop()
        else:
            raise RuntimeError()
except Exception:
    sys.exit("Mailbox check failed at " + stage)
