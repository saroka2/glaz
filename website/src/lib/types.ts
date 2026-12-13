export type CityId = "ekb" | "tyumen";

export type GalleryCategory =
  | "all"
  | "individual"
  | "pair"
  | "family"
  | "kids"
  | "products"
  | "info";

type GalleryPlacement = "gallery" | "info";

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
  /** Optional looping studio clip shown instead of still photo */
  studio_video?: string;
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
  /** ~1200px grid preview — sharper than thumb, lighter than full */
  preview_url: string;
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

export type CertificateProduct = "iris" | "aura";

export type CertificateShootType = "individual" | "pair" | "family" | "aura";

/**
 * Text field printed over a certificate design. All coordinates are in the
 * design's own pixel space (`CertificateDesign.width` × `height`); `y` is the
 * baseline of the first line, i.e. just above the printed rule.
 */
export interface CertificateTextBox {
  x: number;
  y: number;
  width: number;
  fontSize: number;
  minFontSize: number;
  color: string;
  align: "left" | "center";
  /** Distance between printed rules; only for multi-line boxes. */
  lineGap?: number;
  maxLines?: number;
}

export interface CertificateDesign {
  id: string;
  name: string;
  product: CertificateProduct;
  image_url: string;
  thumb_url: string;
  width: number;
  height: number;
  nominal: CertificateTextBox;
  message: CertificateTextBox;
  code: CertificateTextBox;
  is_active: boolean;
  sort_order: number;
}

export interface CertificateDenomination {
  id: string;
  /** `null` — свободная сумма, которую вводит покупатель */
  amount: number | null;
  label: string;
  hint: string;
  sort_order: number;
}

export interface CertificateShootOption {
  id: CertificateShootType;
  product: CertificateProduct;
  name: string;
  description: string;
  image_url: string;
}

export interface CertificateConfig {
  designs: CertificateDesign[];
  denominations: CertificateDenomination[];
  shootTypes: CertificateShootOption[];
  minAmount: number;
  maxAmount: number;
  amountStep: number;
  messageMaxLength: number;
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

export interface ReviewItem {
  id: string;
  rating: number;
  author: string;
  text: string;
  date?: string | null;
  answer?: string | null;
}

export interface ReviewsConfig {
  city_id: CityId;
  two_gis_url: string;
  widget_html: string;
  rating_placeholder: string;
  /** Aggregate from 2GIS (or other source) */
  rating?: number | null;
  review_count?: number | null;
  /** Curated / filtered reviews shown on site (e.g. rating ≥ 3.5) */
  reviews?: ReviewItem[];
}

export type BookingType = "studio" | "outbound" | "certificate";

export interface ApplicationPayload {
  /** Studio walk-in vs on-location / event */
  booking_type: BookingType;
  city: CityId;
  /** Human-readable request type / selected format */
  service: string;
  product?: string;
  customer_name: string;
  phone: string;
  /** Optional — confirmation mail only when present */
  email?: string;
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
  certificate_design_id?: string;
  certificate_shoot_type?: CertificateShootType;
  certificate_product?: CertificateProduct;
  certificate_amount?: number;
  certificate_message?: string;
  recipient_name?: string;
  /** Если указан — администратор отправит сертификат получателю */
  recipient_email?: string;
  /** YYYY-MM-DD, дата отправки получателю */
  delivery_date?: string;
}
