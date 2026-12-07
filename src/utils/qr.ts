import QRCode from 'qrcode'
import { MACHINE_GUIDES } from '../data/exercises'
import { MachineGuide } from '../types'

export function buildMachineQrPayload(machine: MachineGuide): string {
  return `gymstart://machine/${machine.id}`
}

/**
 * Safely resolves a scanned QR string or manual machine ID against known local MachineGuide entries.
 * Rejects arbitrary external URLs or unknown payloads.
 */
export function parseSafeMachineInput(raw: string): MachineGuide | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  const normalized = trimmed.toLowerCase()

  // Match gymstart://machine/<id>
  const schemeMatch = normalized.match(/^gymstart:\/\/machine\/([a-z0-9-]+)$/)
  if (schemeMatch) {
    return MACHINE_GUIDES.find(m => m.id === schemeMatch[1]) ?? null
  }

  // Match safe machine code like GS-MACH-01
  const codeMatch = trimmed.toUpperCase().match(/^(GS-MACH-\d{2})$/)
  if (codeMatch) {
    return MACHINE_GUIDES.find(m => m.qrId === codeMatch[1]) ?? null
  }

  // Match direct machine ID or exact title
  return (
    MACHINE_GUIDES.find(
      m => m.id === normalized || m.title.toLowerCase() === normalized,
    ) ?? null
  )
}

export async function generateQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    width: 220,
    margin: 2,
    color: {
      dark: '#243328',
      light: '#ffffff',
    },
  })
}
