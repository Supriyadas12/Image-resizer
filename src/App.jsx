import React, { useEffect, useRef, useState } from 'react'
import ImageUploader from './components/ImageUploader.jsx'
import PreviewImage from './components/PreviewImage.jsx'
import SidebarControls from './components/SidebarControls.jsx'
import DownloadButton from './components/DownloadButton.jsx'

const sizeFormat = (bytes) => {
  if (bytes == null) return 'N/A'
  const kb = Math.floor(bytes / 1024 * 100) / 100
  return kb >= 1024 ? (Math.floor(kb / 1024 * 100) / 100) + ' MB' : kb + ' KB'
}

const formatMime = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif'
}

export default function App() {
  const [file, setFile] = useState(null)
  const [imageEl, setImageEl] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [blobUrl, setBlobUrl] = useState('')
  const [natural, setNatural] = useState({ w: 0, h: 0, ratio: 1 })
  const [dims, setDims] = useState({ w: 0, h: 0 })
  const [quality, setQuality] = useState(1)
  const [lockRatio, setLockRatio] = useState(true)
  const [format, setFormat] = useState('jpeg')

  const [sizes, setSizes] = useState({
    original: null, current: null, compressed: null
  })

  const canvasRef = useRef(null)
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas')
    }
  }, [])

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.src = url
    img.onload = () => {
      const w = img.naturalWidth, h = img.naturalHeight
      const ratio = w / h
      setNatural({ w, h, ratio })
      setDims({ w, h })
      setSizes(s => ({ ...s, original: file.size, current: file.size }))
      setPreviewUrl(url)
      setImageEl(img)
      setQuality(1)
      setLockRatio(true)
      resizeAndCompress(img, { w, h }, 1, true, format)
    }
    return () => URL.revokeObjectURL(url)
  }, [file, format])

  const resizeAndCompress = (img, { w, h }, q, compressing=false, fmt=format) => {
    if (!img) return
    const canvas = canvasRef.current || document.createElement('canvas')
    canvas.width = Math.max(1, Math.floor(w))
    canvas.height = Math.max(1, Math.floor(h))
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    canvas.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      setPreviewUrl(url)
      setBlobUrl(url)
      setSizes(prev => ({
        ...prev,
        current: blob.size,
        compressed: compressing ? blob.size : (prev.compressed ?? blob.size)
      }))
    }, formatMime[fmt], q)
  }

  const onChangeWidth = (w) => {
    setDims(prev => {
      const next = { ...prev }
      next.w = w
      if (lockRatio) next.h = Math.floor(w / natural.ratio)
      return next
    })
  }

  const onChangeHeight = (h) => {
    setDims(prev => {
      const next = { ...prev }
      next.h = h
      if (lockRatio) next.w = Math.floor(h * natural.ratio)
      return next
    })
  }

  useEffect(() => {
    if (!imageEl || !dims.w || !dims.h) return
    resizeAndCompress(imageEl, { w: dims.w, h: dims.h }, quality, true, format)
  }, [imageEl, dims.w, dims.h, quality, format])

  const resetDims = () => {
    setDims({ w: natural.w, h: natural.h })
    setQuality(1)
    if (imageEl) resizeAndCompress(imageEl, { w: natural.w, h: natural.h }, 1, true, format)
  }

  const qualityPct = Math.round((quality / 1) * 100)
  const sidebarDisabled = !previewUrl

  return (
    <div className="page">
      <div className="content">
        <h1>Image Resizer and Compressor</h1>
        <div className="preview-section">
          <div className="preview">
            {previewUrl ? (
              <PreviewImage
                src={previewUrl}
                width={dims.w}
                height={dims.h}
              />
            ) : null}
          </div>
          <ImageUploader onFile={setFile} />
        </div>
      </div>

      <div className={['sidebar', sidebarDisabled ? 'disabled' : ''].join(' ')}>
        <div className="compress">
          <div className="label"><i className="bx bx-collapse-alt"></i>Compress</div>
          <div className="quality-type"><span>Low</span><span>Medium</span><span>High</span></div>
          <input type="range" min="0" max="1" step="0.1" value={quality}
                 onChange={(e)=>setQuality(parseFloat(e.target.value))} />
          <div className="info-wrap">
            <div className="group">
              <div>Quality Level</div>
              <div className="quality-level">{qualityPct}%</div>
            </div>
            <div className="group">
              <div>Original Size</div>
              <div className="original-size">{sizeFormat(sizes.original)}</div>
            </div>
            <div className="group">
              <div>Current Size</div>
              <div className="cur-size">{sizeFormat(sizes.current)}</div>
            </div>
            <div className="group">
              <div>Compressed Size</div>
              <div className="compressed-size">{sizeFormat(sizes.compressed)}</div>
            </div>
          </div>
        </div>

        <div className="resize">
          <div className="label"><i className="bx bx-expand-alt"></i>Resize (px)</div>
          <div className="group">
            <div className="wrap">
              <div>Width</div>
              <input type="number" min="1" value={dims.w || ''}
                     onChange={(e)=>onChangeWidth(parseInt(e.target.value||'0', 10))} />
            </div>
            <div className="wrap middle">
              <input id="ratio" type="checkbox" checked={lockRatio} onChange={()=>setLockRatio(v=>!v)} hidden />
              <label htmlFor="ratio" className="unlock"><i className="bx bxs-lock-open"></i></label>
              <label htmlFor="ratio" className="lock"><i className="bx bxs-lock"></i></label>
            </div>
            <div className="wrap">
              <div>Height</div>
              <input type="number" min="1" value={dims.h || ''}
                     onChange={(e)=>onChangeHeight(parseInt(e.target.value||'0', 10))} />
            </div>
          </div>
          <div className="info-wrap">
            <div className="group">
              <div>Original Dimension</div>
              <div className="original-dimension">{natural.w && natural.h ? `${natural.w} x ${natural.h}` : 'N/A'}</div>
            </div>
            <div className="group">
              <div>Resized Dimension</div>
              <div className="resized-dimension">{dims.w && dims.h ? `${dims.w} x ${dims.h}` : 'N/A'}</div>
            </div>
          </div>
          <button id="reset" className="btn-secondry" onClick={resetDims}>Reset Dimension</button>
        </div>

        {/* Output format selector */}
        <div className="output-format">
          <div className="label"><i className="bx bx-image"></i>Output Format</div>
          <select value={format} onChange={e => setFormat(e.target.value)}>
            <option value="jpeg">JPEG</option>
            <option value="png">PNG</option>
            <option value="webp">WebP</option>
            <option value="avif">AVIF</option>
          </select>
        </div>

        <DownloadButton blobUrl={blobUrl} format={format} />
      </div>
    </div>
  )
}
