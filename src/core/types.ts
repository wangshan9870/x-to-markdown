export interface PostImage { src: string; alt?: string }

export interface XPost {
  id: string
  authorName: string
  username: string
  publishedAt?: string
  sourceUrl: string
  html: string
  images: PostImage[]
  avatarUrl?: string
}

export type ExportFormat = 'markdown' | 'archive' | 'image'

export type ContentRequest =
  | { type: 'INSPECT_POST' }
  | { type: 'EXTRACT_POST' }
  | { type: 'QUICK_SAVE' }
  | { type: 'SAVE_IMAGE' }
export type ContentResponse =
  | { success: true; post: XPost; markdown?: string }
  | { success: false; error: string }

export type QuickSaveResponse =
  | { success: true }
  | { success: false; error: string }

export interface ExportRequest {
  type: 'EXPORT_POST'
  post: XPost
  format: ExportFormat
  markdown?: string
  imageDataUrl?: string
}
export type ExportResponse =
  | { success: true; downloadedImages: number; failedImages: number }
  | { success: false; error: string }
