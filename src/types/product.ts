export interface Product {
  id: string;
  name: string;
  price: number;
  sub_category: string;
  category: string;
  image_url: string;
  description: string;
  isPromo: boolean;
  promoPrice: number | null;
  promoEndDate: string;
  eligibleForPack: boolean;
}

export interface ImageUploadItem {
  name: string;
  mimeType: string;
  base64: string;
  previewUrl?: string;
}

export interface AddProductPayload {
  action: 'add';
  name: string;
  price: number;
  category: string;
  sub_category: string;
  description: string;
  isPromo: boolean;
  promoPrice: number | '';
  promoEndDate: string;
  eligibleForPack: boolean;
  images: Array<{
    name: string;
    mimeType: string;
    base64: string;
  }>;
}

export interface EditProductPayload {
  action: 'edit';
  id: string;
  name: string;
  price: number;
  category: string;
  sub_category: string;
  description: string;
  isPromo: boolean;
  promoPrice: number | '';
  promoEndDate: string;
  eligibleForPack: boolean;
  existing_images: string;
  images: Array<{
    name: string;
    mimeType: string;
    base64: string;
  }>;
}

export interface TogglePromoPayload {
  action: 'toggle_promo';
  id: string;
  isPromo: boolean;
}

export interface DeleteProductPayload {
  action: 'delete';
  id: string;
}

export interface UpdatePackPricePayload {
  action: 'update_pack_price';
  pack_price: number;
}

export type ProductMutationPayload =
  | AddProductPayload
  | EditProductPayload
  | TogglePromoPayload
  | DeleteProductPayload
  | UpdatePackPricePayload;

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}
