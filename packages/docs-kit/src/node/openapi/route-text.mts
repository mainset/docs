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
import type { NamedSchemas, SchemaVariant } from './named-schemas.mjs';
import { objectTitle } from './named-schemas.mjs';
import type {
  ApiResponse,
  JsonSchema,
  OpenApiDescription,
  Operation,
  Parameter,
} from './openapi.types.mjs';
import type { LinkTo } from './schema-text.mjs';
import {
  NOT_ALWAYS__TEXT,
  fieldTable,
  fieldText,
  typeText,
} from './schema-text.mjs';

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

const PARAMETER_TITLE__BY_PLACE = {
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

/** One of the things a body can be, or the only one: what it is, and its fields */
function variantText(
  { name, schema }: SchemaVariant,
  options: { linkTo: LinkTo; isRequest: boolean; isNamed: boolean },
): string {
  const hasFields = schema.properties !== undefined;
  const title = options.isNamed && name && `**${plain(objectTitle(name))}.**`;
  const text = hasFields
    ? (schema.description ?? '')
    : sentences([typeText(schema, options.linkTo), fieldText(schema)]);

  return paragraphs([
    [title, toSentence(text)].filter(Boolean).join(' '),
    hasFields && fieldTable(schema, options),
  ]);
}

function parameterTable(
  title: string,
  parameters: Parameter[],
  linkTo: LinkTo,
): string {
  const rows = parameters.map(
    ({ name, required, description = '', schema = {} }) => [
      code(name),
      `${typeText(schema, linkTo)}${required ? ', **required**' : ''}`,
      sentences([
        description,
        fieldText(schema),
        schema.examples && !schema.enum
          ? `Such as ${code(schema.examples[0])}`
          : '',
      ]),
    ],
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

function answerText(
  [status, { description = '', headers = {}, content }]: [string, ApiResponse],
  linkTo: LinkTo,
): string {
  const schema = jsonSchemaOf(content);
  const example = content?.[JSON__TYPE]?.example;
  const title = `**Answer ${code(status)}`;
  const headerRows = Object.entries(headers).map(([name, header]) => [
    code(name),
    typeText(header.schema ?? {}, linkTo),
    sentences([
      header.description ?? '',
      header.required ? '' : NOT_ALWAYS__TEXT,
    ]),
  ]);

  return paragraphs([
    schema?.properties
      ? `${title}**`
      : `${title}:** ${schema ? typeText(schema, linkTo) : 'nothing'}`,
    // NOTE: "OK" says no more than its number
    description !== STATUS_CODES[status] && toSentence(description),
    headerRows.length > 0 &&
      table(['Header', 'Type', 'What it is'], headerRows),
    schema?.properties && fieldTable(schema, { linkTo, isRequest: false }),
    example !== undefined && jsonBlock(example),
  ]);
}

function createRouteTexts({
  description,
  namedSchemas,
  keyVariable,
}: RouteTextOptions) {
  const server = description.servers?.[0]?.url ?? '';
  const securitySchemes = description.components?.securitySchemes ?? {};
  const errorCodes = listErrorCodes(description);

  /** What opens a route: each scheme with the permissions it needs, none for a route without a key */
  const needsOf = ({ security = description.security ?? [] }: Operation) =>
    security.some((needs) => Object.keys(needs).length === 0)
      ? []
      : security.flatMap((needs) => Object.entries(needs));

  const permissionText = (scheme: string, permission: string) =>
    securitySchemes[scheme]?.['x-permissions']?.[permission] ??
    `A key with the permission ${code(permission)}`;

  function accessText(operation: Operation): string {
    const needs = needsOf(operation);

    if (needs.length === 0) return 'Anybody, without a key';

    return needs
      .map(
        ([scheme, permissions]) =>
          permissions
            .map((permission) => permissionText(scheme, permission))
            .join(', ') || 'Every key',
      )
      .join(' or ');
  }

  function bodyText(schema: JsonSchema, linkTo: LinkTo): string {
    const variants = namedSchemas.variantsOf(schema);
    const isNamed = variants.length > 1;

    return paragraphs([
      `**Body,** as JSON${isNamed ? ': one of these' : ''}`,
      ...variants.map((variant) =>
        variantText(variant, { linkTo, isRequest: true, isNamed }),
      ),
    ]);
  }

  const meaningOf = (name: string | undefined, response: ApiResponse) =>
    errorCodes.find((error) => error.name === name)?.description ??
    response.description ??
    '';

  function refusalsText(operation: Operation): string {
    const hasCommonErrors = errorCodes.some(({ common }) => common);
    const rows = refusalsOf(operation)
      // NOTE: "any other error" is the link to the errors of every route
      .filter(([status]) => status !== 'default' || !hasCommonErrors)
      .flatMap(([status, response]) =>
        (response['x-error-codes'] ?? [undefined]).map((name) =>
          toErrorRow(
            status === 'default' ? 'Any other' : status,
            name,
            meaningOf(name, response),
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

  function routeText(
    { method, path, title, operation }: Route,
    linkTo: LinkTo,
  ): string {
    const url = `${server}${path}`;
    const body = jsonSchemaOf(operation.requestBody?.content);

    return paragraphs([
      `## ${plain(title)}`,
      codeBlock('http', `${method.toUpperCase()} ${oneLine(url)}`),
      toSentence(operation.description ?? ''),
      `**Who may call it:** ${accessText(operation)}`,
      ...parameterTables(operation.parameters, linkTo),
      body && bodyText(body, linkTo),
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
      refusalsText(operation),
    ]);
  }

  return { accessText, routeText };
}

export {
  COMMON_ERRORS__HEADING,
  ERRORS__FILE_NAME,
  ERROR__COLUMNS,
  createRouteTexts,
  listErrorCodes,
  toErrorRow,
  variantText,
};
