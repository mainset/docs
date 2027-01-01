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
): Parameter[] => [
  ...shared.filter(
    (parameter) =>
      !own.some(
        ({ name, in: place }) =>
          name === parameter.name && place === parameter.in,
      ),
  ),
  ...own,
];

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
      texts: [description, requestBody.description ?? ''],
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
  const fieldsByEvent = events.map(({ name: event, schema }) => {
    const { properties = {}, required = [] } = schema;

    return new Map(
      Object.entries(properties).map(([name, { const: value, ...field }]) => [
        name,
        {
          isRequired: required.includes(name),
          field:
            value === undefined || value === event
              ? field
              : { ...field, const: value },
        },
      ]),
    );
  });
  const [first = new Map<never, never>(), ...others] = fieldsByEvent;
  const shared = Array.from(first).filter(([name, field]) =>
    others.every((fields) => isDeepStrictEqual(fields.get(name), field)),
  );

  return {
    properties: Object.fromEntries(
      shared.map(([name, { field }]) => [name, field]),
    ),
    required: shared
      .filter(([, { isRequired }]) => isRequired)
      .map(([name]) => name),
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
