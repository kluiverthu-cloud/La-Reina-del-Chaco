import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import slugify from "slugify";

// =============================================================================
// FRONTEND UTILITIES
// =============================================================================

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// =============================================================================
// ERROR CODES
// =============================================================================

export const ErrorCodes = {
  // Auth errors (1001-1999)
  AUTH_INVALID_CREDENTIALS: "AUTH_1001",
  AUTH_TOKEN_EXPIRED: "AUTH_1002",
  AUTH_TOKEN_INVALID: "AUTH_1003",
  AUTH_USER_NOT_FOUND: "AUTH_1004",
  AUTH_EMAIL_IN_USE: "AUTH_1005",
  AUTH_UNAUTHORIZED: "AUTH_1006",
  AUTH_FORBIDDEN: "AUTH_1007",

  // Validation errors (2001-2999)
  VAL_INVALID_INPUT: "VAL_2001",
  VAL_MISSING_FIELD: "VAL_2002",
  VAL_INVALID_FORMAT: "VAL_2003",

  // Resource errors (3001-3999)
  RES_NOT_FOUND: "RES_3001",
  RES_ALREADY_EXISTS: "RES_3002",

  // Business logic errors (4001-4999)
  BIZ_INSUFFICIENT_STOCK: "BIZ_4001",
  BIZ_ORDER_NOT_MODIFIABLE: "BIZ_4002",
  BIZ_INVALID_STATUS_TRANSITION: "BIZ_4003",
  BIZ_MAX_ADDRESSES_REACHED: "BIZ_4004",
  BIZ_CART_EMPTY: "BIZ_4005",

  // System errors (5001-5999)
  SYS_INTERNAL_ERROR: "SYS_5001",
  SYS_DATABASE_ERROR: "SYS_5002",
  SYS_EXTERNAL_SERVICE_ERROR: "SYS_5003",
} as const;

// =============================================================================
// RESPONSE HELPERS
// =============================================================================

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
  timestamp: string;
  path: string;
  request_id: string;
}

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function createdResponse<T>(data: T) {
  return successResponse(data, 201);
}

export function errorResponse(
  code: string,
  message: string,
  path: string,
  status: number,
  details?: Record<string, string[]>
) {
  const error: ApiError = {
    code,
    message,
    details,
    timestamp: new Date().toISOString(),
    path,
    request_id: `req_${uuidv4().slice(0, 12)}`,
  };

  return NextResponse.json({ success: false, error }, { status });
}

export function validationError(
  path: string,
  details: Record<string, string[]>
) {
  return errorResponse(
    ErrorCodes.VAL_INVALID_INPUT,
    "Error de validación",
    path,
    422,
    details
  );
}

export function notFoundError(path: string, message = "Recurso no encontrado") {
  return errorResponse(ErrorCodes.RES_NOT_FOUND, message, path, 404);
}

export function unauthorizedError(path: string) {
  return errorResponse(
    ErrorCodes.AUTH_UNAUTHORIZED,
    "No autenticado",
    path,
    401
  );
}

export function forbiddenError(path: string) {
  return errorResponse(
    ErrorCodes.AUTH_FORBIDDEN,
    "Sin permisos para este recurso",
    path,
    403
  );
}

export function conflictError(path: string, message: string) {
  return errorResponse(ErrorCodes.RES_ALREADY_EXISTS, message, path, 409);
}

export function businessError(
  code: string,
  message: string,
  path: string,
  details?: Record<string, string[]>
) {
  return errorResponse(code, message, path, 422, details);
}

export function internalError(path: string) {
  return errorResponse(
    ErrorCodes.SYS_INTERNAL_ERROR,
    "Error interno del servidor",
    path,
    500
  );
}

// =============================================================================
// PRICE HELPERS
// =============================================================================

export function toCents(bolivianos: number): number {
  return Math.round(bolivianos * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

export function formatPrice(cents: number): string {
  return `Bs. ${fromCents(cents).toFixed(2)}`;
}

// =============================================================================
// SLUG HELPERS
// =============================================================================

export function generateSlug(text: string): string {
  return slugify(text, {
    lower: true,
    strict: true,
    locale: "es",
  });
}

// =============================================================================
// ORDER NUMBER HELPERS
// =============================================================================

export function generateOrderNumber(year: number, sequence: number): string {
  return `RDC-${year}-${String(sequence).padStart(4, "0")}`;
}

// =============================================================================
// PAGINATION HELPERS
// =============================================================================

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginationResult {
  current_page: number;
  per_page: number;
  total_pages: number;
  total_items: number;
  has_next_page: boolean;
  has_prev_page: boolean;
}

export function parsePaginationParams(
  searchParams: URLSearchParams
): PaginationParams {
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(
    50,
    Math.max(1, parseInt(searchParams.get("limit") || "12", 10))
  );
  return { page, limit };
}

export function calculatePagination(
  totalItems: number,
  page: number,
  limit: number
): PaginationResult {
  const totalPages = Math.ceil(totalItems / limit);
  return {
    current_page: page,
    per_page: limit,
    total_pages: totalPages,
    total_items: totalItems,
    has_next_page: page < totalPages,
    has_prev_page: page > 1,
  };
}

export function calculateOffset(page: number, limit: number): number {
  return (page - 1) * limit;
}

// =============================================================================
// VALIDATION HELPERS
// =============================================================================

export function isValidUUID(str: string): boolean {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
