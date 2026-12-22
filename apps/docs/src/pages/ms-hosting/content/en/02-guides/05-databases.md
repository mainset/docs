---
description: Managed Postgres for a web service: create, attach, connect, rotate, and how it's backed up.
---

# Databases

A managed database is a Postgres 18 database with its own role, on the server your app runs on.

## Create and attach

1. Hosting → Databases → new database. Name: lowercase letters, digits and inner hyphens.
2. Attach it to one environment of a web service. That environment gets `DATABASE_URL` on its
   next deploy: deploy it.

An environment has at most one database, and a database is attached to one environment at a
time. Give `prod` and `pre-prod` a database each. Attaching, detaching and deleting a database ask
you to [confirm it's you](../03-reference/01-errors.md#confirming-its-you) with your passkey.

```js
import pg from 'pg';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
});
```

## What a database's role can do

- Everything in its own database: it owns it.
- Nothing else: no other database on the server, the cluster's own included, and nobody else can
  connect to it.
- At most 20 connections at once, and a query is stopped after 30 seconds
  (`statement_timeout`).
- The server's Postgres is reachable only from environments with a database attached, and their
  roles can't open each other's databases.

## Password

The password is made by mainset and never shown: your app gets it inside `DATABASE_URL`, and the
database accepts connections only from the environment it's attached to, so nobody needs to see
it — and nobody can leak it.

- **Rotate password**: sets a new one, then redeploys what uses the database.

## Detach and delete

Detach it first: an attached database can't be deleted. Deleting drops the database and its role,
and **can't be undone**.

## Backups

Every managed database is backed up, encrypted, to object storage in another location: WAL
continuously, a full backup weekly and a differential one nightly, so any moment of the last 14
days can be restored. A restore is tested automatically every week. Restores are done by
mainset's operators: ask them, with the database and the moment to go back to.
