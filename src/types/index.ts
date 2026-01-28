/**
 * LA REINA DEL CHACO - CONTRATO DE BACKEND
 * Tipos TypeScript (DTOs)
 *
 * Este archivo define todas las interfaces y tipos que el frontend
 * debe usar para comunicarse con el backend.
 */

// =============================================================================
// ENUMS
// =============================================================================

export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN'
}

/**
 * Estados de pedido según PRD
 */
export enum OrderStatus {
  PENDING = 'PENDING',                   // Pedido creado, esperando acción
  AWAITING_PAYMENT = 'AWAITING_PAYMENT', // Esperando comprobante de pago
  PAID = 'PAID',                         // Pago verificado por admin
  SHIPPED = 'SHIPPED',                   // Enviado
  COMPLETED = 'COMPLETED',               // Entregado/Completado
  CANCELLED = 'CANCELLED'                // Cancelado
}

/**
 * Tipos de miel disponibles
 */
export enum HoneyType {
  MULTIFLORAL = 'MULTIFLORAL',     // Miel multifloral
  TOMILLO = 'TOMILLO',             // Miel de tomillo
  EUCALIPTO = 'EUCALIPTO',         // Miel de eucalipto
  ALGARROBO = 'ALGARROBO',         // Miel de algarrobo
  MONTE = 'MONTE',                 // Miel de monte
  CRUDA = 'CRUDA'                  // Miel cruda sin procesar
}

/**
 * Métodos de pago disponibles en Bolivia
 */
export enum PaymentMethod {
  QR = 'QR',                       // Pago QR (Simple/bancario)
  TRANSFER = 'TRANSFER'            // Transferencia bancaria
}

// =============================================================================
// USER & PROFILE DTOs
// =============================================================================

/**
 * Usuario (datos de autenticación)
 */
export interface UserDTO {
  id: string;
  email: string;
  role: UserRole;
  profile: ProfileDTO | null;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
}

/**
 * Perfil del usuario (datos personales)
 */
export interface ProfileDTO {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  default_address: AddressDTO | null;
  created_at: string;
  updated_at: string;
}

/**
 * Datos para registro de usuario
 */
export interface CreateUserDTO {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
}

/**
 * Datos para actualizar perfil
 */
export interface UpdateProfileDTO {
  first_name?: string;
  last_name?: string;
  phone?: string;
}

/**
 * Datos para login
 */
export interface LoginDTO {
  email: string;
  password: string;
}

/**
 * Respuesta de autenticación
 */
export interface AuthResponseDTO {
  user: UserDTO;
  access_token: string;
  refresh_token: string;
  expires_at: number; // Unix timestamp
}

// =============================================================================
// ADDRESS DTOs
// =============================================================================

/**
 * Dirección de envío (Bolivia)
 */
export interface AddressDTO {
  id: string;
  user_id: string;
  recipient_name: string;
  phone: string;
  city: string;                    // Ciudad en Bolivia
  address: string;                 // Dirección completa
  reference: string | null;        // Referencia (cerca de...)
  gps_latitude: number | null;     // Ubicación GPS opcional
  gps_longitude: number | null;    // Ubicación GPS opcional
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Crear dirección
 */
export interface CreateAddressDTO {
  recipient_name: string;
  phone: string;
  city: string;
  address: string;
  reference?: string;
  gps_latitude?: number;
  gps_longitude?: number;
  is_default?: boolean;
}

/**
 * Actualizar dirección
 */
export interface UpdateAddressDTO extends Partial<CreateAddressDTO> {}

// =============================================================================
// PRODUCT DTOs
// =============================================================================

/**
 * Producto completo
 */
export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  description: string;             // Descripción rica (storytelling)
  honey_type: HoneyType;
  is_active: boolean;
  is_featured: boolean;
  variants: ProductVariantDTO[];   // Presentaciones (400g, 800g, etc.)
  images: ProductImageDTO[];
  created_at: string;
  updated_at: string;
}

/**
 * Variante de producto (presentación/tamaño)
 */
export interface ProductVariantDTO {
  id: string;
  product_id: string;
  name: string;                    // "400g", "800g", "1kg"
  weight_grams: number;
  price: number;                   // En centavos (Bs. 35.00 = 3500)
  compare_at_price: number | null; // Precio anterior para descuentos
  sku: string;
  stock: number;
  is_active: boolean;
}

/**
 * Producto en listado (datos reducidos)
 */
export interface ProductListItemDTO {
  id: string;
  name: string;
  slug: string;
  honey_type: HoneyType;
  min_price: number;               // Precio mínimo entre variantes
  max_price: number;               // Precio máximo entre variantes
  main_image: string | null;
  is_featured: boolean;
  has_stock: boolean;              // true si alguna variante tiene stock
}

/**
 * Imagen de producto
 */
export interface ProductImageDTO {
  id: string;
  url: string;
  alt_text: string;
  position: number;
  is_main: boolean;
}

/**
 * Crear producto (solo ADMIN)
 */
export interface CreateProductDTO {
  name: string;
  description: string;
  honey_type: HoneyType;
  is_active?: boolean;
  is_featured?: boolean;
}

/**
 * Actualizar producto (solo ADMIN)
 */
export interface UpdateProductDTO extends Partial<CreateProductDTO> {}

/**
 * Crear variante de producto (solo ADMIN)
 */
export interface CreateVariantDTO {
  name: string;
  weight_grams: number;
  price: number;
  compare_at_price?: number;
  sku: string;
  stock: number;
  is_active?: boolean;
}

/**
 * Actualizar variante (solo ADMIN)
 */
export interface UpdateVariantDTO extends Partial<CreateVariantDTO> {}

/**
 * Filtros para búsqueda de productos
 */
export interface ProductFiltersDTO {
  honey_type?: HoneyType;
  min_price?: number;
  max_price?: number;
  is_featured?: boolean;
  search?: string;
  sort_by?: 'price_asc' | 'price_desc' | 'name_asc' | 'name_desc' | 'created_at_desc';
  page?: number;
  limit?: number;
}

// =============================================================================
// CART DTOs
// =============================================================================

/**
 * Carrito completo
 */
export interface CartDTO {
  id: string;
  user_id: string | null;         // null para carritos de invitados
  session_id: string | null;      // Para carritos de invitados
  items: CartItemDTO[];
  subtotal: number;               // En centavos
  total_items: number;
  created_at: string;
  updated_at: string;
}

/**
 * Item del carrito
 */
export interface CartItemDTO {
  id: string;
  variant_id: string;
  variant: CartItemVariantDTO;
  quantity: number;
  unit_price: number;             // Precio al momento de agregar
  subtotal: number;               // quantity * unit_price
}

/**
 * Variante embebida en item de carrito
 */
export interface CartItemVariantDTO {
  id: string;
  name: string;                   // "400g"
  product_id: string;
  product_name: string;
  product_slug: string;
  product_image: string | null;
  price: number;
  stock: number;
}

/**
 * Agregar item al carrito
 */
export interface AddToCartDTO {
  variant_id: string;
  quantity: number;
}

/**
 * Actualizar cantidad de item
 */
export interface UpdateCartItemDTO {
  quantity: number;
}

// =============================================================================
// ORDER DTOs
// =============================================================================

/**
 * Pedido completo
 */
export interface OrderDTO {
  id: string;
  order_number: string;               // Número legible (ej: "RDC-2026-0001")
  user_id: string | null;             // null para guest checkout
  guest_email: string | null;         // Email para invitados
  guest_phone: string | null;         // Teléfono para invitados
  status: OrderStatus;
  items: OrderItemDTO[];
  shipping_address: OrderAddressDTO;

  // Totales (centavos - Bolivianos)
  subtotal: number;
  shipping_cost: number;
  total: number;

  // Pago
  payment_method: PaymentMethod;
  payment_proof_url: string | null;   // URL del comprobante subido
  payment_verified_at: string | null; // Fecha de verificación por admin

  // Notas
  customer_notes: string | null;      // Notas del cliente
  admin_notes: string | null;         // Notas internas del admin

  // Timestamps
  created_at: string;
  updated_at: string;
}

/**
 * Pedido en listado
 */
export interface OrderListItemDTO {
  id: string;
  order_number: string;
  status: OrderStatus;
  total: number;
  total_items: number;
  payment_method: PaymentMethod;
  has_payment_proof: boolean;
  created_at: string;
}

/**
 * Item de pedido
 */
export interface OrderItemDTO {
  id: string;
  variant_id: string;
  product_name: string;
  variant_name: string;           // "800g"
  product_image: string | null;
  sku: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

/**
 * Dirección embebida en pedido (snapshot)
 */
export interface OrderAddressDTO {
  recipient_name: string;
  phone: string;
  city: string;
  address: string;
  reference: string | null;
  gps_latitude: number | null;
  gps_longitude: number | null;
}

/**
 * Crear pedido (usuario autenticado)
 */
export interface CreateOrderDTO {
  shipping_address_id: string;
  payment_method: PaymentMethod;
  customer_notes?: string;
}

/**
 * Crear pedido como invitado (guest checkout)
 */
export interface CreateGuestOrderDTO {
  guest_email: string;
  guest_phone: string;
  shipping_address: CreateAddressDTO;
  payment_method: PaymentMethod;
  customer_notes?: string;
}

/**
 * Subir comprobante de pago
 */
export interface UploadPaymentProofDTO {
  // Se envía como FormData con campo "file"
}

/**
 * Actualizar pedido (solo ADMIN)
 */
export interface UpdateOrderDTO {
  status?: OrderStatus;
  admin_notes?: string;
}

// =============================================================================
// PAYMENT DTOs
// =============================================================================

/**
 * Información de pago QR
 */
export interface PaymentQRInfoDTO {
  qr_image_url: string;           // URL de imagen QR
  bank_name: string;
  account_holder: string;
  instructions: string;
}

/**
 * Información de transferencia bancaria
 */
export interface BankTransferInfoDTO {
  bank_name: string;
  account_number: string;
  account_holder: string;
  account_type: string;           // "Caja de Ahorro", "Cuenta Corriente"
  instructions: string;
}

/**
 * Métodos de pago disponibles
 */
export interface PaymentMethodsDTO {
  qr: PaymentQRInfoDTO;
  transfer: BankTransferInfoDTO;
}

// =============================================================================
// ERROR DTOs
// =============================================================================

/**
 * Código de error estándar
 */
export enum ErrorCode {
  // Autenticación (1xxx)
  INVALID_CREDENTIALS = 'AUTH_1001',
  EMAIL_ALREADY_EXISTS = 'AUTH_1002',
  TOKEN_EXPIRED = 'AUTH_1003',
  UNAUTHORIZED = 'AUTH_1004',
  FORBIDDEN = 'AUTH_1005',
  OAUTH_ERROR = 'AUTH_1006',

  // Validación (2xxx)
  VALIDATION_ERROR = 'VAL_2001',
  INVALID_EMAIL = 'VAL_2002',
  INVALID_PASSWORD = 'VAL_2003',
  REQUIRED_FIELD = 'VAL_2004',
  INVALID_FORMAT = 'VAL_2005',
  INVALID_PHONE = 'VAL_2006',

  // Recursos (3xxx)
  NOT_FOUND = 'RES_3001',
  PRODUCT_NOT_FOUND = 'RES_3002',
  ORDER_NOT_FOUND = 'RES_3003',
  USER_NOT_FOUND = 'RES_3004',
  ADDRESS_NOT_FOUND = 'RES_3005',
  VARIANT_NOT_FOUND = 'RES_3006',

  // Negocio (4xxx)
  INSUFFICIENT_STOCK = 'BIZ_4001',
  CART_EMPTY = 'BIZ_4002',
  ORDER_CANNOT_BE_CANCELLED = 'BIZ_4003',
  INVALID_ORDER_STATUS_TRANSITION = 'BIZ_4004',
  PRODUCT_INACTIVE = 'BIZ_4005',
  PAYMENT_PROOF_REQUIRED = 'BIZ_4006',
  PAYMENT_ALREADY_VERIFIED = 'BIZ_4007',

  // Sistema (5xxx)
  INTERNAL_ERROR = 'SYS_5001',
  DATABASE_ERROR = 'SYS_5002',
  STORAGE_ERROR = 'SYS_5003',
  EXTERNAL_SERVICE_ERROR = 'SYS_5004'
}

/**
 * Error estándar de la API
 */
export interface ApiErrorDTO {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: Record<string, string[]>;  // Errores de validación por campo
    timestamp: string;
    path: string;
    request_id: string;
  };
}

/**
 * Respuesta exitosa estándar
 */
export interface ApiSuccessDTO<T> {
  success: true;
  data: T;
  meta?: PaginationMetaDTO;
}

/**
 * Metadatos de paginación
 */
export interface PaginationMetaDTO {
  current_page: number;
  per_page: number;
  total_pages: number;
  total_items: number;
  has_next_page: boolean;
  has_prev_page: boolean;
}

// =============================================================================
// SHIPPING DTOs
// =============================================================================

/**
 * Tarifa de envío
 */
export interface ShippingRateDTO {
  id: string;
  city: string;
  cost: number;                    // En centavos
  estimated_days: string;
  notes: string | null;
  is_active: boolean;
}

// =============================================================================
// UTILITY TYPES
// =============================================================================

/**
 * Respuesta de la API (éxito o error)
 */
export type ApiResponseDTO<T> = ApiSuccessDTO<T> | ApiErrorDTO;

/**
 * Lista paginada
 */
export interface PaginatedListDTO<T> {
  items: T[];
  pagination: PaginationMetaDTO;
}

/**
 * Ciudades de Bolivia (para selección)
 */
export const BOLIVIA_CITIES = [
  'Santa Cruz de la Sierra',
  'La Paz',
  'Cochabamba',
  'Sucre',
  'Oruro',
  'Tarija',
  'Potosí',
  'Trinidad',
  'Cobija'
] as const;

export type BoliviaCity = typeof BOLIVIA_CITIES[number];
