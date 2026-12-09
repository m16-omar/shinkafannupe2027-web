import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

/** A QR code as an inline PNG data URL, so it survives the card's PNG export. */
export function useQr(text: string, dark = '#0b2f5a') {
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!text) return
    let live = true
    QRCode.toDataURL(text, { margin: 0, width: 240, errorCorrectionLevel: 'M', color: { dark, light: '#ffffff' } })
      .then((u) => { if (live) setUrl(u) })
      .catch(() => { if (live) setUrl('') })
    return () => { live = false }
  }, [text, dark])
  return text ? url : ''
}
