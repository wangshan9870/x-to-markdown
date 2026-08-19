import type { ExportFormat } from './types'

const EXPORT_FORMAT_KEY = 'exportFormat'
const DOWNLOAD_IMAGES_KEY = 'downloadImages'

export function normalizeExportFormat(value: unknown, legacyDownloadImages?: unknown): ExportFormat {
  if (value === 'archive' || value === 'image' || value === 'markdown') return value
  // 迁移：旧版本只存过 downloadImages 布尔值
  if (legacyDownloadImages === true) return 'archive'
  return 'markdown'
}

export async function readExportFormat(): Promise<ExportFormat> {
  const stored = await chrome.storage.local.get([EXPORT_FORMAT_KEY, DOWNLOAD_IMAGES_KEY])
  return normalizeExportFormat(stored[EXPORT_FORMAT_KEY], stored[DOWNLOAD_IMAGES_KEY])
}

export async function writeExportFormat(format: ExportFormat): Promise<void> {
  await chrome.storage.local.set({ [EXPORT_FORMAT_KEY]: format })
}
