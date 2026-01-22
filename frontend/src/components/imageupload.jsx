import React, { useRef, useState } from 'react'

const ImageUpload = ({ onUpload, disabled }) => {
  const [dragOver, setDragOver] = useState(false)
  const [preview, setPreview] = useState(null)
  const fileInputRef = useRef(null)

  const handleFileSelect = (file) => {
    if (!file || !file.type.startsWith('image/')) return

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreview(reader.result)
    }
    reader.readAsDataURL(file)

    // Call parent handler
    onUpload(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    
    const file = e.dataTransfer.files[0]
    handleFileSelect(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => {
    setDragOver(false)
  }

  const handleClick = () => {
    fileInputRef.current.click()
  }

  return (
    <div className="upload-container">
      <div 
        className={`upload-area ${dragOver ? 'drag-over' : ''} ${preview ? 'has-preview' : ''}`}
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => handleFileSelect(e.target.files[0])}
          accept="image/*"
          style={{ display: 'none' }}
          disabled={disabled}
        />
        
        {preview ? (
          <div className="preview-container">
            <img src={preview} alt="Preview" className="preview-image" />
            <div className="preview-overlay">
              <p>Click or drag to change image</p>
            </div>
          </div>
        ) : (
          <div className="upload-content">
            <div className="upload-icon">📤</div>
            <div className="upload-text">
              <h3>Drag & Drop X-ray Image</h3>
              <p>or click to browse files</p>
              <p>Supported: JPG, PNG, BMP</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ImageUpload