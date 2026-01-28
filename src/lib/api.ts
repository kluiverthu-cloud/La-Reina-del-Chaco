/**
 * API Client para Honey Market
 */

const API_BASE = "/api/v1";

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    current_page: number;
    per_page: number;
    total_pages: number;
    total_items: number;
    has_next_page: boolean;
    has_prev_page: boolean;
  };
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE}${endpoint}`;

  const config: RequestInit = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();
    return data;
  } catch (error) {
    return {
      success: false,
      error: {
        code: "NETWORK_ERROR",
        message: "Error de conexión",
      },
    };
  }
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: "GET" }),

  post: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  put: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  delete: <T>(endpoint: string) => request<T>(endpoint, { method: "DELETE" }),
};

// ============================================================================
// PRODUCTS API
// ============================================================================

import { ProductListItemDTO, ProductDTO, HoneyType } from "@/types";

export interface ProductFilters {
  honey_type?: HoneyType;
  min_price?: number;
  max_price?: number;
  is_featured?: boolean;
  search?: string;
  sort_by?: "price_asc" | "price_desc" | "name_asc" | "name_desc" | "created_at_desc";
  page?: number;
  limit?: number;
}

export const productsApi = {
  getAll: async (filters: ProductFilters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) params.append(key, String(value));
    });
    const query = params.toString() ? `?${params.toString()}` : "";
    return api.get<PaginatedResponse<ProductListItemDTO>>(`/products${query}`);
  },

  getFeatured: () => api.get<{ items: ProductListItemDTO[] }>("/products/featured"),

  getBySlug: (slug: string) => api.get<ProductDTO>(`/products/${slug}`),

  getByType: (type: HoneyType, page = 1, limit = 12) =>
    api.get<PaginatedResponse<ProductListItemDTO>>(
      `/products/type/${type}?page=${page}&limit=${limit}`
    ),
};

// ============================================================================
// CART API
// ============================================================================

import { CartDTO, CartItemDTO } from "@/types";

export const cartApi = {
  get: () => api.get<CartDTO>("/cart"),

  addItem: (variant_id: string, quantity: number) =>
    api.post<CartItemDTO>("/cart/items", { variant_id, quantity }),

  updateItem: (itemId: string, quantity: number) =>
    api.put<CartItemDTO>(`/cart/items/${itemId}`, { quantity }),

  removeItem: (itemId: string) => api.delete<void>(`/cart/items/${itemId}`),

  sync: (items: { variant_id: string; quantity: number }[]) =>
    api.post<CartDTO>("/cart/sync", { items }),
};

// ============================================================================
// AUTH API
// ============================================================================

import { AuthResponseDTO, UserDTO } from "@/types";

export const authApi = {
  register: (data: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    phone?: string;
  }) => api.post<AuthResponseDTO>("/auth/register", data),

  login: (email: string, password: string) =>
    api.post<AuthResponseDTO>("/auth/login", { email, password }),

  logout: () => api.post<void>("/auth/logout", {}),

  me: () => api.get<UserDTO>("/auth/me"),
};

// ============================================================================
// ORDERS API
// ============================================================================

import { OrderDTO, PaymentMethod, CreateAddressDTO } from "@/types";

export const ordersApi = {
  create: (data: {
    shipping_address_id: string;
    payment_method: PaymentMethod;
    customer_notes?: string;
  }) => api.post<OrderDTO>("/orders", data),

  createGuest: (data: {
    guest_email: string;
    guest_phone: string;
    shipping_address: CreateAddressDTO;
    payment_method: PaymentMethod;
    customer_notes?: string;
    items: { variant_id: string; quantity: number }[];
  }) => api.post<OrderDTO>("/orders/guest", data),

  track: (orderNumber: string, email: string) =>
    api.get<OrderDTO>(`/orders/track/${orderNumber}?email=${encodeURIComponent(email)}`),

  getById: (id: string) => api.get<OrderDTO>(`/orders/${id}`),
};

// ============================================================================
// SHIPPING API
// ============================================================================

import { ShippingRateDTO } from "@/types";

export const shippingApi = {
  getRates: () => api.get<{ items: ShippingRateDTO[] }>("/shipping/rates"),
};

// ============================================================================
// PAYMENTS API
// ============================================================================

import { PaymentMethodsDTO } from "@/types";

export const paymentsApi = {
  getInfo: () => api.get<PaymentMethodsDTO>("/payments/info"),
};
