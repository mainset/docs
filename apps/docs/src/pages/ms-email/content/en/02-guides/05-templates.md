---
description: Keep an email's subject and content in msEmail with {{ variables }}, escaped for you, and send it by id.
---

# Templates

A template is an email's subject and content, kept in msEmail, with `{{ variables }}` your app fills
in at send time. Your code sends an id and the values; the wording can change without a deploy.

## Create a template

In the console (Email → Templates), or with the API:

```bash
curl https://api.mainset.io/email/v1/templates \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "order-shipped",
    "subject": "Order {{ order_number }} is on its way",
    "html": "<p>Hi {{ first_name }},</p><p>Order {{ order_number }} has shipped. <a href=\"{{ tracking_url }}\">Track it</a>.</p>",
    "text": "Hi {{ first_name }},\n\nOrder {{ order_number }} has shipped. Track it: {{ tracking_url }}"
  }'
```

It answers `201 { template }`:

```json
{
  "template": {
    "id": "tpl_…",
    "name": "order-shipped",
    "subject": "Order {{ order_number }} is on its way",
    "html": "<p>Hi {{ first_name }},</p>…",
    "text": "Hi {{ first_name }},…",
    "variables": ["order_number", "first_name", "tracking_url"],
    "created_at": "2026-12-21T10:00:00.000Z",
    "updated_at": "2026-12-21T10:00:00.000Z"
  }
}
```

- `name`: 1–64 characters, unique in the workspace (`409 template_name_taken`).
- `subject`: as a send's, 1–998 characters on one line.
- `html` only, `text` only, or both; neither is a `required` issue on `html`. Together at most
  512 KiB. The email has what the template has: a template without `text` sends none.
- Up to 50 different variables, and up to 200 templates per workspace
  (`403 template_limit_reached`).

msEmail finds the variables when the template is saved, and lists them in `variables`, in the order
they're first used.

## Send it

`template` takes the place of `subject`, `html` and `text`:

```js
await fetch('https://api.mainset.io/email/v1/emails', {
  method: 'POST',
  headers: {
    authorization: `Bearer ${process.env.MS_EMAIL_API_KEY}`,
    'content-type': 'application/json',
    'idempotency-key': `order-${order.id}-shipped`,
  },
  body: JSON.stringify({
    from: 'Acme <orders@acme.com>',
    to: order.email,
    template: {
      id: 'tpl_…',
      variables: {
        first_name: order.firstName,
        order_number: order.number,
        tracking_url: order.trackingUrl,
      },
    },
  }),
});
```

- The template's subject and content are the email's. A `subject`, `html` or `text` given too is
  refused (`400 validation_failed`, a `not_allowed` issue on each): the two are never merged.
- Values are strings (up to 2,000 characters) or numbers, up to 50 of them.
- A value the template doesn't use is ignored.

| Answer                          | When                                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------ |
| `404 template_not_found`        | No such template in this workspace                                                   |
| `422 template_variable_missing` | The template uses variables the send doesn't give: `details.variables` lists them    |
| `422 template_render_failed`    | The rendered subject is empty or over 998 characters, or the content is over 512 KiB |

**The email is rendered when it's accepted.** A scheduled email keeps that content, and changing or
deleting the template later changes no email already accepted. A retry with the same
`Idempotency-Key` replays the first answer without rendering again.

## Variables

A variable is written `{{ name }}`, where a name is a letter or `_`, then up to 63 letters, digits
or `_`. Spaces, tabs and line breaks inside the braces are fine: `{{first_name}}` works too.

**Every `{{` starts a variable.** Anything else is refused when you save the template, with an
`invalid_variable` issue on the field that says at which character: `{{{ raw }}}`, `{{ 1st }}`,
`{{ a.b }}`, `{{ name | fallback }}`, or a `{{` left open. A literal `{{` can't be written; in
`html`, write `&#123;&#123;`.

Templates are **safe by default**. Each value is inserted for where it goes:

| Where     | The value is                                                                    |
| --------- | ------------------------------------------------------------------------------- |
| `html`    | HTML-escaped (`&`, `<`, `>`, `"` and `'`): `<b>Ann</b>` shows as text, not bold |
| `text`    | Inserted as is                                                                  |
| `subject` | Inserted without line breaks or other control characters (tab stays)            |

- There is no raw form that skips escaping, and no logic (conditions, loops) or partials: a value
  can't add markup to your email, whoever typed it. Keep the HTML in the template, and send only
  values.
- Rendering is one pass: a value that holds `{{ other }}` is inserted as those characters.
- Escaping makes a value safe as an element's text and inside a **quoted** attribute
  (`href="{{ tracking_url }}"`). Never put a variable in an unquoted attribute.
- Escaping doesn't check where a link goes. A variable that makes a whole link is a link your code
  chooses: put only URLs your own app built there, and check they're `https:`.

## Manage templates

| Route                   | Permission | Answers                                                                             |
| ----------------------- | ---------- | ----------------------------------------------------------------------------------- |
| `GET /templates`        | `read`     | `{ templates, next_cursor }`, without each one's `html` and `text`                  |
| `POST /templates`       | `manage`   | `{ name, subject, html?, text? }`. `201 { template }`                               |
| `GET /templates/:id`    | `read`     | `{ template }`                                                                      |
| `PATCH /templates/:id`  | `manage`   | `{ name?, subject?, html?, text? }`; `null` clears `html` or `text`. `{ template }` |
| `DELETE /templates/:id` | `manage`   | `204`. Emails sent with it keep their content                                       |
