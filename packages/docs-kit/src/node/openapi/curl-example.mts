import type { Method, Operation, Parameter } from './openapi.types.mjs';

// A request that runs as it is, once the key is in the environment.
// !SECURITY: it's pasted into a shell. What the file says is between single quotes, where a shell
// reads nothing but text.

interface CurlExampleOptions {
  method: Method;
  /** With the names of its parameters: `https://…/notes/{note_id}` */
  url: string;
  operation: Operation;
  /** The environment variable with the key, for a route that takes one */
  keyVariable?: string | undefined;
}

const JSON__TYPE = 'application/json';

const quote = (text: string) => `'${text.replaceAll("'", String.raw`'\''`)}'`;

/** Its example, or its own name in capitals, which nobody takes for a real one */
const exampleOf = ({ name, schema }: Parameter) =>
  String(schema?.examples?.[0] ?? name.toUpperCase());

function toUrl(url: string, parameters: Parameter[]): string {
  const query = parameters
    .filter((parameter) => parameter.in === 'query')
    .map((parameter) =>
      [parameter.name, exampleOf(parameter)].map(encodeURIComponent).join('='),
    );
  const path = parameters
    .filter((parameter) => parameter.in === 'path')
    .reduce(
      (text, parameter) =>
        text.replaceAll(`{${parameter.name}}`, () =>
          encodeURIComponent(exampleOf(parameter)),
        ),
      url,
    );

  return query.length ? `${path}?${query.join('&')}` : path;
}

function curlExample({
  method,
  url,
  operation,
  keyVariable,
}: CurlExampleOptions): string {
  const parameters = (operation.parameters ?? []).filter(
    ({ required }) => required,
  );
  const body = operation.requestBody?.content?.[JSON__TYPE]?.example;
  // NOTE: what curl does by itself
  const isMethodSaid =
    method !== 'get' && !(method === 'post' && body !== undefined);

  return [
    `curl ${quote(toUrl(url, parameters))}`,
    ...(isMethodSaid ? [`-X ${method.toUpperCase()}`] : []),
    ...(keyVariable ? [`-H "Authorization: Bearer $${keyVariable}"`] : []),
    ...parameters
      .filter((parameter) => parameter.in === 'header')
      .map(
        (parameter) =>
          `-H ${quote(`${parameter.name}: ${exampleOf(parameter)}`)}`,
      ),
    ...(body === undefined
      ? []
      : [
          `-H ${quote(`Content-Type: ${JSON__TYPE}`)}`,
          `-d ${quote(JSON.stringify(body, null, 2))}`,
        ]),
  ].join(' \\\n  ');
}

export { JSON__TYPE, curlExample };
