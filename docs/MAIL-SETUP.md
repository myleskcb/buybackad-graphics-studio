# Mail out: what the owner sets up

The code is in place (DESIGN-LAW 182, OPEN-ITEMS §CJ): **Forgot password?** in both sign-in
windows, the reset page (`reset.html`), and a link to confirm the address when someone makes an
account with an email and a password (`confirm.html`). Nothing is sent until the Resend key is in
Netlify. Until then, Forgot password? tells people to write to support@webuy.ad, and nobody is
asked to confirm anything.

You do these steps yourself: they need your sign-ins, and you paste the key. About 15 minutes,
plus the wait for DNS.

## Why Resend

The owner chose it on 2026-12-23, over Postmark (2026-11-24, never switched on). Its free plan is
3,000 emails a month, at most 100 a day, for up to three domains; Postmark's is 100 a month and an
account waits for a manual approval. Paid is $20 a month for 50,000.

**reselling.us is already set up with Resend** (its public DNS, read 2026-12-23: a TXT at
`resend._domainkey` and `send` as a CNAME to `send.forge.rmta.net`, beside the same Namecheap
forwarding MX records webuy.ad has). Use the same Resend account: it is the right one if reselling.us
is listed under Domains. The 3,000 a month and 100 a day are shared by every domain in it.

**The one rule: never an MX record.** webuy.ad's incoming mail (support@ and hello@ to your Gmail)
is Namecheap's free Email Forwarding, which owns the domain's MX records. Namecheap keeps any
other MX only under "Custom MX", and choosing that switches the forwarding off. Postmark was
picked first because Resend used to need an MX on `send.webuy.ad`; domains added to Resend since
August 2026 may get CNAME records instead
(https://resend.com/docs/knowledge-base/what-if-my-domain-is-not-verifying), as reselling.us did. If
Resend shows a required record of type **MX** for webuy.ad, stop there and ask before touching
Namecheap. (An MX under "Receiving" is optional and not wanted.) The way round it would be to host
webuy.ad's DNS at Cloudflare, where reselling.us and iphones.la are: Cloudflare takes an MX on
`send` beside the forwarding's (reselling.us lists the same Namecheap forwarding records there; check
that mail to support@reselling.us really arrives before counting on it). That moves every record of a
live site, so it is only for that case.

## 1. Resend

1. Sign in at https://resend.com with the account reselling.us uses.
2. **Domains → Add Domain**: `webuy.ad`. Leave the region and the rest as they are. Leave **open
   tracking and click tracking off** (they are off by default): the privacy policy says there is
   none.
3. Resend shows the records to add. Keep the tab open. Expect two:
   - **DKIM**: a TXT record, host `resend._domainkey`, a long value starting `p=`. It is made for
     this domain: copy it from the page, never from reselling.us.
   - **SPF / Return-Path**: a CNAME record, host `send`, to `send.forge.rmta.net` (copy what the
     page shows).

## 2. DNS at Namecheap

Namecheap → **Domain List → webuy.ad → Manage → Advanced DNS**.

**Leave these as they are.** Under **Mail Settings**, **Email Forwarding** stays selected: it
keeps the MX records `eforward1` to `eforward5.registrar-servers.com` that bring support@ and
hello@ to your Gmail. Do not choose Custom MX. Under **Host Records**, leave the root's SPF
(`TXT @ v=spf1 include:spf.efwd.registrar-servers.com ~all`), the `google-site-verification`
TXT, `A @ 75.2.60.5` and `CNAME www`.

Under **Host Records**, press **Add New Record** three times:

| Type | Host | Value | TTL |
|---|---|---|---|
| TXT Record | `resend._domainkey` | the DKIM value from Resend, `p=…`, all of it | Automatic |
| CNAME Record | `send` | what Resend shows, `send.forge.rmta.net` | Automatic |
| TXT Record | `_dmarc` | `v=DMARC1; p=none;` | Automatic |

- If a `_dmarc` record is there already, change it instead of adding a second one.
- Namecheap adds `.webuy.ad` to each host itself: typing the full name makes
  `….webuy.ad.webuy.ad`, which never verifies.
- **The root's SPF does not change.** SPF checks the Return-Path's domain, `send.webuy.ad`, which
  the CNAME hands to Resend.
- `p=none` asks receivers only to report, never to reject: the safe first step. Once a few weeks
  of mail pass, it can become `p=quarantine`.

Press the green tick on each row to save. Namecheap says records take about 30 minutes.

To check them from anywhere, once they are saved:
`https://dns.google/resolve?name=send.webuy.ad&type=CNAME` (and `resend._domainkey.webuy.ad`,
`_dmarc.webuy.ad` with `type=TXT`). Not before: a "not found" is remembered for up to 30 minutes.

Saved, and still nothing? Ask for a name nobody has asked for, which Namecheap always answers live:
`https://dns.google/resolve?name=any-new-word.webuy.ad&type=A`. The number after
`hostmaster.registrar-servers.com.` is the domain's last save, in Unix seconds. `1795496205` is
2026-11-24, before any of these rows: if it still says that, nothing was saved on Namecheap's page.
The right page already lists `www` → `buybackad-finished-copy.netlify.app`, and a row that saved is
still there after a refresh.

## 3. Verify in Resend

Back on Resend's page for webuy.ad, press **Verify DNS Records**. The domain should turn
**Verified**, often within 15 minutes. **Wait for that before step 4:** the key is what switches
mail on, and until the domain is verified Resend refuses every email, while Forgot password? still
says "a link is on its way" (it answers the same words for everyone). Without the key, people are
told to write to support@webuy.ad, which works.

## 4. The key into Netlify

1. Resend → **API Keys → Create API Key**: name `webuy.ad site`, permission **Sending access**,
   domain **webuy.ad**. A key like that can only send, and only from webuy.ad. Copy it: Resend
   shows it once.
2. Netlify, signed in **with Google as myleskcb2@gmail.com** (team myleskcb2 holds webuy.ad;
   myleskcb@gmail.com sees only the older site) → **buybackad-finished-copy → Site
   configuration → Environment variables → Add a variable**: key `RESEND_API_KEY`, value the key.
   Tick **Contains secret values**, scope **Functions**, and give it to **Production** (as
   `STRIPE_SECRET` is; previews can have it later).
3. Redeploy so the function sees it: **Deploys → Trigger deploy → Deploy site** (or the next push
   to `main`).

Never paste the key in a chat, a note or a commit. If it leaks, delete it in Resend and make
another.

## 5. Check it

1. https://webuy.ad/api/health answers `"mail":true`.
2. On https://webuy.ad press **Log in → Forgot password?**, type an address that has an account,
   and press **Send reset link**.
3. The mail comes from **WeBuy.AD <support@webuy.ad>**, subject "Reset your WeBuy.AD password".
   In Gmail, **⋮ → Show original** should say **SPF: PASS**, **DKIM: PASS** and **DMARC: PASS**.
4. Open the link, choose a new password, and sign in with it.
5. Make a new account with an email and a password: a "Confirm your email for WeBuy.AD" mail
   arrives, and the account menu shows "Confirm your email" until the link is opened.

Nothing arrived? Resend → **Emails** lists each one and what became of it, and Netlify's function
log carries Resend's own words after `Resend:`.

## Good to know

- **Who gets what.** Forgot password? answers the same words for every address, so nobody can use
  it to learn who has an account. A reset link works once, for 60 minutes, and asking again
  retires the older one. A confirmation link works for 7 days. Google and Apple accounts are
  never asked to confirm; they can use Forgot password? to add a password.
- **Limits.** 3 reset links an hour for an address and 10 from one internet address; 3
  confirmation links an hour for an account and 10 from one internet address (sign-ups included,
  so the form cannot be used to mail strangers). The person is told to try again later.
- **When the free 100 a day or 3,000 a month runs out**, Resend refuses the rest: people still see
  "a link is on its way" but nothing arrives, and Netlify's function log says `Resend: …`. The
  day is a UTC day. reselling.us spends from the same allowance.
- **Apple's Hide My Email.** An Apple account's address can be a `…@privaterelay.appleid.com`
  relay, which only passes mail from senders registered with Apple. Those accounts sign in with
  Apple and rarely need a reset. To reach them anyway: Apple Developer → **Certificates,
  Identifiers & Profiles → Services → Sign in with Apple for Email Communication → Configure**,
  add the domain `webuy.ad` and the address `support@webuy.ad`.
- **Replies** go to support@webuy.ad, which forwards to your Gmail as before.
- **The privacy policy** names Resend and says what is kept (since 2026-12-23's text).
