// Pagination params
export type PaginationParams = {
  page: number;
  limit: number;
  skip: number;
};

// Pagination meta data
export type PaginationMeta = {
  total: number;
  total_pages: number;
  page: number;
  limit: number;
  has_next_page: boolean;
  has_prev_page: boolean;
};

// Interface for the base HTTP response structure
export interface BaseHttpResponse {
  status: number;
  message: string;
  description: string;
  timestamp: string;
  path?: string;
}

// Interface for HTTP response with data
export interface HttpResponseWithData<T = unknown> extends BaseHttpResponse {
  data: T;
}

// Interface for HTTP response with meta
export interface HttpResponseWithMeta<M = unknown> extends BaseHttpResponse {
  meta: M;
}

// Interface for HTTP response with both data and meta
export interface HttpResponseWithDataAndMeta<T = unknown, M = unknown> extends BaseHttpResponse {
  data: T;
  meta: M;
}

// Union type for all possible response types
export type HttpResponse<T = unknown, M = unknown> =
  | BaseHttpResponse
  | HttpResponseWithData<T>
  | HttpResponseWithMeta<M>
  | HttpResponseWithDataAndMeta<T, M>;
