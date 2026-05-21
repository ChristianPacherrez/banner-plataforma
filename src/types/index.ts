export type CtaActionType = "link" | "modal";
export type ModalBtnStyle = "primary" | "secondary" | "tertiary";
export type ModalBtnAction = "link" | "video";

export interface Banner {
  id: string;
  name: string;
  isActive: boolean;
  order: number;

  // Banner images
  imageDesktop?: string | null;
  imageMobile?: string | null;

  // Mobile content
  mobileTitle?: string | null;
  mobileText?: string | null;

  // CTA
  showCta: boolean;
  ctaText?: string | null;
  ctaActionType?: CtaActionType | null;
  ctaUrl?: string | null;
  ctaOpenNewTab: boolean;

  // Modal design
  modalImageDesktop?: string | null;
  modalImageMobile?: string | null;

  // Modal content
  modalTitle?: string | null;
  modalText?: string | null;
  modalAttributes?: string | null; // JSON: string[]
  modalAdditionalText?: string | null;

  // Modal Button 1
  modalBtn1Style?: ModalBtnStyle | null;
  modalBtn1Action?: ModalBtnAction | null;
  modalBtn1Text?: string | null;
  modalBtn1Url?: string | null;
  modalBtn1OpenNewTab: boolean;

  // Modal Button 2
  showModalBtn2: boolean;
  modalBtn2Style?: ModalBtnStyle | null;
  modalBtn2Action?: ModalBtnAction | null;
  modalBtn2Text?: string | null;
  modalBtn2Url?: string | null;
  modalBtn2OpenNewTab: boolean;

  createdAt: string;
  updatedAt: string;
}

export interface CreateBannerInput {
  name: string;
}

export interface UpdateBannerInput {
  name?: string;
  isActive?: boolean;
  order?: number;
  imageDesktop?: string | null;
  imageMobile?: string | null;
  mobileTitle?: string | null;
  mobileText?: string | null;
  showCta?: boolean;
  ctaText?: string | null;
  ctaActionType?: CtaActionType | null;
  ctaUrl?: string | null;
  ctaOpenNewTab?: boolean;
  // Modal fields
  modalImageDesktop?: string | null;
  modalImageMobile?: string | null;
  modalTitle?: string | null;
  modalText?: string | null;
  modalAttributes?: string | null;
  modalAdditionalText?: string | null;
  modalBtn1Style?: ModalBtnStyle | null;
  modalBtn1Action?: ModalBtnAction | null;
  modalBtn1Text?: string | null;
  modalBtn1Url?: string | null;
  modalBtn1OpenNewTab?: boolean;
  showModalBtn2?: boolean;
  modalBtn2Style?: ModalBtnStyle | null;
  modalBtn2Action?: ModalBtnAction | null;
  modalBtn2Text?: string | null;
  modalBtn2Url?: string | null;
  modalBtn2OpenNewTab?: boolean;
}

export interface ReorderBannersInput {
  orderedIds: string[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  error: string;
  message?: string;
}
