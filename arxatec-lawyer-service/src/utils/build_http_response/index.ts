import { HttpStatusCodes, BUILD_HTTP_RESPONSE_MESSAGES } from '../../constants';
import {
  BaseHttpResponse,
  HttpResponse,
  HttpResponseWithData,
  HttpResponseWithDataAndMeta,
  HttpResponseWithMeta,
} from '../../types';

/**
 * Builds a standardized HTTP response object
 * @param status - HTTP status code
 * @param description - Description of the response
 * @param path - Optional request path
 * @param data - Optional response data
 * @param meta - Optional metadata
 * @returns Typed HTTP response object
 */
export function buildHttpResponse<T = unknown, M = unknown>(
  status: number,
  description: string,
  path?: string,
  data?: T,
  meta?: M,
): HttpResponse<T, M> {
  const baseResponse: BaseHttpResponse = {
    status,
    message:
      Object.values(HttpStatusCodes).find((statusCode) => statusCode.code === status)?.message ||
      BUILD_HTTP_RESPONSE_MESSAGES.UNKNOWN_ERROR,
    description,
    timestamp: new Date().toISOString(),
    ...(path && { path }),
  };

  // Build response based on provided parameters
  if (data !== undefined && meta !== undefined) {
    return {
      ...baseResponse,
      data,
      meta,
    } as HttpResponseWithDataAndMeta<T, M>;
  }

  if (data !== undefined) {
    return {
      ...baseResponse,
      data,
    } as HttpResponseWithData<T>;
  }

  if (meta !== undefined) {
    return {
      ...baseResponse,
      meta,
    } as HttpResponseWithMeta<M>;
  }

  return baseResponse;
}
