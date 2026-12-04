export type CityId = "ekb" | "tyumen";

export type GalleryCategory =
  | "all"
  | "individual"
  | "pair"
  | "family"
  | "kids"
  | "products"
  | "info";

export type GalleryPlacement = "gallery" | "info";

export interface City {
  city_id: CityId;
  city_name: string;
  address: string;
  phone: string;
  email: string;
  working_hours: string;
  latitude: number | null;
  longitude: number | null;
  map_url: string;
  two_gis_url: string;
  two_gis_widget: string;
  messenger_telegram: string;
  messenger_whatsapp: string;
  /** Invite/profile URL from Max app (`max.ru/u/…`). Phone deep-links don't exist. */
  messenger_max: string;
  studio_photo: string;
  is_active: boolean;
}

export interface ServiceItem {
  id: string;
  city_id: CityId | "all";
  name: string;
  category: string;
  description: string;
  image_url: string;
  price: number | null;
  is_active: boolean;
  sort_order: number;
}

export interface ProductItem {
  id: string;
  city_id: CityId | "all";
  name: string;
  category: string;
  description: string;
  image_url: string;
  price: number | null;
  dimensions: string;
  is_active: boolean;
  sort_order: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  city_id: CityId | "all";
  image_url: string;
  thumbnail_url: string;
  width: number;
  height: number;
  sort_order: number;
  is_active: boolean;
  /** Where the asset should live on the page */
  placement?: GalleryPlacement;
  /** Optional looping video instead of the still in InfoHighlights */
  video_url?: string;
  /** Pause before every playback start (ms), including after each loop */
  video_start_delay_ms?: number;
  /** Extra info-slide ids to show in a carousel with this card */
  carousel_ids?: string[];
}

export interface HomepageContent {
  hero_title: string;
  hero_subtitle: string;
  hero_image: string;
  hero_cta: string;
  final_cta_title: string;
  final_cta_button: string;
}

export interface CertificateItem {
  id: string;
  city_id: CityId | "all";
  name: string;
  description: string;
  image_url: string;
  price: number | null;
  format: string;
  is_active: boolean;
  sort_order: number;
}

export interface ProcessStep {
  id: string;
  title: string;
  description: string;
  sort_order: number;
  is_active: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
}

export interface ReviewsConfig {
  city_id: CityId;
  two_gis_url: string;
  widget_html: string;
  rating_placeholder: string;
}

export type CartItemKind = "service" | "product";

export interface CartLineItem {
  id: string;
  kind: CartItemKind;
  name: string;
  price: number | null;
  image_url?: string;
  qty: number;
}

export type BookingType = "studio" | "outbound";

export interface ApplicationPayload {
  /** Studio walk-in vs on-location / event */
  booking_type: BookingType;
  city: CityId;
  /** Human-readable request type / selected format */
  service: string;
  product?: string;
  /** @deprecated Cart removed from UX — kept optional for Bitrix legacy notes */
  cart_items?: CartLineItem[];
  customer_name: string;
  phone: string;
  email: string;
  preferred_date?: string;
  preferred_time?: string;
  /** Guests for outbound; unused for studio */
  participants_count?: number;
  comment?: string;
  /** Venue / address for outbound */
  venue?: string;
  /** Event kind for outbound */
  event_type?: string;
  /** Отдельное согласие на обработку ПДн (ст. 9 152-ФЗ) */
  consent: boolean;
  /** Акцепт публичной оферты — отдельно от согласия на ПДн */
  offer_accepted: boolean;
  consent_version?: string;
  offer_version?: string;
}
