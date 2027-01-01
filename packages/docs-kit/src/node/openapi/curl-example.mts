import { oneLine } from './markdown-text.mjs';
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

// NOTE: each row of backslashes is looked at once, from its first one
const QUOTE_WITH_BACKSLASHES__REGEX = /(?<!\\)(?:\\*'|\\+$)/g;
/** What a terminal acts on, and what turns the text around it. The end of a line is in a body */
const HIDDEN_CHARACTER__REGEX = /[^\P{Cc}\n]|\p{Bidi_Control}/gu;
/** curl would send a request for each of `{a,b}` */
const BRACE__REGEX = /[{}]/g;

// NOTE: backslashes before a quote, or at the end, are outside of the quotes: inside, fish would
// read the last one together with the quote. So nothing may be dropped between them after that
const quote = (text: string) =>
  `'${text
    .replace(HIDDEN_CHARACTER__REGEX, '')
    .replace(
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
    )
    // NOTE: of a name that no parameter has
    .replace(BRACE__REGEX, encodeURIComponent);

  return query.length ? `${path}?${query.join('&')}` : path;
}

function curlExample({
  method,
  url,
  operation,
  keyVariable,
}: CurlExampleOptions): string {
  // NOTE: there is no address without what is in its path, whether the file says so or not
  const parameters = (operation.parameters ?? []).filter(
    ({ required, in: place }) => required || place === 'path',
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
          `-H ${quote(oneLine(`${parameter.name}: ${exampleOf(parameter)}`))}`,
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
