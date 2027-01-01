// The part of OpenAPI 3.1 (https://spec.openapis.org/oas/v3.1.1) that the reference shows, as
// read-openapi.mts reads it: a file with more than that is refused.

interface JsonSchema {
  /** `#/components/schemas/<name>`. Any other `$ref` is replaced by what it names */
  $ref?: string;
  type?: string | string[];
  description?: string;
  format?: string;
  pattern?: string;
  const?: unknown;
  enum?: unknown[];
  default?: unknown;
  examples?: unknown[];
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  minItems?: number;
  maxItems?: number;
  uniqueItems?: boolean;
  items?: JsonSchema;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  additionalProperties?: boolean | JsonSchema;
  propertyNames?: JsonSchema;
  maxProperties?: number;
  anyOf?: JsonSchema[];
  oneOf?: JsonSchema[];
}

interface MediaContent {
  schema: JsonSchema;
  example?: unknown;
}

interface JsonContent {
  'application/json': MediaContent;
}

type ParameterPlace = 'path' | 'query' | 'header';

interface Parameter {
  name: string;
  in: ParameterPlace;
  required?: boolean;
  description?: string;
  schema?: JsonSchema;
  example?: unknown;
}

interface RequestBody {
  required?: boolean;
  description?: string;
  content: JsonContent;
}

interface ResponseHeader {
  description?: string;
  required?: boolean;
  schema?: JsonSchema;
}

interface ApiResponse {
  description?: string;
  headers?: Record<string, ResponseHeader>;
  content?: JsonContent;
  /** Ours: the codes of the errors with this status */
  'x-error-codes'?: string[];
}

interface Operation {
  summary?: string;
  description?: string;
  tags?: string[];
  /** What opens it: one of them is enough. Each is the key, with the permissions it needs */
  security?: Record<string, string[]>[];
  parameters?: Parameter[];
  requestBody?: RequestBody;
  responses?: Record<string, ApiResponse>;
}

const METHODS = ['get', 'post', 'put', 'patch', 'delete'] as const;

type Method = (typeof METHODS)[number];

/** The parameters beside the methods are for all of them */
type PathItem = Partial<Record<Method, Operation>> & {
  parameters?: Parameter[];
};

/** What the API sends by itself, and what your app answers */
interface Webhook {
  post: {
    summary?: string;
    description?: string;
    requestBody: RequestBody;
    responses?: Record<string, { description?: string }>;
  };
}

interface SecurityScheme {
  type: 'http';
  scheme: string;
  description?: string;
  /** Ours: what each permission means for who has the key */
  'x-permissions'?: Record<string, string>;
}

interface ErrorCode {
  statuses: number[];
  description: string;
  /** Any route may answer it, so none names it */
  common?: boolean;
}

interface OpenApiDescription {
  openapi: string;
  info: { title: string; description?: string };
  /** One */
  servers: { url: string }[];
  tags?: { name: string; description?: string }[];
  security?: Operation['security'];
  paths: Record<string, PathItem>;
  webhooks?: Record<string, Webhook>;
  components: {
    schemas?: Record<string, JsonSchema>;
    securitySchemes?: Record<string, SecurityScheme>;
  };
  /** Ours: every error the API answers */
  'x-error-codes'?: Record<string, ErrorCode>;
}

export { METHODS };
export type {
  ApiResponse,
  ErrorCode,
  JsonContent,
  JsonSchema,
  MediaContent,
  Method,
  OpenApiDescription,
  Operation,
  Parameter,
  ParameterPlace,
  PathItem,
  RequestBody,
  ResponseHeader,
  SecurityScheme,
  Webhook,
};
