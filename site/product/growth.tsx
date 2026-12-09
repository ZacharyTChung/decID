import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { UserPlus } from "lucide-react";
import { PhoneButton, SheetLayer } from "../../src/components/product/pass";
import type { DecidCloud, MerchantId, Person } from "./cloud";
import { copyText, useCloud } from "./hooks";

/**
 * The growth loop inside the Pass: after getting in at a venue, share a "Skip the ID line"
 * invite. A friend who opens it gets their own Pass in about a minute and walks straight in next
 * time; the venue's Analytics counts Passes per invite code, never who invited whom.
 */

export function InviteSheet({ cloud, person, venue = "neonhall", venueName = "Neon Hall", onClose }: { cloud: DecidCloud; person: Person; venue?: MerchantId; venueName?: string; onClose: () => void }) {
  useCloud(cloud);
  const invite = cloud.inviteFor(person, venue);
  const url = cloud.inviteUrl(invite);
  const [qr, setQr] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<boolean>();
  const [error, setError] = useState<string>();
  useEffect(() => {
    void QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#171B20", light: "#FFFFFF" } }).then(setQr);
  }, [url]);
  return (
    <SheetLayer labelledBy="invite-title">
      <div className="max-h-[92%] overflow-y-auto rounded-t-[22px] bg-white px-5 pb-7 pt-2 shadow-sheet animate-sheet-in" data-testid="invite-sheet">
        <div className="mx-auto mb-4 h-1 w-9 rounded-full bg-ink-6" aria-hidden />
        <h3 id="invite-title" className="text-[20px] font-semibold leading-7 text-ink-12">
          Skip the ID line together
        </h3>
        <p className="mt-1 text-[15px] leading-[22px] text-ink-10">Friends who open this get their own decID Pass in about a minute, then walk into {venueName} without handing over their ID.</p>
        <div className="mx-auto mt-5 w-44 rounded-[12px] border border-ink-4 p-3">
          {qr ? <div className="aspect-square [&>svg]:h-full [&>svg]:w-full" role="img" aria-label={`Invite QR code ${invite.code}`} dangerouslySetInnerHTML={{ __html: qr }} /> : <div className="aspect-square" />}
        </div>
        <p className="mt-3 text-center font-mono text-ui text-ink-11" data-testid="invite-code">
          {url.replace("https://", "")}
        </p>
        <div className="mt-4 grid gap-2">
          <PhoneButton
            variant="secondary"
            onClick={async () => {
              setCopied(await copyText(url));
            }}
          >
            {copied === undefined ? "Copy invite link" : copied ? "Link copied" : "Copy blocked here: press and hold the link"}
          </PhoneButton>
          <PhoneButton
            testId="invite-simulate"
            busy={busy}
            onClick={async () => {
              setBusy(true);
              setError(undefined);
              try {
                await cloud.acceptInvite(invite.code, `Friend ${invite.joined + 1}`);
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <UserPlus size={18} strokeWidth={1.75} aria-hidden /> {busy ? "Your friend is getting a Pass…" : "Demo: a friend opens it"}
          </PhoneButton>
          {error && (
            <p className="text-center text-ui text-bad" role="alert">
              {error}
            </p>
          )}
        </div>
        <p className="mt-4 text-center text-ui text-ink-11" data-testid="invite-joined" aria-live="polite">
          Friends who joined: <span className="num font-semibold text-ink-12">{invite.joined}</span>
        </p>
        <p className="mt-2 text-center text-meta text-ink-10">The link holds a random code, not your name. {venueName} sees how many Passes its invites brought, never who invited whom.</p>
        <div className="mt-3">
          <PhoneButton variant="plain" onClick={onClose}>
            Done
          </PhoneButton>
        </div>
      </div>
    </SheetLayer>
  );
}
