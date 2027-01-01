import { isDeepStrictEqual } from 'node:util';

import { slugify } from '../slugger.mjs';
import { JSON__TYPE } from './curl-example.mjs';
import type {
  ApiResponse,
  JsonSchema,
  Method,
  OpenApiDescription,
  Operation,
  Parameter,
} from './openapi.types.mjs';
import { METHODS } from './openapi.types.mjs';

// What an API has, in the order of its reference: routes by their group, and events.

interface Route {
  method: Method;
  path: string;
  title: string;
  /** Its parameters are its own, and those of its address */
  operation: Operation & { parameters: Parameter[] };
}

interface RouteGroup {
  name: string;
  /** What the group is about */
  text: string;
  /** Its page */
  fileName: string;
  routes: Route[];
}

/** A webhook: what the API sends by itself */
interface ApiEvent {
  name: string;
  summary: string;
  /** What else the file says of it */
  texts: string[];
  /** With its fields: read-openapi.mts checks it */
  schema: JsonSchema;
  example: unknown;
  /** What your app answers, by its status */
  answers: [string, string][];
}

const ROUTES__GROUP_NAME = 'Routes';

/** What a body or an answer looks like */
const jsonSchemaOf = (message: Pick<ApiResponse, 'content'> | undefined) =>
  message?.content?.[JSON__TYPE].schema;

const isAnswer = (status: string) => /^[123]/.test(status);

const answersOf = ({ responses = {} }: Operation) =>
  Object.entries(responses).filter(([status]) => isAnswer(status));

const refusalsOf = ({ responses = {} }: Operation) =>
  Object.entries(responses).filter(([status]) => !isAnswer(status));

/** Those of an address, and a route's own: one with the same name is the route's */
const mergeParameters = (
  shared: Parameter[],
  own: Parameter[] = [],
): Parameter[] =>
  Array.from(
    new Map(
      [...shared, ...own].map((parameter) => [
        `${parameter.in} ${parameter.name}`,
        parameter,
      ]),
    ).values(),
  );

const listRoutes = ({ paths }: OpenApiDescription): Route[] =>
  Object.entries(paths).flatMap(([path, { parameters = [], ...item }]) =>
    METHODS.flatMap((method) => {
      const operation = item[method];

      return operation
        ? {
            method,
            path,
            title: operation.summary || `${method.toUpperCase()} ${path}`,
            operation: {
              ...operation,
              parameters: mergeParameters(parameters, operation.parameters),
            },
          }
        : [];
    }),
  );

/** In the order of the description's `tags`, then those it doesn't list */
function groupRoutes(description: OpenApiDescription): RouteGroup[] {
  const { tags = [] } = description;
  const routesByGroup = Map.groupBy(
    listRoutes(description),
    ({ operation }) => operation.tags?.[0] ?? ROUTES__GROUP_NAME,
  );
  const names = new Set([
    ...tags.map(({ name }) => name),
    ...routesByGroup.keys(),
  ]);

  return Array.from(names)
    .map((name) => ({
      name,
      text: tags.find((tag) => tag.name === name)?.description ?? '',
      fileName: `${slugify(name)}.md`,
      routes: routesByGroup.get(name) ?? [],
    }))
    .filter(({ routes }) => routes.length > 0);
}

const listEvents = ({ webhooks = {} }: OpenApiDescription): ApiEvent[] =>
  Object.entries(webhooks).map(([name, { post }]) => {
    const { summary = '', description = '', requestBody, responses } = post;
    const { schema, example } = requestBody.content[JSON__TYPE];

    return {
      name,
      summary,
      texts: [
        description,
        requestBody.description ?? '',
        schema.description ?? '',
      ],
      schema,
      example,
      answers: Object.entries(responses ?? {}).map(([status, answer]) => [
        status,
        answer.description ?? '',
      ]),
    };
  });

/**
 * The fields that all events have, and say the same of: all but what it's about. The one with the
 * event's name is among them, without its value
 */
function sharedFieldsOf(events: ApiEvent[]): JsonSchema {
  const [first = {}, ...others] = events.map(({ schema }) => schema);
  const withoutValue = (schema: JsonSchema) => ({
    ...schema,
    const: undefined,
  });
  const isShared = (
    name: string,
    schema: JsonSchema,
    toCompared: (schema: JsonSchema) => JsonSchema,
  ) =>
    others.every(({ properties }) =>
      isDeepStrictEqual(
        toCompared(properties?.[name] ?? {}),
        toCompared(schema),
      ),
    );

  return {
    ...first,
    properties: Object.fromEntries(
      Object.entries(first.properties ?? {}).flatMap(([name, schema]) => {
        if (isShared(name, schema, (whole) => whole)) return [[name, schema]];

        return isShared(name, schema, withoutValue)
          ? [[name, withoutValue(schema)]]
          : [];
      }),
    ),
  };
}

export {
  ROUTES__GROUP_NAME,
  answersOf,
  groupRoutes,
  jsonSchemaOf,
  listEvents,
  listRoutes,
  refusalsOf,
  sharedFieldsOf,
};
export type { ApiEvent, Route, RouteGroup };
