import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { AlertCircle, CheckCircle2, CloudUpload, FileUp, Loader2, X } from 'lucide-react'
import {
  MAX_FILES_PER_UPLOAD,
  MAX_FILE_SIZE_MB,
  SUPPORTED_EXTENSIONS,
} from '../services/documentService'
import './DocumentUpload.css'

export default function DocumentUpload({ onUpload, busy }) {
  const prefersReducedMotion = useReducedMotion()
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)
  const [stagedFiles, setStagedFiles] = useState([])
  const [progress, setProgress] = useState(0)
  const [localError, setLocalError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const validateAndUpload = async (fileList) => {
    const incoming = Array.from(fileList || [])
    if (!incoming.length) return

    setLocalError('')
    setSuccessMsg('')

    if (incoming.length > MAX_FILES_PER_UPLOAD) {
      setLocalError(`You can upload at most ${MAX_FILES_PER_UPLOAD} files at once.`)
      return
    }

    const maxBytes = MAX_FILE_SIZE_MB * 1024 * 1024
    for (const file of incoming) {
      const ext = file.name.split('.').pop()?.toLowerCase() || ''
      if (!SUPPORTED_EXTENSIONS.includes(ext)) {
        setLocalError(`${file.name}: unsupported format (.${ext}).`)
        return
      }
      if (file.size === 0 || file.size > maxBytes) {
        setLocalError(`${file.name}: file must be between 1 B and ${MAX_FILE_SIZE_MB} MB.`)
        return
      }
    }

    setStagedFiles(incoming)
    setProgress(0)
    const ok = await onUpload(incoming, (pct) => setProgress(pct))
    if (ok) {
      setSuccessMsg(`${incoming.length} file${incoming.length > 1 ? 's' : ''} uploaded and processed.`)
      setStagedFiles([])
      setProgress(0)
    }
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <section className="dm-upload-card" aria-label="Upload documents">
      <div className="dm-section-header">
        <h3>Upload Your Documents</h3>
        <p>Bring your files together and start exploring them with AI.</p>
      </div>

      <motion.div
        className={`dm-dropzone ${dragOver ? 'drag-over' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          validateAndUpload(e.dataTransfer.files)
        }}
        onClick={() => inputRef.current?.click()}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.005 }}
      >
        <motion.div
          className="dm-dropzone-icon"
          animate={prefersReducedMotion ? undefined : { y: [-2, 2, -2] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          {busy ? <Loader2 size={22} className="dm-spin" /> : <CloudUpload size={22} />}
        </motion.div>
        <h4>Drag and drop your files here.</h4>
        <p>or browse files from your device (max {MAX_FILE_SIZE_MB} MB per file)</p>
        <button
          type="button"
          className="dm-browse-btn"
          disabled={!!busy}
          onClick={(e) => {
            e.stopPropagation()
            inputRef.current?.click()
          }}
        >
          <FileUp size={15} aria-hidden="true" />
          Browse Files
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          accept={SUPPORTED_EXTENSIONS.map((ext) => `.${ext}`).join(',')}
          onChange={(e) => validateAndUpload(e.target.files)}
        />
      </motion.div>

      <div className="dm-formats-list" aria-label="Supported formats">
        {SUPPORTED_EXTENSIONS.map((ext) => (
          <span key={ext} className="dm-format-chip">
            {ext}
          </span>
        ))}
      </div>

      {stagedFiles.length > 0 && (
        <div className="dm-staged-list">
          {stagedFiles.map((file) => {
            const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE'
            return (
              <div key={file.name} className="dm-staged-item">
                <div>
                  <strong>{file.name}</strong>
                  <div className="dm-staged-meta">
                    {ext} · {Math.max(1, Math.ceil(file.size / 1024))} KB
                  </div>
                </div>
                {!busy && (
                  <button
                    type="button"
                    className="dm-remove-staged"
                    aria-label={`Remove ${file.name}`}
                    onClick={() => setStagedFiles((prev) => prev.filter((f) => f.name !== file.name))}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}

      {busy && progress > 0 && (
        <div className="dm-upload-progress" aria-label="Upload progress">
          <div className="dm-progress-track">
            <div className="dm-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {localError && (
        <div className="dm-upload-status error" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{localError}</span>
        </div>
      )}

      {successMsg && !localError && (
        <div className="dm-upload-status success" role="status">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}
    </section>
  )
}
