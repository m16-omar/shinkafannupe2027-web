import { Download } from 'lucide-react'
import { MANIFESTO } from '../data/manifesto'

export function DownloadManifesto({ className = 'btn btn-red', label = 'Download the manifesto' }: { className?: string; label?: string }) {
  return (
    <a href={MANIFESTO.pdf} download className={className}>
      <Download className="h-4 w-4" /> {label} <span className="font-medium opacity-70">PDF · {MANIFESTO.pdfSize}</span>
    </a>
  )
}
