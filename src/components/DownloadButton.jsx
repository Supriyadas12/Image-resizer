import React from 'react'
const formatExt = {
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
  avif: 'avif'
}
export default function DownloadButton({ blobUrl, format = 'jpeg' }) {
  const onDownload = () => {
    if (!blobUrl) return
    const a = document.createElement('a')
    a.href = blobUrl
    a.download = `image_${Date.now()}.${formatExt[format] || 'jpg'}`
    a.click()
  }
  return (
    <button id="download" className="btn-primary" onClick={onDownload}>
      <i className="bx bxs-download"></i>
      Download Image
    </button>
  )
}
