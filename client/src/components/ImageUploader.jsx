import { useState, useCallback } from 'react'
import { Upload, X, Image, FileCheck } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/jpg']
const MAX_SIZE = 10 * 1024 * 1024 // 10MB

export default function ImageUploader({ onUploadComplete, disabled = false }) {
  const { user } = useAuth()
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [dragActive, setDragActive] = useState(false)

  const handleFile = useCallback((selectedFile) => {
    if (!selectedFile) return

    if (!ACCEPTED_TYPES.includes(selectedFile.type)) {
      toast.error('Please upload a JPG or PNG image')
      return
    }

    if (selectedFile.size > MAX_SIZE) {
      toast.error('File size must be under 10MB')
      return
    }

    setFile(selectedFile)
    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target.result)
    reader.readAsDataURL(selectedFile)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragActive(false)
    const droppedFile = e.dataTransfer.files?.[0]
    handleFile(droppedFile)
  }, [handleFile])

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragActive(true)
  }

  const handleDragLeave = () => setDragActive(false)

  const handleUpload = async () => {
    if (!file || !user) return

    setUploading(true)
    setUploadProgress(0)

    try {
      const fileName = `${user.id}/${Date.now()}_${file.name}`

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 10, 90))
      }, 200)

      const { data, error } = await supabase.storage
        .from('scans')
        .upload(fileName, file, {
          contentType: file.type,
          upsert: false,
        })

      clearInterval(progressInterval)

      if (error) throw error

      // Get signed URL
      const { data: urlData, error: urlError } = await supabase.storage
        .from('scans')
        .createSignedUrl(data.path, 3600)

      if (urlError) throw urlError

      setUploadProgress(100)
      toast.success('Scan uploaded successfully')

      if (onUploadComplete) {
        onUploadComplete({
          path: data.path,
          signedUrl: urlData.signedUrl,
          fileName: file.name,
        })
      }
    } catch (err) {
      console.error('Upload error:', err)
      toast.error(err.message || 'Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const removeFile = () => {
    setFile(null)
    setPreview(null)
    setUploadProgress(0)
  }

  return (
    <div className="space-y-4">
      <AnimatePresence mode="wait">
        {!preview ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 cursor-pointer ${
              dragActive
                ? 'border-electric bg-electric/10'
                : 'border-white/20 hover:border-white/40 hover:bg-white/5'
            }`}
            onClick={() => document.getElementById('file-input').click()}
          >
            <input
              id="file-input"
              type="file"
              accept=".jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
              disabled={disabled}
            />
            <Upload className={`w-12 h-12 mx-auto mb-4 transition-colors ${dragActive ? 'text-electric' : 'text-white/30'}`} />
            <p className="text-white/70 font-medium mb-1">
              {dragActive ? 'Drop your scan here' : 'Drag & drop your medical scan'}
            </p>
            <p className="text-white/40 text-sm">or click to browse • JPG, PNG up to 10MB</p>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass-card p-4"
          >
            <div className="flex items-start gap-4">
              <div className="relative w-32 h-32 rounded-xl overflow-hidden border border-white/10 flex-shrink-0">
                <img src={preview} alt="Scan preview" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  {uploadProgress === 100 ? (
                    <FileCheck className="w-4 h-4 text-risk-low" />
                  ) : (
                    <Image className="w-4 h-4 text-electric" />
                  )}
                  <p className="text-white font-medium truncate">{file?.name}</p>
                </div>
                <p className="text-white/40 text-sm mb-3">
                  {(file?.size / 1024 / 1024).toFixed(2)} MB
                </p>

                {uploading && (
                  <div className="w-full bg-white/10 rounded-full h-2 mb-3">
                    <motion.div
                      className="bg-electric h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${uploadProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                )}

                <div className="flex gap-2">
                  {uploadProgress < 100 && (
                    <button
                      onClick={handleUpload}
                      disabled={uploading || disabled}
                      className="btn-primary text-sm py-2 px-4"
                    >
                      {uploading ? 'Uploading...' : 'Upload Scan'}
                    </button>
                  )}
                  <button
                    onClick={removeFile}
                    disabled={uploading}
                    className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
