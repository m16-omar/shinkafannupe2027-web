import { toBlob } from 'html-to-image'
import confetti from 'canvas-confetti'
import { track } from './analytics'

/** Silhouette shown when there is no passport. Inline, so it never needs to load. */
export const PLACEHOLDER_PHOTO =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150" width="120" height="150"><rect width="120" height="150" fill="#e8f1fb"/><circle cx="60" cy="56" r="25" fill="#a9c9ec"/><path d="M12 150c4-32 24-50 48-50s44 18 48 50z" fill="#a9c9ec"/></svg>',
  )

const PIXEL_RATIO = 2.5

async function waitForImages(node: HTMLElement) {
  await Promise.all(
    [...node.querySelectorAll('img')].map(async (img) => {
      if (!img.complete) {
        await new Promise<void>((resolve) => {
          img.addEventListener('load', () => resolve(), { once: true })
          img.addEventListener('error', () => resolve(), { once: true })
        })
      }
      await img.decode?.().catch(() => undefined)
    }),
  )
}

/** Renders the card element to a PNG. */
export async function cardToBlob(node: HTMLElement): Promise<Blob> {
  await document.fonts?.ready
  await waitForImages(node)
  // Some browsers drop images on the very first capture; a warm-up render avoids blank photos.
  await toBlob(node, { pixelRatio: 1, cacheBust: false }).catch(() => null)
  const blob = await toBlob(node, { pixelRatio: PIXEL_RATIO, cacheBust: false, backgroundColor: '#ffffff' })
  if (!blob) throw new Error('Could not create the card image.')
  return blob
}

function celebrate() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  confetti({ particleCount: 110, spread: 75, origin: { y: 0.7 }, colors: ['#1a78d6', '#ef2b22', '#0b2f5a', '#ffffff'] })
}

/** Downloads the card. On phones that can share files (WhatsApp etc.), opens the share sheet instead. */
export async function downloadCard(node: HTMLElement, filename: string, preferShare = false) {
  const blob = await cardToBlob(node)
  const file = new File([blob], filename, { type: 'image/png' })
  if (preferShare && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'My Shinkafan Nupe 2027 membership card' })
      track('whatsapp_share')
      celebrate()
      return
    } catch (err) {
      if ((err as Error).name === 'AbortError') return
      // fall through to a normal download
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
  track('card_download')
  celebrate()
}

/** Reads a chosen photo, fixes size, and returns a JPEG data URL + Blob (keeps uploads small). */
export async function preparePhoto(file: File, maxSide = 900): Promise<{ url: string; blob: Blob }> {
  if (!file.type.startsWith('image/')) throw new Error('Choose a photo (JPG or PNG).')
  if (file.size > 15 * 1024 * 1024) throw new Error('That photo is too large. Choose one under 15 MB.')
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('That photo could not be opened. Try another one.')
  })
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close?.()
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not process the photo.'))), 'image/jpeg', 0.88),
  )
  return { url: canvas.toDataURL('image/jpeg', 0.88), blob }
}
