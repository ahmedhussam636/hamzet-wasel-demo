// Turns what the upload widgets hold into a File the API can receive.
// Accepts a File/Blob, a FileUploadField value ({ name, file }), or a data: URL from the selfie camera.
export function toUploadFile(value, fallbackName = 'upload.jpg') {
  if (!value) return null
  if (value instanceof Blob) return value
  if (value.file instanceof Blob) return value.file
  const dataUrl = typeof value === 'string' ? value : value.preview
  if (typeof dataUrl === 'string' && dataUrl.startsWith('data:')) {
    const [head, b64] = dataUrl.split(',')
    const mime = /data:([^;]+)/.exec(head)?.[1] || 'application/octet-stream'
    const bin = atob(b64 || '')
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    return new File([bytes], (value && value.name) || fallbackName, { type: mime })
  }
  return null
}
