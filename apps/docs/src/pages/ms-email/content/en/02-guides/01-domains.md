---
description: Add a sending domain, publish its DKIM, MAIL FROM and DMARC records, and keep it verified.
---

# Domains and DNS

A workspace sends only from domains it has verified. Verifying proves the domain is yours, and sets
it up so mailbox providers trust what you send:

- **DKIM** signs every message with a key published under your domain.
- **MAIL FROM** (`send.<domain>`) is where bounces go. Being on your domain, it makes SPF align
  with your `From` address.
- **DMARC** tells mailbox providers what to do with mail that claims your domain but fails both
  checks.

Once `acme.com` is verified, mail can go from any address on it or on any subdomain of it:
`hello@acme.com`, `receipts@billing.acme.com`.

## Add a domain

In the console (Email → Domains → **Add domain**), or with the API:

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
  "name": "acme.com",
  "status": "pending",
  "mail_from_domain": "send.acme.com",
  "mail_from_status": "pending",
  "dmarc_status": "missing",
  "records": [
    {
      "type": "CNAME",
      "name": "abc123._domainkey.acme.com",
      "value": "abc123.dkim.amazonses.com",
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
  "created_at": "2026-12-21T10:00:00.000Z",
  "verified_at": null
}
```

The name is stored lowercase, without a trailing dot. An internationalized name is stored in its
punycode form (`xn--…`). It must have at least two labels and an alphabetic top-level domain, and
can't be an IP address; anything else is `400 validation_failed`, with the issue `invalid_domain`
on `name`. mainset's own domains are refused (`403 domain_not_allowed`).

A workspace can have up to 10 domains, failed and expired ones included
(`403 domain_limit_reached`): delete the ones you no longer use.

## The records

| Purpose     | Type      | Name                          | Value                                                   | Required    |
| ----------- | --------- | ----------------------------- | ------------------------------------------------------- | ----------- |
| `dkim`      | CNAME × 3 | `<token>._domainkey.acme.com` | `<token>.dkim.amazonses.com`                            | yes         |
| `mail_from` | MX        | `send.acme.com`               | `feedback-smtp.eu-central-1.amazonses.com`, priority 10 | yes         |
| `spf`       | TXT       | `send.acme.com`               | `v=spf1 include:amazonses.com ~all`                     | yes         |
| `dmarc`     | TXT       | `_dmarc.acme.com`             | `v=DMARC1; p=none;`                                     | recommended |

Copy the values from the console or from `records`: the three DKIM tokens are your domain's own.

- **Your own mail isn't touched.** The MX and SPF records go on `send.acme.com`, not on `acme.com`:
  the MX that receives your mail, and an SPF record you already have on `acme.com`, stay as they
  are.
- **Names, at some DNS providers,** are relative to your domain: there, enter `abc123._domainkey`,
  `send` and `_dmarc`, or the provider makes them `….acme.com.acme.com`.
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

msEmail checks a new domain every 5 minutes, for 72 hours. To check at once: **Verify now** on the
domain's page, or

```bash
curl -X POST https://api.mainset.io/email/v1/domains/dom_…/verify \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY"
```

It answers the domain, as it stands after the check: at most once per 10 seconds per domain
(`429 too_many_requests`).

| `status`            | Means                                                          |
| ------------------- | -------------------------------------------------------------- |
| `pending`           | Not all the records are found yet                              |
| `verified`          | Both DKIM and the MAIL FROM are verified: you can send from it |
| `failed`            | The records weren't found in time, or were removed later       |
| `temporary_failure` | The check couldn't be completed this time: it's tried again    |

`mail_from_status` has the same values for the MAIL FROM alone, and every record has a `status` of
its own: the console marks which record is missing.

**Expiry.** A domain not verified within 72 hours expires: it stays `failed`, verifying answers
`409 conflict`, and the name is free again. Delete it, add it again, and publish the records it
then lists.

**Re-checks.** A verified domain is checked again once a day, since DNS records can be removed
later. One whose records are gone becomes `failed`, and sending from it answers
`422 domain_not_verified` until it's verified again. `verified_at` keeps the time it last became
verified. [Webhooks](./06-webhooks.md) tell you as it happens: `domain.verified` and
`domain.failed`.

## Who owns a name

A domain belongs to one workspace across msEmail:

- A domain another workspace has verified, or has added in the last 72 hours, answers
  `409 domain_taken`. So does adding one your workspace has already.
- A claim never verified within 72 hours can be taken: when anyone adds the name after that, the
  old claim is removed, with API keys held to it. Verify your domain in time.

## Delete a domain

Email → Domains → the domain → Delete, or `DELETE /domains/:id` (`204`). Sending from it stops at
once: emails still waiting to go out from it fail, and **API keys held to it are deleted**.

When msEmail can't reach the relay to add, check or delete a domain, the answer is
`503 relay_unavailable`: try again shortly.
