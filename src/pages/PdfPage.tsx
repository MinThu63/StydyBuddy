import { useState, useCallback } from 'react'
import NoteEditor from '../components/NoteEditor'

interface Props {
  notes: string
  onNotesChange: (val: string) => void
}

export default function PdfPage({ notes, onNotesChange }: Props) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [fileName, setFileName] = useState('')

  const handleFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type === 'application/pdf') {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl)
      setPdfUrl(URL.createObjectURL(file))
      setFileName(file.name)
    }
  }, [pdfUrl])

  return (
    <div className="flex flex-col gap-4 h-full">
      <h2 className="text-2xl font-bold">📄 PDF + Notes</h2>

      <label className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed
        border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer
        hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors">
        <div className="text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {fileName || 'Click to upload a PDF file'}
          </p>
        </div>
        <input type="file" accept=".pdf" onChange={handleFile} className="hidden" aria-label="Upload PDF" />
      </label>

      {pdfUrl ? (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 flex-1 min-h-0">
          <div className="lg:col-span-3 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
            <iframe
              src={pdfUrl}
              title="PDF viewer"
              className="w-full h-[600px] lg:h-full"
            />
          </div>
          <div className="lg:col-span-2">
            <NoteEditor
              value={notes}
              onChange={onNotesChange}
              placeholder="Take notes on the PDF..."
              filename="pdf_notes.txt"
              height="h-[400px] lg:h-[600px]"
            />
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-500">
          Upload a PDF to start studying.
        </div>
      )}
    </div>
  )
}
