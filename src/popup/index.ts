import './style.css'
import { normalizeExportFormat, readExportFormat, writeExportFormat } from '../core/preferences'
import type { ContentRequest, ContentResponse, ExportFormat, ExportRequest, ExportResponse, QuickSaveResponse, XPost } from '../core/types'

const $ = <T extends HTMLElement>(selector: string): T => document.querySelector<T>(selector)!
const loading = $('#loading'), ready = $('#ready'), unsupported = $('#unsupported')
const author = $('#author'), preview = $('#preview'), feedback = $('#feedback'), errorMessage = $('#error-message')
const save = $<HTMLButtonElement>('#save'), label = $('#save-label')
const segments = Array.from(document.querySelectorAll<HTMLButtonElement>('.segment'))
let tabId: number | undefined
let post: XPost | undefined
let format: ExportFormat = 'markdown'

function show(target: HTMLElement): void { [loading, ready, unsupported].forEach((item) => item.classList.add('hidden')); target.classList.remove('hidden') }
async function page(request: ContentRequest): Promise<ContentResponse | QuickSaveResponse> {
  if (!tabId) return { success: false, error: '没有找到当前标签页' }
  try { return await chrome.tabs.sendMessage(tabId, request) as ContentResponse | QuickSaveResponse }
  catch { return { success: false, error: '请刷新帖子页面后再试' } }
}
function update(): void {
  const labels: Record<ExportFormat, string> = { markdown: '保存 Markdown', archive: '保存完整帖子', image: '保存帖子图片' }
  label.textContent = labels[format]
  segments.forEach((segment) => segment.setAttribute('aria-checked', String(segment.dataset.format === format)))
}
function resultText(result: ExportResponse, current: ExportFormat): string {
  if (!result.success) return result.error
  if (current === 'image') return '帖子图片已交给浏览器保存'
  if (current === 'markdown') return 'Markdown 已交给浏览器保存'
  return result.failedImages ? `已保存 ${result.downloadedImages} 张，${result.failedImages} 张保留网络地址` : `完整帖子已保存，共 ${result.downloadedImages} 张图片`
}
async function inspect(): Promise<void> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true }); tabId = tab?.id
  const result = await page({ type: 'INSPECT_POST' })
  if (!result.success || !('post' in result)) { errorMessage.textContent = result.success ? '当前页面暂不支持' : result.error; show(unsupported); return }
  post = result.post; author.textContent = `${post.authorName} · ${post.username}`
  const plain = new DOMParser().parseFromString(post.html, 'text/html').body.textContent?.trim() || '仅媒体帖子'
  preview.textContent = plain.slice(0, 110); show(ready)
}
segments.forEach((segment) => segment.addEventListener('click', () => {
  format = normalizeExportFormat(segment.dataset.format)
  update()
  void writeExportFormat(format)
}))
save.addEventListener('click', async () => {
  if (!post) return; save.disabled = true
  if (format === 'image') {
    feedback.textContent = '正在生成帖子图片…'
    const result = await page({ type: 'SAVE_IMAGE' })
    feedback.textContent = result.success ? '帖子图片已交给浏览器保存' : result.error
    save.disabled = false
    return
  }
  feedback.textContent = format === 'archive' ? '正在下载图片并打包…' : '正在生成 Markdown…'
  const extracted = await page({ type: 'EXTRACT_POST' })
  if (!extracted.success || !('markdown' in extracted) || !extracted.markdown) {
    feedback.textContent = extracted.success ? '生成失败，请刷新后再试' : extracted.error
    save.disabled = false
    return
  }
  try {
    const request: ExportRequest = { type: 'EXPORT_POST', post: extracted.post, format, markdown: extracted.markdown }
    const result = await chrome.runtime.sendMessage(request) as ExportResponse
    feedback.textContent = resultText(result, format)
    if (!result.success) save.disabled = false
  } catch { feedback.textContent = '下载未完成，请检查浏览器下载权限'; save.disabled = false }
})
void readExportFormat().then((value) => { format = value; update() })
void inspect()
