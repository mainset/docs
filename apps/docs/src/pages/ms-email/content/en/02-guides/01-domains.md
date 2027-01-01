---
description: Add a sending domain, publish its DKIM, MAIL FROM and DMARC records, keep it verified, and give your links a domain of their own.
---

# Domains and DNS

A workspace sends only from domains it has verified. Verifying proves the domain is yours, and sets
it up so mailbox providers trust what you send:

- **The proof** says whose the domain is. You give it once, for all of
  [your workspace's products](../../../../workspace/content/en/01-domains.md).
- **DKIM** signs every message with a key published under your domain.
- **MAIL FROM** (`send.<domain>`) is where bounces go. Being on your domain, it makes SPF align
  with your `From` address.
- **DMARC** tells mailbox providers what to do with mail that claims your domain but fails both
  checks.

Once `acme.com` is verified, mail can go from any address on it or on any subdomain of it:
`hello@acme.com`, `receipts@billing.acme.com`.

## Add a domain

In the console: Email → Sending domains → **Set up a domain**. Choose one of your
[workspace's domains](../../../../workspace/content/en/01-domains.md), or "Another domain…" to type a
new one, which is then added to the workspace too. To send from `hello@mail.acme.com` only, type
`mail` in front of it.

With the API:

```bash
curl https://api.mainset.io/email/v1/domains \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{ "name": "acme.com" }'
```

It answers `201` with the domain and the records to publish:

```json
{
  "id": "dom_…",
  "object": "domain",
  "name": "acme.com",
  "status": "pending",
  "mail_from_domain": "send.acme.com",
  "mail_from_status": "pending",
  "dmarc_status": "missing",
  "records": [
    {
      "type": "TXT",
      "name": "_mainset-challenge.acme.com",
      "value": "9sKq…",
      "priority": null,
      "purpose": "ownership",
      "required": true,
      "status": "pending"
    },
    {
      "type": "CNAME",
      "name": "abc123._domainkey.acme.com",
      "value": "abc123.dkim.amazonses.com",
      "priority": null,
      "purpose": "dkim",
      "required": true,
      "status": "pending"
    },
    {
      "type": "MX",
      "name": "send.acme.com",
      "value": "feedback-smtp.eu-central-1.amazonses.com",
      "priority": 10,
      "purpose": "mail_from",
      "required": true,
      "status": "pending"
    }
  ],
  "link_domain": null,
  "created_at": "2026-12-21T10:00:00.000Z",
  "verified_at": null,
  "managed": false
}
```

The name is stored lowercase, without a trailing dot. An internationalized name is stored in its
punycode form (`xn--…`). It must have at least two labels and an alphabetic top-level domain, and
can't be an IP address; anything else is `400 validation_failed`, with the issue `invalid_domain`
on `name`. mainset's own domains are refused (`403 domain_not_allowed`), and so are endings that many
share, such as `co.uk` (`400 public_suffix`).

A workspace can have up to 10 domains, failed and expired ones included
(`403 domain_limit_reached`): delete the ones you no longer use.

**The domain is added to your workspace too,** if it isn't there yet: your apps can use it as well. That takes an
owner with a confirmed email address (`403 owner_email_not_verified`), because we write there when
something is wrong with it. In the console, whoever adds it needs a confirmed one too
(`403 email_not_verified`).

## The records

| Purpose     | Type      | Name                          | Value                                                   | Required    |
| ----------- | --------- | ----------------------------- | ------------------------------------------------------- | ----------- |
| `ownership` | TXT       | `_mainset-challenge.acme.com` | Your workspace's own                                    | yes         |
| `dkim`      | CNAME × 3 | `<token>._domainkey.acme.com` | `<token>.dkim.amazonses.com`                            | yes         |
| `mail_from` | MX        | `send.acme.com`               | `feedback-smtp.eu-central-1.amazonses.com`, priority 10 | yes         |
| `spf`       | TXT       | `send.acme.com`               | `v=spf1 include:amazonses.com ~all`                     | yes         |
| `dmarc`     | TXT       | `_dmarc.acme.com`             | `v=DMARC1; p=none;`                                     | recommended |

Copy the values from the console or from `records`: the three DKIM tokens are your domain's own.

- **The first one proves that the domain is yours.** If your workspace has proven it already, or the domain above it, there's nothing
  to add: its `status` is `verified`. Keep the record: we look for it every day.
- **Only the first one is there?** Another workspace asked for this domain too. The others follow once
  yours is found.
- **Your own mail isn't touched.** The MX and SPF records go on `send.acme.com`, not on `acme.com`:
  the MX that receives your mail, and an SPF record you already have on `acme.com`, stay as they
  are.
- **Names, at some DNS providers,** are relative to your domain: there, enter `abc123._domainkey`,
  `send`, `_dmarc` and `_mainset-challenge`, or the provider makes them `….acme.com.acme.com`.
- **A domain you already send from** with another service keeps working: DKIM keys are per
  service, and each sends with its own MAIL FROM.

### On Cloudflare

Set the three DKIM CNAMEs to **DNS only** (the grey cloud). A proxied CNAME answers with
Cloudflare's addresses instead of the record, and DKIM never verifies. MX and TXT records can't be
proxied.

## DMARC

DMARC is how a mailbox provider checks that mail claiming to be from `acme.com` really is: it
passes when DKIM or SPF passes for a domain aligned with the `From` address. msEmail's mail passes
on both. The record also says what to do with mail that fails: deliver it anyway (`p=none`), treat
it as spam (`p=quarantine`), or refuse it (`p=reject`).

1. **Start with `p=none`**, the recommended record: nothing changes for any mail, yours or other
   services', while you check that everything sending as `acme.com` passes. To get the reports
   that show it, add an address: `v=DMARC1; p=none; rua=mailto:dmarc@acme.com`.
2. **Move to `p=quarantine`** once every service that sends as your domain passes: mail forged
   in your name then lands in spam. `p=reject` goes further, once you're sure.

A domain has one DMARC record. If `_dmarc.acme.com` exists already, keep it: msEmail looks only
for a TXT record there starting `v=DMARC1`.

DMARC is optional to send, and required to leave the sandbox. The domain's `dmarc_status` is
`present`, `missing`, or `unknown` when DNS didn't answer.

## Verification

msEmail looks for the records by itself for 7 days: often at first, then every hour. To check at once:
**Verify now** on the domain's page, or

```bash
curl -X POST https://api.mainset.io/email/v1/domains/dom_…/verify \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY"
```

It answers the domain, as it stands after the check: at most once per 10 seconds per domain
(`429 too_many_requests`).

| `status`            | Means                                                             |
| ------------------- | ----------------------------------------------------------------- |
| `pending`           | Not all the records are found yet                                 |
| `verified`          | The proof, DKIM and the MAIL FROM are there: you can send from it |
| `failed`            | The records weren't found in time, or were removed later          |
| `temporary_failure` | The check couldn't be completed this time: it's tried again       |

`mail_from_status` has the same values for the MAIL FROM alone, and every record has a `status` of
its own: the console marks which record is missing.

**Nothing found for 7 days.** The domain becomes `failed`. It stays in your list, with its API keys.
Set the records, then press **Verify now**: it starts over.

**Re-checks.** A verified domain is checked again once a day, since DNS records can be removed
later. One whose records are gone becomes `failed`, and sending from it answers
`422 domain_not_verified` until it's verified again. `verified_at` is when it last became
verified. [Webhooks](./06-webhooks.md) tell you as it happens: `domain.verified` and
`domain.failed`.

**The proof is different:** without it, email still goes for 3 days, and the record's `status` is `temporary_failure`.
The workspace's owners get an email at once. After 3 days the domain is `failed`, and emails that are
still queued fail. Put the record back, and it's verified again by itself.

## Who owns a name

A domain belongs to whoever proves it, across all of mainset. How that works, and what happens when a
domain is sold: [Domains](../../../../workspace/content/en/01-domains.md#when-a-domain-changes-hands). In
msEmail:

- **Adding one your workspace has already** answers `409 domain_exists`.
- **Another workspace has it:** you can add it, and it stays `pending`. It's yours once their record is gone
  for 3 days and yours is there.
- **Somebody else proved it, or an owner removed it from the workspace:** it becomes `failed`, and nothing
  is sent from it. Its API keys, emails and logs stay with you.
- **An app of yours is on `send.acme.com`:** `409 host_in_use`. Bounces come back there, so move the app first.

## Link domains

Some emails carry links msEmail answers: the unsubscribe and preferences pages, double opt-in
confirmations, and tracked clicks. They live on a subdomain of yours, such as `links.acme.com`.
Nobody else's links are there, so nobody else can get it blocklisted.

**You need one for** broadcasts, their tests and double opt-in: without it, they answer
`409 link_domain_required`. Every other email goes without.

A workspace [out of the sandbox](./03-sending-levels.md#leaving-the-sandbox) can add one to a
verified domain. In the console: Email → Sending domains → the domain → **Add link domain**. With the API:

```bash
curl -X PUT https://api.mainset.io/email/v1/domains/dom_…/link-domain \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{ "subdomain": "links" }'
```

It answers the domain, with its `link_domain` and one more record to publish. Here are only these two:

```json
{
  "link_domain": {
    "host": "links.acme.com",
    "status": "pending",
    "failure": null
  },
  "records": [
    {
      "type": "CNAME",
      "name": "links.acme.com",
      "value": "customers.mainset.net",
      "priority": null,
      "purpose": "links",
      "required": false,
      "status": "pending"
    }
  ]
}
```

- **Point the CNAME straight at the value.** On Cloudflare, set it to **DNS only**. A record that
  goes through another name, or is flattened to addresses, isn't found.
- **msEmail gets the certificate.** If your domain has CAA records, they may have to allow it.
- **The subdomain** is one word (`a-z`, `0-9`, `-`), used for nothing else. Not `send`, and not a
  domain you send from (`subdomain_in_use`).

| `status`  | Means                                                                                                         |
| --------- | ------------------------------------------------------------------------------------------------------------- |
| `pending` | Waiting for the record and the certificate. Looked for every minute at first, then less often, for 7 days     |
| `active`  | New links are on it. Checked once a day: keep the record                                                      |
| `failed`  | Not there after 7 days, or gone for 3. `failure` says why. Fix it, then send the same `PUT`, or **Check now** |

| `failure`              | Means                                                           |
| ---------------------- | --------------------------------------------------------------- |
| `cname_missing`        | The record wasn't found, or doesn't point straight at the value |
| `not_validated`        | It couldn't get a certificate: a CAA record may not allow it    |
| `host_refused`         | This name can't be used: choose another subdomain               |
| `provider_unavailable` | Something on our side didn't answer: try again                  |

**Which one an email uses:** the link domain of its `from` domain, or of the closest domain above
it that has one. With one on `acme.com`, mail from `news.acme.com` uses it too.

> [!WARNING]
> Links in email you've already sent live there too, unsubscribe links included. Changing the
> subdomain, removing it (`DELETE /domains/dom_…/link-domain`) or deleting the DNS record breaks
> them.

When a link domain stops working, a broadcast that needs it [waits](./08-broadcasts.md#when-it-waits)
rather than go out with dead links.

## Stop sending from a domain

Email → Sending domains → the domain → **Stop sending**, or `DELETE /domains/dom_…` (`204`). It stops at
once: emails still waiting to go out from it fail, its link domain stops answering, and **API keys
held to it are deleted**. If an msAuth app [sends from it](/en/docs/ms-auth/guides/emails#send-from-your-own-address),
choose another address there first: its emails wait, and are dropped once their links expire.

The domain stays in your workspace, and the apps you host on it go on. To give it up everywhere,
[remove it there](../../../../workspace/content/en/01-domains.md#remove-a-domain).

When msEmail can't reach the relay to add, check or delete a domain, the answer is
`503 relay_unavailable`: try again shortly.

Every route, field and error: [Domains](../reference/domains.md).
