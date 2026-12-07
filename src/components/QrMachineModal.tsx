import { useEffect, useRef, useState } from 'react'
import { Camera, Download, QrCode, ShieldCheck, X } from 'lucide-react'
import { MachineGuide } from '../types'
import { buildMachineQrPayload, generateQrDataUrl, parseSafeMachineInput } from '../utils/qr'

interface Props {
  machine: MachineGuide
  onSelectMachine: (machine: MachineGuide) => void
  onClose: () => void
}

export function QrMachineModal({ machine, onSelectMachine, onClose }: Props) {
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [manualInput, setManualInput] = useState('')
  const [scanError, setScanError] = useState('')
  const [scanning, setScanning] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const scanTimerRef = useRef<number | null>(null)

  const payload = buildMachineQrPayload(machine)

  useEffect(() => {
    let cancelled = false
    generateQrDataUrl(payload).then(url => {
      if (!cancelled) setQrDataUrl(url)
    })
    return () => {
      cancelled = true
    }
  }, [payload])

  function stopCameraScan() {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current)
      scanTimerRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    setScanning(false)
  }

  useEffect(() => {
    return () => {
      stopCameraScan()
    }
  }, [])

  function handleLookup() {
    const found = parseSafeMachineInput(manualInput)
    if (!found) {
      setScanError('Unknown or unsafe machine ID. Try e.g. GS-MACH-01 or gymstart://machine/chest-press.')
      return
    }
    setScanError('')
    onSelectMachine(found)
    onClose()
  }

  async function startCameraScan() {
    if (scanning) {
      stopCameraScan()
      return
    }
    setScanError('')
    const hasBarcodeDetector = 'BarcodeDetector' in window
    if (!navigator.mediaDevices?.getUserMedia || !hasBarcodeDetector) {
      setScanError('Camera QR scanning is not supported in this browser. Enter the machine code (e.g. GS-MACH-01) below.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      streamRef.current = stream
      setScanning(true)
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      // @ts-expect-error BarcodeDetector is a progressive browser API
      const detector = new window.BarcodeDetector({ formats: ['qr_code'] })
      scanTimerRef.current = window.setInterval(async () => {
        if (!videoRef.current || !streamRef.current) {
          window.clearInterval(scanTimerRef.current ?? undefined)
          scanTimerRef.current = null
          return
        }
        try {
          const codes = await detector.detect(videoRef.current)
          if (codes.length > 0 && codes[0].rawValue) {
            const matched = parseSafeMachineInput(codes[0].rawValue)
            if (matched) {
              window.clearInterval(scanTimerRef.current ?? undefined)
          scanTimerRef.current = null
              stream.getTracks().forEach(t => t.stop())
              setScanning(false)
              onSelectMachine(matched)
              onClose()
            } else {
              setScanError('QR code is not a valid GYMSTART machine link.')
            }
          }
        } catch {
          // Continue scanning
        }
      }, 500)
    } catch {
      setScanError('Camera access was denied or unavailable. Enter the machine ID manually below.')
      setScanning(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section className="profile-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-heading">
          <div>
            <span className="eyebrow">OFFLINE QR MACHINE SUPPORT</span>
            <h2>{machine.title} · {machine.qrId}</h2>
          </div>
          <button className="icon-button" aria-label="Close" onClick={onClose}>
            <X size={19} />
          </button>
        </div>

        <div className="qr-preview-box">
          {qrDataUrl && <img src={qrDataUrl} alt={`QR code for ${machine.title}`} width={180} height={180} />}
          <code>{payload}</code>
          {qrDataUrl && (
            <a
              className="button-subtle"
              href={qrDataUrl}
              download={`${machine.qrId}-${machine.id}.png`}
            >
              <Download size={14} /> Download QR PNG
            </a>
          )}
        </div>

        <div className="qr-lookup-box">
          <label>
            Scan or enter a GYMSTART machine ID
            <div className="session-add-row">
              <input
                value={manualInput}
                onChange={e => setManualInput(e.target.value)}
                placeholder="GS-MACH-02 or gymstart://machine/lat-pulldown"
              />
              <button className="button-primary" onClick={handleLookup}>
                <QrCode size={14} /> Open
              </button>
            </div>
          </label>
          <button className="button-subtle" onClick={startCameraScan}>
            <Camera size={14} /> {scanning ? 'Scanning camera...' : 'Scan with camera'}
          </button>
          {scanning && <video ref={videoRef} className="qr-video" muted playsInline />}
          {scanError && <p className="qr-error">{scanError}</p>}
        </div>

        <div className="recovery-note">
          <ShieldCheck size={16} />
          <span>
            Only verified local <code>gymstart://machine/</code> links and <code>GS-MACH-XX</code> codes are accepted—external URLs are blocked.
          </span>
        </div>
      </section>
    </div>
  )
}
