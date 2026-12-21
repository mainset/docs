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

- `name` is unique in the workspace.
- `html` and `text` together are at most 512 KiB.
- A workspace can have up to 200 templates.

msEmail finds the variables when the template is saved, and lists them in its `variables`:
`["first_name", "order_number", "tracking_url"]`.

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

- Values are strings or numbers: up to 50 of them, each up to 2,000 characters.
- A variable the template uses but the send doesn't give answers
  `422 template_variable_missing`, and `details.variables` lists them.
- A value the template doesn't use is ignored.

## Variables

A variable is written `{{ name }}`, where a name is a letter or `_`, then up to 63 letters,
digits or `_`.

Templates are **safe by default**. Each value is inserted for where it goes:

| Where     | The value is                                       |
| --------- | -------------------------------------------------- |
| `html`    | HTML-escaped: `<b>Ann</b>` shows as text, not bold |
| `text`    | Inserted as is                                     |
| `subject` | Inserted with its line breaks (CR, LF) removed     |

There is no raw form that skips escaping, and no logic (conditions, loops) or partials: a value
can't add markup to your email, whoever typed it. Keep the HTML in the template, and send only
values.

Escaping keeps a value from adding markup; it doesn't check where a link goes. Put only URLs your
own app built into an `href`, such as `tracking_url` above, never one a user typed, and write
attributes in double quotes (`href="{{ tracking_url }}"`).

## Manage templates

| Route                   | Permission |
| ----------------------- | ---------- |
| `GET /templates`        | `read`     |
| `POST /templates`       | `manage`   |
| `GET /templates/:id`    | `read`     |
| `PATCH /templates/:id`  | `manage`   |
| `DELETE /templates/:id` | `manage`   |
