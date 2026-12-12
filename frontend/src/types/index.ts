export type Role = 'CUSTOMER' | 'ADMIN';

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED' | 'REFUNDED';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  isActive: boolean;
  createdAt?: string;
}

export interface Address {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  streetAddress: string;
  city: string;
  province: string;
  postalCode: string;
  isDefault: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  productCount?: number;
  isActive?: boolean;
}

export interface SizeOption {
  id: string;
  name: string;
  sortOrder: number;
}

export interface ColorOption {
  id: string;
  name: string;
  hexCode: string;
}

export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  isFeatured: boolean;
  category: { id: string; name: string; slug: string };
  primaryImage: string | null;
  images: Array<{ id: string; imageUrl: string; isPrimary: boolean }>;
  totalStock: number;
  averageRating: number;
  reviewCount: number;
  soldCount: number;
}

export interface ProductVariant {
  id: string;
  sku: string;
  size: SizeOption;
  color: ColorOption;
  stock: number;
  effectivePrice: number;
  lowStockThreshold?: number;
  isActive?: boolean;
}

export interface ProductDetail extends Omit<ProductSummary, 'primaryImage' | 'totalStock' | 'soldCount'> {
  variants: ProductVariant[];
  reviews: Array<{
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    customerName: string;
  }>;
  relatedProducts: ProductSummary[];
}

export interface PromotionalBanner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  targetUrl: string;
}

export interface CartItem {
  id: string;
  variantId: string;
  sku: string;
  productId: string;
  productName: string;
  productSlug: string;
  imageUrl: string | null;
  size: string;
  color: string;
  colorHex: string;
  unitPrice: number;
  quantity: number;
  availableStock: number;
  isAvailable: boolean;
  lineTotal: number;
}

export interface Cart {
  id: string;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  hasStockIssue: boolean;
}

export interface OrderItem {
  id: string;
  productId: string;
  variantId: string;
  productNameSnapshot: string;
  skuSnapshot: string;
  sizeSnapshot: string;
  colorSnapshot: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  product?: { slug: string; images: Array<{ imageUrl: string }> };
  review?: { id: string; rating: number; comment?: string } | null;
}

export interface Order {
  id: string;
  orderNumber: string;
  shippingRecipient: string;
  shippingPhone: string;
  shippingAddressSnapshot: string;
  shippingMethod: string;
  shippingCost: number;
  subtotal: number;
  totalAmount: number;
  status: OrderStatus;
  courierName?: string | null;
  trackingNumber?: string | null;
  cancellationReason?: string | null;
  createdAt: string;
  user?: { id: string; name: string; email: string; phone?: string | null };
  items: OrderItem[];
  payment?: {
    id: string;
    paymentMethod: string;
    gatewayTransactionId?: string;
    amount?: number;
    status: PaymentStatus;
    paidAt?: string | null;
    paymentUrl?: string | null;
  } | null;
}
