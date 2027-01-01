import type { Method, Operation, Parameter } from './openapi.types.mjs';

// A request that runs as it is, once the key is in the environment.
// !SECURITY: it's pasted into a shell. What the file says is between single quotes, where a shell
// reads nothing but text, and has no sign that a terminal acts on.

interface CurlExampleOptions {
  method: Method;
  /** With the names of its parameters: `https://…/notes/{note_id}` */
  url: string;
  operation: Operation;
  /** The environment variable with the key, for a route that takes one */
  keyVariable?: string | undefined;
}

const JSON__TYPE = 'application/json';

const QUOTE_WITH_BACKSLASHES__REGEX = /\\*'|\\+$/g;
// NOTE: but for the end of a line, which a body has many of
const CONTROL_CHARACTER__REGEX = /[^\P{Cc}\n]/gu;

// NOTE: backslashes before a quote, or at the end, are outside of the quotes: inside, fish would
// read the last one together with the quote
const quote = (text: string) =>
  `'${text.replace(
    QUOTE_WITH_BACKSLASHES__REGEX,
    (signs) => `'${signs.replace(/./g, String.raw`\$&`)}'`,
  )}'`;

/** Its example, each one of a list, or its own name in capitals, which nobody takes for real */
function examplesOf({ name, example, schema = {} }: Parameter): string[] {
  const value =
    example ?? schema.examples?.[0] ?? schema.const ?? schema.enum?.[0];

  return [value]
    .flat()
    .map((item) =>
      item === undefined || typeof item === 'object'
        ? name.toUpperCase()
        : String(item),
    );
}

const exampleOf = (parameter: Parameter) => examplesOf(parameter).join(',');

function toUrl(url: string, parameters: Parameter[]): string {
  const query = parameters
    .filter((parameter) => parameter.in === 'query')
    .flatMap((parameter) =>
      examplesOf(parameter).map((example) =>
        [parameter.name, example].map(encodeURIComponent).join('='),
      ),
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
  const body = operation.requestBody?.content[JSON__TYPE].example;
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
  ]
    .join(' \\\n  ')
    .replace(CONTROL_CHARACTER__REGEX, '');
}

export { JSON__TYPE, curlExample };
