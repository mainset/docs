import { code, oneLine } from './markdown-text.mjs';
import { objectTitle } from './named-schemas.mjs';
import type { OpenApiDescription, Operation } from './openapi.types.mjs';

// The keys an API takes: one kind, which is then just "the key", or "the access token" where the
// file calls it a token, or several, each with the name that the file gives it. A route says which
// of them open it, and with what permission.

/** A kind of key, as the pages speak of it */
interface ApiKey {
  /** `The key`, `The access token`, or `Secret key` among others */
  heading: string;
  /** In the middle of a sentence: `key`, `secret key` */
  name: string;
  description: string;
  /** The environment variable of the examples: `MS_NOTES_API_KEY` */
  variable: string;
}

/** What opens a route: a key of this kind, with all of these permissions */
interface KeyNeed {
  key: ApiKey;
  permissions: string[];
}

interface ApiKeysOptions {
  description: OpenApiDescription;
  /** The section of the pages: the variables of the examples are named after it */
  sectionId: string;
}

// !SECURITY: a shell reads it, in an example that somebody pastes there: nothing else may be left
const NOT_IN_VARIABLE__REGEX = /[^A-Z\d]+/g;

const toVariable = (...words: string[]) =>
  words
    .map((word) => word.toUpperCase().replace(NOT_IN_VARIABLE__REGEX, '_'))
    .join('_');

// NOTE: of the only key, no other name says more than "key": many files have `bearerAuth` there
const TOKEN__REGEX = /token$/i;

/** `secretKey` → `SECRET_KEY` */
const keyVariableOf = (schemeName: string) =>
  toVariable(objectTitle(schemeName));

function createApiKeys({ description, sectionId }: ApiKeysOptions) {
  const schemes = Object.entries(description.components.securitySchemes ?? {});
  const isOnlyOne = schemes.length === 1;
  const isJustKey = isOnlyOne && !TOKEN__REGEX.test(schemes[0]![0]);
  // NOTE: maps, as a key and a permission may have any name: `constructor` too
  const keys = new Map(
    schemes.map(([schemeName, scheme]): [string, ApiKey] => {
      const title = objectTitle(schemeName);
      const name = isJustKey ? 'key' : title.toLowerCase();

      return [
        schemeName,
        {
          heading: isOnlyOne ? `The ${name}` : title,
          name,
          description: scheme.description ?? '',
          variable: toVariable(
            sectionId,
            isJustKey ? 'API_KEY' : keyVariableOf(schemeName),
          ),
        },
      ];
    }),
  );
  const permissionTexts = new Map(
    schemes.map(([schemeName, scheme]) => [
      keys.get(schemeName),
      new Map(Object.entries(scheme['x-permissions'] ?? {})),
    ]),
  );

  /** The keys that open a route, one of them is enough. None: it takes no key */
  function needsOf({
    security = description.security ?? [],
  }: Operation): KeyNeed[] {
    const needs = security.flatMap((need) =>
      // NOTE: read-openapi.mts checks that there is a key with this name
      Object.entries(need).map(([schemeName, permissions]) => ({
        key: keys.get(schemeName)!,
        permissions,
      })),
    );

    return needs.length === security.length ? needs : [];
  }

  const permissionText = (key: ApiKey, permission: string) =>
    oneLine(
      permissionTexts.get(key)?.get(permission) ??
        `${isJustKey ? 'A' : 'Every'} ${key.name} with the permission ${code(permission)}`,
    );

  function accessText(operation: Operation): string {
    const needs = needsOf(operation);

    if (needs.length === 0) return 'Anybody, without a key';

    return needs
      .map(
        ({ key, permissions }) =>
          permissions
            .map((permission) => permissionText(key, permission))
            .join(', ') || `Every ${key.name}`,
      )
      .join(' or ');
  }

  return { all: Array.from(keys.values()), accessText, needsOf };
}

type ApiKeys = ReturnType<typeof createApiKeys>;

export { createApiKeys, keyVariableOf };
export type { ApiKey, ApiKeys };
