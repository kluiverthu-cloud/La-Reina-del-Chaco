import { z } from "zod";

// =============================================================================
// ENUMS
// =============================================================================

export const UserRoleSchema = z.enum(["CUSTOMER", "ADMIN"]);

export const OrderStatusSchema = z.enum([
  "PENDING",
  "AWAITING_PAYMENT",
  "PAID",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
]);

export const HoneyTypeSchema = z.enum([
  "MULTIFLORAL",
  "TOMILLO",
  "EUCALIPTO",
  "ALGARROBO",
  "MONTE",
  "CRUDA",
]);

export const PaymentMethodSchema = z.enum(["QR", "TRANSFER"]);

// =============================================================================
// AUTH SCHEMAS
// =============================================================================

export const RegisterSchema = z.object({
  email: z.string().email("El formato del email es inválido"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres"),
  first_name: z.string().min(1, "El nombre es requerido"),
  last_name: z.string().min(1, "El apellido es requerido"),
  phone: z.string().optional(),
});

export const LoginSchema = z.object({
  email: z.string().email("El formato del email es inválido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

export const UpdateProfileSchema = z.object({
  first_name: z.string().min(1, "El nombre es requerido").optional(),
  last_name: z.string().min(1, "El apellido es requerido").optional(),
  phone: z.string().optional(),
});

// =============================================================================
// ADDRESS SCHEMAS
// =============================================================================

export const CreateAddressSchema = z.object({
  recipient_name: z.string().min(1, "El nombre del destinatario es requerido"),
  phone: z.string().min(1, "El teléfono es requerido"),
  city: z.string().min(1, "La ciudad es requerida"),
  address: z.string().min(1, "La dirección es requerida"),
  reference: z.string().optional(),
  gps_latitude: z.number().optional(),
  gps_longitude: z.number().optional(),
  is_default: z.boolean().optional(),
});

export const UpdateAddressSchema = CreateAddressSchema.partial();

// =============================================================================
// PRODUCT SCHEMAS (ADMIN)
// =============================================================================

export const CreateProductSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  description: z.string().min(1, "La descripción es requerida"),
  honey_type: HoneyTypeSchema,
  is_active: z.boolean().optional().default(true),
  is_featured: z.boolean().optional().default(false),
});

export const UpdateProductSchema = CreateProductSchema.partial();

export const CreateVariantSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  weight_grams: z.number().int().positive("El peso debe ser positivo"),
  price: z.number().int().positive("El precio debe ser positivo"),
  compare_at_price: z.number().int().positive().optional(),
  sku: z.string().min(1, "El SKU es requerido"),
  stock: z.number().int().min(0, "El stock no puede ser negativo"),
  is_active: z.boolean().optional().default(true),
});

export const UpdateVariantSchema = CreateVariantSchema.partial();

export const UpdateStockSchema = z.object({
  stock: z.number().int().min(0, "El stock no puede ser negativo"),
});

// =============================================================================
// CART SCHEMAS
// =============================================================================

export const AddToCartSchema = z.object({
  variant_id: z.string().uuid("El ID de variante es inválido"),
  quantity: z.number().int().positive("La cantidad debe ser positiva"),
});

export const UpdateCartItemSchema = z.object({
  quantity: z.number().int().positive("La cantidad debe ser positiva"),
});

export const SyncCartSchema = z.object({
  items: z.array(
    z.object({
      variant_id: z.string().uuid("El ID de variante es inválido"),
      quantity: z.number().int().positive("La cantidad debe ser positiva"),
    })
  ),
});

// =============================================================================
// ORDER SCHEMAS
// =============================================================================

export const CreateOrderSchema = z.object({
  shipping_address_id: z.string().uuid("El ID de dirección es inválido"),
  payment_method: PaymentMethodSchema,
  payment_proof_url: z.string().url("URL del comprobante invalido").optional(),
  customer_notes: z.string().optional(),
});

export const CreateGuestOrderSchema = z.object({
  guest_email: z.string().email("El formato del email es inválido"),
  guest_phone: z.string().min(1, "El teléfono es requerido"),
  shipping_address: CreateAddressSchema,
  payment_method: PaymentMethodSchema,
  customer_notes: z.string().optional(),
  items: z.array(
    z.object({
      variant_id: z.string().uuid("El ID de variante es inválido"),
      quantity: z.number().int().positive("La cantidad debe ser positiva"),
    })
  ),
});

export const UpdateOrderStatusSchema = z.object({
  status: OrderStatusSchema,
});

export const UpdateOrderAdminSchema = z.object({
  status: OrderStatusSchema.optional(),
  admin_notes: z.string().optional(),
});

// =============================================================================
// PRODUCT FILTERS SCHEMA
// =============================================================================

export const ProductFiltersSchema = z.object({
  honey_type: HoneyTypeSchema.optional(),
  min_price: z.coerce.number().int().positive().optional(),
  max_price: z.coerce.number().int().positive().optional(),
  is_featured: z.coerce.boolean().optional(),
  search: z.string().optional(),
  sort_by: z
    .enum(["price_asc", "price_desc", "name_asc", "name_desc", "created_at_desc"])
    .optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(50).optional().default(12),
});

// =============================================================================
// SHIPPING RATES SCHEMAS (ADMIN)
// =============================================================================

export const CreateShippingRateSchema = z.object({
  city: z.string().min(1, "La ciudad es requerida"),
  cost: z.number().int().min(0, "El costo no puede ser negativo"),
  estimated_days: z.string().min(1, "Los días estimados son requeridos"),
  notes: z.string().optional(),
  is_active: z.boolean().optional().default(true),
});

export const UpdateShippingRateSchema = CreateShippingRateSchema.partial();

// =============================================================================
// PAYMENT CONFIG SCHEMAS (ADMIN)
// =============================================================================

export const CreatePaymentConfigSchema = z.object({
  method: PaymentMethodSchema,
  is_active: z.boolean().optional().default(true),
  qr_image_url: z.string().url("URL inválida").optional(),
  bank_name: z.string().optional(),
  account_holder: z.string().optional(),
  account_number: z.string().optional(),
  account_type: z.string().optional(),
  instructions: z.string().optional(),
});

export const UpdatePaymentConfigSchema = CreatePaymentConfigSchema.partial().omit({ method: true });

// =============================================================================
// HELPER FUNCTION
// =============================================================================

export function formatZodErrors(
  error: z.ZodError
): Record<string, string[]> {
  const errors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const path = issue.path.join(".") || "general";
    if (!errors[path]) {
      errors[path] = [];
    }
    errors[path].push(issue.message);
  }

  return errors;
}
