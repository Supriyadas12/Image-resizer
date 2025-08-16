import React, { useRef } from 'react'

export default function ImageUploader({ onFile }) {
  const inputRef = useRef(null)

  const handleClick = () => {
    // This triggers the hidden file input
    if (inputRef.current) {
      inputRef.current.click()
    }
  }

  const handleChange = (e) => {
    const f = e.target.files && e.target.files[0]
    if (f) {
      onFile(f)
      e.target.value = '' // reset so same file can be re-selected if needed
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleChange}
      />
      <button
        id="upload"
        className="btn-primary"
        type="button"
        onClick={handleClick}
      >
        <i className="bx bx-cloud-upload"></i>
        Upload Image
      </button>
    </div>
  )
}
