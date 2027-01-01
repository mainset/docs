import { isDeepStrictEqual } from 'node:util';

import { keyVariableOf } from './api-keys.mjs';
import {
  answersOf,
  jsonSchemaOf,
  listRoutes,
  refusalsOf,
} from './api-model.mjs';
import type {
  ApiResponse,
  JsonSchema,
  MediaContent,
  OpenApiDescription,
  Operation,
  Parameter,
  PathItem,
  RequestBody,
  ResponseHeader,
  SecurityScheme,
  Webhook,
} from './openapi.types.mjs';
import type { JsonObject, Read } from './read-json.mjs';
import {
  createError,
  inside,
  isObject,
  listOf,
  mapOf,
  oneOf,
  partOf,
  quoted,
  readAnything,
  readArray,
  readFlag,
  readNumber,
  readText,
} from './read-json.mjs';
import { toSafeText } from './safe-markdown.mjs';

// Reads an OpenAPI file, and refuses one that says something the pages have no place for: a
// reference that leaves a rule out without a word is worse than none. To show more of OpenAPI,
// add it here, and to the page.
//
// !SECURITY: the file may be somebody else's. Each description is made safe here
// (safe-markdown.mts), and each name is looked up as the file's own.

const SCHEMA_REF__REGEX = /^#\/components\/schemas\/[\w.-]+$/;
const COMPONENT_REF__REGEX = /^#\/components\/([a-zA-Z]+)\/([\w.-]+)$/;
// !SECURITY: the request in the examples goes there, with the key: nobody's name before an `@`, and
// no sign that somebody reads otherwise. In a path: those of RFC 3986, and names to fill in
const SERVER_URL__REGEX =
  /^https?:\/\/(?:\[[\da-f:.]+\]|[\p{L}\p{M}\p{N}_.-]+)(?::\d+)?(?:\/[\w.~!$&'()*+,;=:@%-]*)*$/iu;
/** OpenAPI's own rule for what is in `components` */
const COMPONENT_NAME__REGEX = /^[\w.-]+$/;
const PATH__REGEX = /^(?:\/(?:[\w.~!$&'()*+,;=:@%-]|\{[^{}/]+\})*)+$/;
const STATUS__REGEX = /^(?:[1-5](?:\d\d|XX)|default)$/;
/** What may be said of a thing where it's named, or of one that is one of several */
const NOTES_KEYWORDS = ['description', 'default', 'examples'];
/** A parser of Markdown may need the square of a text's length: of that much, a second or two */
const DESCRIPTION__MAX_LENGTH = 10_000;

const ownOf = (value: unknown, key: string): unknown =>
  isObject(value) && Object.hasOwn(value, key) ? value[key] : undefined;

/** `#/components/responses/Error` → what is there */
function findComponent(root: JsonObject, ref: string): JsonObject | undefined {
  const [, kind = '', name = ''] = COMPONENT_REF__REGEX.exec(ref) ?? [];
  const component = ownOf(ownOf(root.components, kind), name);

  return isObject(component) ? component : undefined;
}

/** Reads a thing, or the one in `components` that it names */
function referable<Result>(read: Read<Result>): Read<Result> {
  return (value, context) => {
    if (!isObject(value) || typeof value.$ref !== 'string') {
      return read(value, context);
    }

    const { $ref: ref, ...notes } = value;
    const component = findComponent(context.root, ref);

    if (!component) throw createError(context, `there is no ${quoted(ref)}`);

    if (context.refs.includes(ref)) {
      throw createError(context, `${quoted(ref)} leads to itself`);
    }

    return referable(read)(
      { ...component, ...notes },
      { ...context, refs: [...context.refs, ref] },
    );
  };
}

// ========== texts ==========

const readDescription: Read<string> = (value, context) => {
  const text = readText(value, context);
  const known = context.readTexts.get(text);

  if (known !== undefined) return known;

  if (text.length > DESCRIPTION__MAX_LENGTH) {
    throw createError(
      context,
      `it has more than ${DESCRIPTION__MAX_LENGTH} characters`,
    );
  }

  try {
    const safeText = toSafeText(text);

    context.readTexts.set(text, safeText);

    return safeText;
  } catch (error) {
    throw createError(context, (error as Error).message);
  }
};

const readServerUrl: Read<string> = (value, context) => {
  const url = readText(value, context);

  if (!SERVER_URL__REGEX.test(url)) {
    throw createError(
      context,
      `${quoted(url)} has to begin with https:// or http:// and a host, and have nothing to fill in`,
    );
  }

  return url.replace(/\/$/, '');
};

/** The code of an error, which the file explains once for all routes */
const readErrorCode: Read<string> = (value, context) => {
  const code = readText(value, context);

  if (ownOf(context.root['x-error-codes'], code) === undefined) {
    throw createError(context, `nobody says what ${quoted(code)} means`);
  }

  return code;
};

// ========== schemas ==========

const readType = oneOf([
  'string',
  'number',
  'integer',
  'boolean',
  'object',
  'array',
  'null',
]);

const readTypes: Read<string | string[]> = (value, context) =>
  Array.isArray(value)
    ? listOf(readType)(value, context)
    : readType(value, context);

const readSchema: Read<JsonSchema> = (value, context) => {
  const schema = readKeywords(value, context);
  const whole = (['$ref', 'anyOf', 'oneOf'] as const).find(
    (keyword) => keyword in schema,
  );
  const beside = Object.keys(schema).find(
    (keyword) => keyword !== whole && !NOTES_KEYWORDS.includes(keyword),
  );

  // NOTE: it would say more of the thing than there is at its link, or in its choices
  if (whole && beside) {
    throw createError(
      context,
      `${quoted(beside)} beside ${quoted(whole)} can’t be shown`,
    );
  }

  const { required = [], properties = {} } = schema;
  const unknown = required.find((name) => !Object.hasOwn(properties, name));

  if (unknown !== undefined) {
    throw createError(
      context,
      `${quoted(unknown)} is required, and isn’t one of its “properties”`,
    );
  }

  return schema;
};

const readSchemaRef: Read<string> = (value, context) => {
  const ref = readText(value, context);

  if (!SCHEMA_REF__REGEX.test(ref) || !findComponent(context.root, ref)) {
    throw createError(
      context,
      `there is no ${quoted(ref)}: it has to be #/components/schemas/ and a name that is there`,
    );
  }

  return ref;
};

const readKeywords: Read<JsonSchema> = partOf({
  optional: {
    $ref: readSchemaRef,
    type: readTypes,
    description: readDescription,
    format: readText,
    pattern: readText,
    const: readAnything,
    enum: readArray,
    default: readAnything,
    examples: readArray,
    minimum: readNumber,
    maximum: readNumber,
    minLength: readNumber,
    maxLength: readNumber,
    minItems: readNumber,
    maxItems: readNumber,
    uniqueItems: readFlag,
    items: readSchema,
    properties: mapOf(readSchema),
    required: listOf(readText),
    additionalProperties: (value, context) =>
      typeof value === 'boolean' ? value : readSchema(value, context),
    propertyNames: readSchema,
    maxProperties: readNumber,
    anyOf: listOf(readSchema),
    oneOf: listOf(readSchema),
  },
  leftOut: ['title', '$comment'],
});

// ========== routes ==========

const readMedia: Read<MediaContent> = partOf({
  needed: { schema: readSchema },
  optional: { example: readAnything },
});

// NOTE: the request on the page is made with it
const readMediaWithExample: Read<MediaContent> = partOf({
  needed: { schema: readSchema, example: readAnything },
});

const bodyOf = (readContent: Read<MediaContent>): Read<RequestBody> =>
  referable(
    partOf({
      needed: {
        content: partOf({ needed: { 'application/json': readContent } }),
      },
      optional: { required: readFlag, description: readDescription },
    }),
  );

const readPlace = oneOf(['path', 'query', 'header']);

const readParameter: Read<Parameter> = referable(
  partOf({
    needed: { name: readText, in: readPlace },
    optional: {
      required: readFlag,
      description: readDescription,
      schema: readSchema,
      example: readAnything,
    },
  }),
);

const readHeader: Read<ResponseHeader> = referable(
  partOf({
    optional: {
      description: readDescription,
      required: readFlag,
      schema: readSchema,
    },
  }),
);

const readResponse: Read<ApiResponse> = referable(
  partOf({
    optional: {
      description: readDescription,
      headers: mapOf(readHeader),
      content: partOf({ needed: { 'application/json': readMedia } }),
      'x-error-codes': listOf(readErrorCode),
    },
  }),
);

/** The answers of a route, by their status */
const readResponses: Read<Record<string, ApiResponse>> = (value, context) => {
  const responses = mapOf(readResponse, checkStatus)(value, context);
  const answer = answersOf({ responses }).find(
    ([, { 'x-error-codes': codes }]) => codes,
  );

  // NOTE: the page has them beside what a route refuses
  if (answer) {
    throw createError(
      inside(context, answer[0]),
      '“x-error-codes” can’t be shown for what isn’t an error',
    );
  }

  return responses;
};

const checkStatus = (status: string) =>
  STATUS__REGEX.test(status) ? undefined : `${quoted(status)} isn’t a status`;

const readKeyNeeds = mapOf(listOf(readText), (name, { root }) =>
  ownOf(ownOf(root.components, 'securitySchemes'), name)
    ? undefined
    : `there is no key ${quoted(name)}`,
);

const readSecurity = listOf((value, context) => {
  const needs = readKeyNeeds(value, context);

  // NOTE: a request has one header for a key
  if (Object.keys(needs).length > 1) {
    throw createError(context, 'two keys at once can’t be shown');
  }

  return needs;
});

const readOperation: Read<Operation> = partOf({
  optional: {
    summary: readText,
    description: readDescription,
    tags: listOf(readText),
    security: readSecurity,
    parameters: listOf(readParameter),
    requestBody: bodyOf(readMediaWithExample),
    responses: readResponses,
  },
  leftOut: ['operationId'],
});

const readPathItem: Read<PathItem> = partOf({
  optional: {
    parameters: listOf(readParameter),
    get: readOperation,
    post: readOperation,
    put: readOperation,
    patch: readOperation,
    delete: readOperation,
  },
});

const checkPath = (path: string) =>
  PATH__REGEX.test(path)
    ? undefined
    : `${quoted(path)} isn’t the path of an address: it begins with /, and other signs than those of a path are percent-encoded`;

const readPaths: Read<Record<string, PathItem>> = (value, context) => {
  const paths = mapOf(readPathItem, checkPath)(value, context);

  if (Object.keys(paths).length === 0) {
    throw createError(context, 'it has no routes');
  }

  return paths;
};

const readWebhookParts: Read<Webhook> = partOf({
  needed: {
    post: partOf({
      needed: { requestBody: bodyOf(readMedia) },
      optional: {
        // NOTE: shown as a sentence, where a route's is a heading
        summary: readDescription,
        description: readDescription,
        responses: mapOf(
          partOf({ optional: { description: readDescription } }),
          checkStatus,
        ),
      },
      leftOut: ['operationId'],
    }),
  },
});

const readWebhook: Read<Webhook> = (value, context) => {
  const webhook = readWebhookParts(value, context);

  // NOTE: what all events have is shown once, and of each only what is its own
  if (!jsonSchemaOf(webhook.post.requestBody)?.properties) {
    throw createError(context, 'its message needs fields of its own');
  }

  return webhook;
};

// ========== the whole ==========

const readKeyType = oneOf(['http']);
const readKeyScheme = oneOf(['bearer', 'Bearer']);

const readSecurityScheme: Read<SecurityScheme> = partOf({
  needed: { type: readKeyType, scheme: readKeyScheme },
  optional: {
    description: readDescription,
    'x-permissions': mapOf(readDescription),
  },
  leftOut: ['bearerFormat'],
});

const readSecuritySchemes: Read<Record<string, SecurityScheme>> = (
  value,
  context,
) => {
  const schemes = mapOf(readSecurityScheme, (name) =>
    COMPONENT_NAME__REGEX.test(name)
      ? undefined
      : `${quoted(name)} isn’t a name`,
  )(value, context);
  const alike = Array.from(
    Map.groupBy(Object.keys(schemes), keyVariableOf).values(),
  ).find((names) => names.length > 1);

  // NOTE: an example that has the one key would be read as one with the other
  if (alike) {
    throw createError(
      context,
      `${alike.toSorted().map(quoted).join(' and ')} need names that differ more`,
    );
  }

  return schemes;
};

const readServers: Read<OpenApiDescription['servers']> = (value, context) => {
  const servers = listOf(
    partOf({ needed: { url: readServerUrl }, leftOut: ['description'] }),
  )(value, context);

  if (servers.length !== 1) {
    throw createError(
      context,
      'one address is needed, which the examples begin with',
    );
  }

  return servers;
};

const readDescriptionParts = partOf({
  needed: {
    openapi: readText,
    info: partOf({
      needed: { title: readText },
      optional: { description: readDescription },
      leftOut: ['summary', 'version', 'contact', 'license', 'termsOfService'],
    }),
    servers: readServers,
    paths: readPaths,
  },
  optional: {
    tags: listOf(
      partOf({
        needed: { name: readText },
        optional: { description: readDescription },
      }),
    ),
    security: readSecurity,
    webhooks: mapOf(readWebhook),
    components: partOf({
      optional: {
        schemas: mapOf(readSchema),
        securitySchemes: readSecuritySchemes,
      },
      // NOTE: read where a route names one of them. What none names isn't of the API
      leftOut: [
        'responses',
        'parameters',
        'requestBodies',
        'headers',
        'examples',
      ],
    }),
    'x-error-codes': mapOf(
      partOf({
        needed: {
          statuses: listOf(readNumber),
          description: readDescription,
        },
        optional: { common: readFlag },
      }),
    ),
  },
});

/** An API with a page for its errors says there once what each of them looks like */
function checkErrorShape(description: OpenApiDescription) {
  if (!description['x-error-codes']) return;

  const [first, ...others] = listRoutes(description).flatMap(
    ({ path, method, operation }) =>
      refusalsOf(operation).flatMap(([status, response]) => {
        const schema = jsonSchemaOf(response);

        return schema
          ? { place: ['paths', path, method, 'responses', status], schema }
          : [];
      }),
  );
  const different = others.find(
    ({ schema }) => !isDeepStrictEqual(schema, first?.schema),
  );

  if (different) {
    throw createError(different, 'it looks different from the other errors');
  }
}

function parseJson(source: string): unknown {
  try {
    // NOTE: half of a sign (`\ud83d`) can't be written to a file, nor be in an address
    return JSON.parse(source, (_key, value) =>
      typeof value === 'string' ? value.toWellFormed() : value,
    );
  } catch (error) {
    throw new Error(`it isn’t JSON: ${(error as Error).message}`, {
      cause: error,
    });
  }
}

/** The description in {source}. Throws an error that says what is wrong with it, and where */
function readOpenApi(source: string): OpenApiDescription {
  const root = parseJson(source);
  const version = isObject(root) ? (root.openapi ?? root.swagger) : undefined;

  if (!isObject(root) || typeof version !== 'string') {
    throw new Error(
      'it isn’t OpenAPI 3.1: that begins with { "openapi": "3.1.0"',
    );
  }

  if (!version.startsWith('3.1.')) {
    throw new Error(
      `it’s version ${version}, and only OpenAPI 3.1 can be read`,
    );
  }

  const description: OpenApiDescription = {
    components: {},
    ...readDescriptionParts(root, {
      root,
      place: [],
      refs: [],
      readTexts: new Map(),
    }),
  };

  checkErrorShape(description);

  return description;
}

export { readOpenApi };
