import { normalizeXImageUrl } from '../core/images'
import { htmlToPlainText } from '../core/text'
import type { XPost } from '../core/types'

const CARD_WIDTH = 640
const PADDING = 28
const HEADER = 48
const GAP = 16
const TEXT_SIZE = 17
const TEXT_LINE_HEIGHT = 1.55
const IMAGE_GAP = 8
const MAX_IMAGES = 4
const FOOTER = 34

const BG = '#FFFFFF'
const TEXT = '#0F1419'
const MUTED = '#536471'
const DIVIDER = '#EFF3F4'
const FONT_STACK = 'system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'

async function loadBitmap(src: string): Promise<ImageBitmap | null> {
  try {
    const response = await fetch(normalizeXImageUrl(src), { credentials: 'omit', referrerPolicy: 'no-referrer' })
    if (!response.ok) return null
    return await createImageBitmap(await response.blob())
  } catch { return null }
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = []
  if (!text) return lines
  let line = ''
  for (const grapheme of [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((segment) => segment.segment)) {
    if (grapheme === '\n') { lines.push(line); line = ''; continue }
    const candidate = line + grapheme
    if (line && ctx.measureText(candidate).width > maxWidth) { lines.push(line); line = grapheme }
    else line = candidate
  }
  if (line) lines.push(line)
  return lines
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  let result = text
  while (result.length > 0 && ctx.measureText(`${result}…`).width > maxWidth) result = result.slice(0, -1)
  return result ? `${result}…` : text.slice(0, 12)
}

function drawCover(ctx: CanvasRenderingContext2D, bitmap: ImageBitmap, x: number, y: number, w: number, h: number): void {
  const scale = Math.max(w / bitmap.width, h / bitmap.height)
  const sw = w / scale
  const sh = h / scale
  ctx.drawImage(bitmap, (bitmap.width - sw) / 2, (bitmap.height - sh) / 2, sw, sh, x, y, w, h)
}

function drawAvatar(ctx: CanvasRenderingContext2D, bitmap: ImageBitmap | null, post: XPost, x: number, y: number, size: number): void {
  ctx.save()
  ctx.beginPath()
  ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2)
  ctx.closePath()
  ctx.clip()
  if (bitmap) {
    drawCover(ctx, bitmap, x, y, size, size)
  } else {
    ctx.fillStyle = '#EFF3F4'
    ctx.fillRect(x, y, size, size)
    ctx.fillStyle = '#536471'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `600 ${Math.round(size * 0.4)}px ${FONT_STACK}`
    const initial = (post.authorName || post.username.replace(/^@/, '')).trim()[0]?.toUpperCase() || 'X'
    ctx.fillText(initial, x + size / 2, y + size / 2 + 1)
  }
  ctx.restore()
}

function formatDate(iso?: string): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export async function renderPostImage(post: XPost): Promise<string> {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('无法创建画布')

  const contentWidth = CARD_WIDTH - PADDING * 2
  const body = htmlToPlainText(post.html)

  ctx.font = `${TEXT_SIZE}px ${FONT_STACK}`
  const lines = wrapText(ctx, body, contentWidth)

  const [avatar, ...bitmaps] = await Promise.all([
    post.avatarUrl ? loadBitmap(post.avatarUrl) : Promise.resolve(null),
    ...post.images.slice(0, MAX_IMAGES).map((image) => loadBitmap(image.src)),
  ])
  const images = bitmaps.filter((bitmap): bitmap is ImageBitmap => bitmap !== null)

  const textHeight = lines.length * TEXT_SIZE * TEXT_LINE_HEIGHT
  const rows = Math.ceil(images.length / 2)
  const cell = (contentWidth - IMAGE_GAP) / 2
  const imagesHeight = rows ? rows * cell + (rows - 1) * IMAGE_GAP : 0

  const height = Math.ceil(
    PADDING + HEADER + GAP + textHeight
    + (imagesHeight ? GAP + imagesHeight : 0) + GAP + FOOTER + PADDING,
  )
  canvas.width = CARD_WIDTH
  canvas.height = height

  ctx.fillStyle = BG
  ctx.fillRect(0, 0, CARD_WIDTH, height)

  // 头部：头像 + 昵称 / @handle · 日期
  drawAvatar(ctx, avatar, post, PADDING, PADDING, HEADER)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = TEXT
  ctx.font = `700 18px ${FONT_STACK}`
  ctx.fillText(post.authorName, PADDING + HEADER + 12, PADDING + 15)
  ctx.fillStyle = MUTED
  ctx.font = `400 15px ${FONT_STACK}`
  ctx.fillText(`${post.username} · ${formatDate(post.publishedAt)}`, PADDING + HEADER + 12, PADDING + 36)

  // 正文
  let y = PADDING + HEADER + GAP
  ctx.textBaseline = 'top'
  ctx.fillStyle = TEXT
  ctx.font = `${TEXT_SIZE}px ${FONT_STACK}`
  for (const line of lines) {
    ctx.fillText(line, PADDING, y)
    y += TEXT_SIZE * TEXT_LINE_HEIGHT
  }

  // 帖子图片网格（≤4 张，2 列）
  if (imagesHeight) {
    y += GAP
    images.forEach((bitmap, index) => {
      const col = index % 2
      const row = Math.floor(index / 2)
      drawCover(ctx, bitmap, PADDING + col * (cell + IMAGE_GAP), y + row * (cell + IMAGE_GAP), cell, cell)
    })
    y += imagesHeight
  }

  // 底部：来源链接 + 工具水印
  y += GAP
  ctx.strokeStyle = DIVIDER
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(PADDING, y)
  ctx.lineTo(CARD_WIDTH - PADDING, y)
  ctx.stroke()

  y += 12
  ctx.textBaseline = 'top'
  ctx.fillStyle = MUTED
  ctx.font = `400 12px ${FONT_STACK}`
  const tool = '由 X to Markdown 导出'
  const toolWidth = ctx.measureText(tool).width
  ctx.fillText(tool, CARD_WIDTH - PADDING - toolWidth, y)
  ctx.fillText(truncateText(ctx, post.sourceUrl, contentWidth - toolWidth - 16), PADDING, y)

  return canvas.toDataURL('image/png')
}
