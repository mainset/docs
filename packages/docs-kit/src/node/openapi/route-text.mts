import { STATUS_CODES } from 'node:http';

import { slugify } from '../slugger.mjs';
import type { Route } from './api-model.mjs';
import { answersOf, jsonSchemaOf, refusalsOf } from './api-model.mjs';
import { JSON__TYPE, curlExample } from './curl-example.mjs';
import {
  code,
  codeBlock,
  jsonBlock,
  oneLine,
  paragraphs,
  plain,
  sentences,
  table,
  toSentence,
} from './markdown-text.mjs';
import type { NamedSchemas } from './named-schemas.mjs';
import type {
  ApiResponse,
  JsonSchema,
  OpenApiDescription,
  Operation,
  Parameter,
  ParameterPlace,
  RequestBody,
  ResponseHeader,
} from './openapi.types.mjs';
import type { LinkTo } from './schema-text.mjs';
import {
  NOT_ALWAYS__TEXT,
  choicesOf,
  fieldText,
  typeText,
} from './schema-text.mjs';
import { listVariants, shapeOf, variantsText } from './shape-text.mjs';

// What the page of a group says of one route: its address, who may call it, what it takes, an
// example, what it answers and what it refuses.

interface RouteTextOptions {
  description: OpenApiDescription;
  namedSchemas: NamedSchemas;
  /** The environment variable of the examples' key */
  keyVariable: string;
}

const ERRORS__FILE_NAME = 'errors.md';
const COMMON_ERRORS__HEADING = 'On every route';
const ERROR__COLUMNS = ['Status', 'Code', 'What it means, and what to do'];
const ANY_OTHER__STATUS = 'default';

const PARAMETER_TITLE__BY_PLACE: Record<ParameterPlace, string> = {
  path: 'In the path',
  query: 'In the query',
  header: 'Headers',
};

const listErrorCodes = (description: OpenApiDescription) =>
  Object.entries(description['x-error-codes'] ?? {}).map(([name, error]) => ({
    name,
    ...error,
  }));

const toErrorRow = (status: string, name: string | undefined, text: string) => [
  status,
  name === undefined ? '' : code(name),
  text,
];

/** {schema} with what is said of it where it's used: what that explains isn't said twice */
const describedBy = (
  description: string | undefined,
  schema: JsonSchema = {},
): JsonSchema => ({
  ...schema,
  description: sentences([description, schema.description]),
});

// ========== what it takes ==========

function parameterTable(
  title: string,
  parameters: Parameter[],
  linkTo: LinkTo,
): string {
  const rows = parameters.map(
    ({ name, required, description, schema = {}, example }) => {
      const value = example ?? (schema.enum ? undefined : schema.examples?.[0]);

      return [
        code(name),
        `${typeText(schema, linkTo)}${required ? ', **required**' : ''}`,
        sentences([
          fieldText(describedBy(description, schema)),
          value === undefined ? '' : `Such as ${code(value)}`,
        ]),
      ];
    },
  );

  return paragraphs([
    `**${title}**`,
    table(['Name', 'Type', 'What it is'], rows),
  ]);
}

const parameterTables = (parameters: Parameter[], linkTo: LinkTo) =>
  Object.entries(PARAMETER_TITLE__BY_PLACE)
    .map(([place, title]) => ({
      title,
      found: parameters.filter((parameter) => parameter.in === place),
    }))
    .filter(({ found }) => found.length > 0)
    .map(({ title, found }) => parameterTable(title, found, linkTo));

/** The things a body can be, each with its name. Its fields are shown there, not behind a link */
const listBodyVariants = (schema: JsonSchema, { resolve }: NamedSchemas) => {
  const whole = resolve(schema);

  return choicesOf(whole.schema)?.map(resolve) ?? [whole];
};

// ========== what it answers ==========

const headerText = (
  [name, { description, schema = {} }]: [string, ResponseHeader],
  linkTo: LinkTo,
) => {
  const text = fieldText(describedBy(description, schema));

  return `${code(name)} (${typeText(schema, linkTo)})${text && `: ${text}`}`;
};

const headerTable = (
  headers: Record<string, ResponseHeader>,
  linkTo: LinkTo,
): string =>
  table(
    ['Header', 'Type', 'What it is'],
    Object.entries(headers).map(
      ([name, { description, schema = {}, required }]) => [
        code(name),
        typeText(schema, linkTo),
        sentences([
          fieldText(describedBy(description, schema)),
          required ? '' : NOT_ALWAYS__TEXT,
        ]),
      ],
    ),
  );

function answerText(
  [status, response]: [string, ApiResponse],
  linkTo: LinkTo,
): string {
  const { description = '', headers = {} } = response;
  const schema = jsonSchemaOf(response);
  const example = response.content?.[JSON__TYPE].example;
  const options = { linkTo, isRequest: false };
  const variants = schema && listVariants(schema);
  const { text, fields } =
    schema && !variants
      ? shapeOf(schema, options)
      : { text: variants ? 'one of these' : 'nothing', fields: '' };
  const title =
    status === ANY_OTHER__STATUS
      ? 'Any other answer'
      : `Answer ${code(status)}`;

  return paragraphs([
    text ? `**${title}:** ${text}` : `**${title}**`,
    // NOTE: "OK" says no more than its number
    description !== STATUS_CODES[status] && toSentence(description),
    Object.keys(headers).length > 0 && headerTable(headers, linkTo),
    variants && toSentence(schema.description ?? ''),
    variants &&
      variantsText(
        variants.map((variant) => ({ schema: variant })),
        options,
      ),
    fields,
    example !== undefined && jsonBlock(example),
  ]);
}

// ========== a route ==========

function createRouteTexts({
  description,
  namedSchemas,
  keyVariable,
}: RouteTextOptions) {
  const [server] = description.servers;
  const [scheme] = Object.values(description.components.securitySchemes ?? {});
  const errorCodes = listErrorCodes(description);
  const hasErrorCodes = errorCodes.length > 0;
  const hasCommonErrors = errorCodes.some(({ common }) => common);

  /** The permissions that open a route, one list of them is enough. None: it takes no key */
  function needsOf({ security = description.security ?? [] }: Operation) {
    const needs = security.flatMap(Object.values<string[]>);

    return needs.length === security.length ? needs : [];
  }

  const permissionText = (permission: string) =>
    scheme?.['x-permissions']?.[permission] ??
    `A key with the permission ${code(permission)}`;

  function accessText(operation: Operation): string {
    const needs = needsOf(operation);

    if (needs.length === 0) return 'Anybody, without a key';

    return needs
      .map(
        (permissions) =>
          permissions.map(permissionText).join(', ') || 'Every key',
      )
      .join(' or ');
  }

  function bodyText(
    { content, required, description: about = '' }: RequestBody,
    linkTo: LinkTo,
  ): string {
    const { schema } = content[JSON__TYPE];
    const whole = namedSchemas.resolve(schema).schema;
    const variants = listBodyVariants(schema, namedSchemas);
    const hasChoices = choicesOf(whole) !== undefined;

    return paragraphs([
      `**Body,** as JSON${hasChoices ? ': one of these' : ''}${required ? '' : '. It can be left out'}`,
      toSentence(about),
      hasChoices && toSentence(whole.description ?? ''),
      ...(hasChoices
        ? [variantsText(variants, { linkTo, isRequest: true })]
        : variants.flatMap((variant) => {
            const { text, fields } = shapeOf(variant.schema, {
              linkTo,
              isRequest: true,
            });

            return [toSentence(text), fields];
          })),
    ]);
  }

  const meaningOf = (name: string | undefined, response: ApiResponse) =>
    errorCodes.find((error) => error.name === name)?.description ??
    response.description;

  function refusalTable(operation: Operation, linkTo: LinkTo): string {
    const rows = refusalsOf(operation)
      // NOTE: "any other error" is the link to the errors of every route
      .filter(([status]) => status !== ANY_OTHER__STATUS || !hasCommonErrors)
      .flatMap(([status, response]) =>
        (response['x-error-codes'] ?? [undefined]).map((name) =>
          toErrorRow(
            status === ANY_OTHER__STATUS ? 'Any other' : status,
            name,
            sentences([
              meaningOf(name, response),
              ...Object.entries(response.headers ?? {}).map((header) =>
                headerText(header, linkTo),
              ),
            ]),
          ),
        ),
      );

    return paragraphs([
      (rows.length > 0 || hasCommonErrors) && '**Errors**',
      rows.length > 0 && table(ERROR__COLUMNS, rows),
      hasCommonErrors &&
        `${rows.length > 0 ? 'And those' : 'Those'} that [every route](./${ERRORS__FILE_NAME}#${slugify(COMMON_ERRORS__HEADING)}) may answer.`,
    ]);
  }

  // NOTE: without a list of the codes there is no page of the errors, and each route shows its own
  const refusalTexts = (operation: Operation, linkTo: LinkTo) =>
    hasErrorCodes
      ? [refusalTable(operation, linkTo)]
      : refusalsOf(operation).map((refusal) => answerText(refusal, linkTo));

  /** What a route shows: the things in it are explained on its page, or a page before */
  function schemasOf({ operation }: Route): JsonSchema[] {
    const { parameters, requestBody, responses = {} } = operation;
    const shown = hasErrorCodes
      ? answersOf(operation)
      : Object.entries(responses);

    return [
      ...parameters.map(({ schema }) => schema),
      ...(requestBody
        ? listBodyVariants(
            requestBody.content[JSON__TYPE].schema,
            namedSchemas,
          ).map(({ schema }) => schema)
        : []),
      ...shown.map(([, response]) => jsonSchemaOf(response)),
      ...Object.values(responses).flatMap(({ headers = {} }) =>
        Object.values(headers).map(({ schema }) => schema),
      ),
    ].filter((schema) => schema !== undefined);
  }

  function routeText(
    { method, path, title, operation }: Route,
    linkTo: LinkTo,
  ): string {
    const url = `${server!.url}${path}`;

    return paragraphs([
      `## ${plain(title)}`,
      codeBlock('http', `${method.toUpperCase()} ${oneLine(url)}`),
      toSentence(operation.description ?? ''),
      `**Who may call it:** ${accessText(operation)}`,
      ...parameterTables(operation.parameters, linkTo),
      operation.requestBody && bodyText(operation.requestBody, linkTo),
      codeBlock(
        'bash',
        curlExample({
          method,
          url,
          operation,
          keyVariable: needsOf(operation).length > 0 ? keyVariable : undefined,
        }),
      ),
      ...answersOf(operation).map((answer) => answerText(answer, linkTo)),
      ...refusalTexts(operation, linkTo),
    ]);
  }

  return { accessText, routeText, schemasOf };
}

export {
  COMMON_ERRORS__HEADING,
  ERRORS__FILE_NAME,
  ERROR__COLUMNS,
  createRouteTexts,
  listErrorCodes,
  toErrorRow,
};
