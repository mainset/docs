// The part of OpenAPI 3.1 (https://spec.openapis.org/oas/v3.1.1) that the reference shows. What
// a file has beside it is left out, or refused where a reader would miss it (read-openapi.mts).

interface JsonSchema {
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
  items?: JsonSchema;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  additionalProperties?: boolean | JsonSchema;
  anyOf?: JsonSchema[];
  oneOf?: JsonSchema[];
}

interface MediaContent {
  schema?: JsonSchema;
  example?: unknown;
}

interface Parameter {
  name: string;
  in: string;
  required?: boolean;
  description?: string;
  schema?: JsonSchema;
}

interface RequestBody {
  required?: boolean;
  content?: Record<string, MediaContent>;
}

interface ApiResponse {
  $ref?: string;
  description?: string;
  headers?: Record<
    string,
    { description?: string; required?: boolean; schema?: JsonSchema }
  >;
  content?: Record<string, MediaContent>;
  /** Ours: the codes of the errors with this status */
  'x-error-codes'?: string[];
}

interface Operation {
  operationId?: string;
  summary?: string;
  description?: string;
  tags?: string[];
  /** The schemes that open it, each with the permissions it needs */
  security?: Record<string, string[]>[];
  parameters?: Parameter[];
  requestBody?: RequestBody;
  responses?: Record<string, ApiResponse>;
}

const METHODS = [
  'get',
  'post',
  'put',
  'patch',
  'delete',
  'head',
  'options',
  'trace',
] as const;

type Method = (typeof METHODS)[number];

interface SecurityScheme {
  type: string;
  scheme?: string;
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
  info: { title: string; version?: string; description?: string };
  servers?: { url: string }[];
  tags?: { name: string; description?: string }[];
  security?: Operation['security'];
  /** The parameters beside the methods are for all of them */
  paths: Record<
    string,
    Partial<Record<Method, Operation>> & { parameters?: Parameter[] }
  >;
  webhooks?: Record<string, { post?: Operation }>;
  components?: {
    schemas?: Record<string, JsonSchema>;
    responses?: Record<string, ApiResponse>;
    securitySchemes?: Record<string, SecurityScheme>;
  };
  /** Ours: every error the API answers */
  'x-error-codes'?: Record<string, ErrorCode>;
}

export { METHODS };
export type {
  ApiResponse,
  ErrorCode,
  JsonSchema,
  MediaContent,
  Method,
  OpenApiDescription,
  Operation,
  Parameter,
};
