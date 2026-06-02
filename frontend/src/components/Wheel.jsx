import { useRef, useEffect, useCallback } from 'react'

const SEG_COLORS = [
  '#1a1a2e', '#0d1b2a', '#12111a', '#0f1923',
  '#1a1025', '#0a1628', '#171028', '#0d1520',
]
const NEON_COLORS = [
  '#7c3aed', '#06b6d4', '#10b981', '#f59e0b',
  '#3b82f6', '#ec4899', '#8b5cf6', '#14b8a6',
]

export function Wheel({ items, spinning, targetIndex, onSpinComplete }) {
  const canvasRef = useRef(null)
  const angleRef = useRef(0)
  const animRef = useRef(null)

  const draw = useCallback((angle) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const size = canvas.width
    const cx = size / 2
    const cy = size / 2
    const r = cx - 22

    ctx.clearRect(0, 0, size, size)

    if (items.length === 0) {
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, 2 * Math.PI)
      ctx.fillStyle = '#1e1e30'
      ctx.fill()
      ctx.strokeStyle = '#7c3aed44'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = '#475569'
      ctx.font = '13px "Space Grotesk"'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText("Ro'yxat bo'sh", cx, cy)
      return
    }

    const n = items.length
    const segAngle = (2 * Math.PI) / n

    items.forEach((item, i) => {
      const start = angle + i * segAngle
      const end = start + segAngle
      const mid = start + segAngle / 2
      const neonCol = NEON_COLORS[i % NEON_COLORS.length]

      // Fill
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, r, start, end)
      ctx.closePath()
      ctx.fillStyle = item.bombed ? '#200808' : SEG_COLORS[i % SEG_COLORS.length]
      ctx.fill()

      // Neon border
      ctx.shadowColor = item.bombed ? '#ef4444' : neonCol
      ctx.shadowBlur = 5
      ctx.strokeStyle = item.bombed ? '#ef444466' : neonCol + '66'
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.shadowBlur = 0

      // Label
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(mid)
      const fontSize = Math.max(9, Math.min(13, 100 / n))
      ctx.font = `700 ${fontSize}px "Space Grotesk", sans-serif`
      ctx.textAlign = 'right'
      ctx.textBaseline = 'middle'

      if (item.bombed) {
        ctx.shadowColor = '#ef4444'
        ctx.shadowBlur = 8
        ctx.fillStyle = '#ef4444'
        ctx.font = `${Math.max(12, fontSize + 2)}px sans-serif`
        ctx.fillText('💣', r - 14, 0)
      } else {
        const maxChars = Math.max(6, Math.floor((r - 18) / fontSize * 1.6))
        const label = item.label.length > maxChars
          ? item.label.slice(0, maxChars - 1) + '…'
          : item.label
        ctx.shadowColor = neonCol
        ctx.shadowBlur = 4
        ctx.fillStyle = '#f1f5f9'
        ctx.fillText(label, r - 14, 0)
      }
      ctx.shadowBlur = 0
      ctx.restore()
    })

    // Outer glow ring
    ctx.shadowColor = '#7c3aed'
    ctx.shadowBlur = 20
    ctx.strokeStyle = '#7c3aed'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, 2 * Math.PI)
    ctx.stroke()
    ctx.shadowBlur = 0

    // Separator lines
    items.forEach((_, i) => {
      const lineAngle = angle + i * segAngle
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + r * Math.cos(lineAngle), cy + r * Math.sin(lineAngle))
      ctx.strokeStyle = '#7c3aed33'
      ctx.lineWidth = 1
      ctx.stroke()
    })

    // Center hub
    ctx.beginPath()
    ctx.arc(cx, cy, 20, 0, 2 * Math.PI)
    ctx.fillStyle = '#080810'
    ctx.fill()
    ctx.shadowColor = '#7c3aed'
    ctx.shadowBlur = 10
    ctx.strokeStyle = '#7c3aed'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.shadowBlur = 0

    // Pointer triangle at top
    const pw = 11
    const ptop = cy - r - 4
    ctx.beginPath()
    ctx.moveTo(cx - pw, ptop - 16)
    ctx.lineTo(cx + pw, ptop - 16)
    ctx.lineTo(cx, ptop + 10)
    ctx.closePath()
    ctx.shadowColor = '#7c3aed'
    ctx.shadowBlur = 18
    ctx.fillStyle = '#7c3aed'
    ctx.fill()
    ctx.shadowBlur = 0
  }, [items])

  // Spin animation
  useEffect(() => {
    if (!spinning || targetIndex === null || items.length === 0) return

    const n = items.length
    const segAngle = (2 * Math.PI) / n
    // Desired final angle: segment center at top (-π/2)
    const targetFinal = -Math.PI / 2 - (targetIndex + 0.5) * segAngle
    const start = angleRef.current
    const minFinal = start + 5 * 2 * Math.PI
    const k = Math.ceil((minFinal - targetFinal) / (2 * Math.PI))
    const finalAngle = targetFinal + k * 2 * Math.PI
    const totalRot = finalAngle - start

    const duration = 4200 + Math.random() * 800
    const startTime = performance.now()

    const animate = (now) => {
      const t = Math.min((now - startTime) / duration, 1)
      // Ease out quart for realistic deceleration
      const eased = 1 - Math.pow(1 - t, 4)
      angleRef.current = start + totalRot * eased
      draw(angleRef.current)
      if (t < 1) {
        animRef.current = requestAnimationFrame(animate)
      } else {
        onSpinComplete()
      }
    }

    animRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animRef.current)
  }, [spinning, targetIndex, items.length])

  useEffect(() => {
    if (!spinning) draw(angleRef.current)
  }, [draw, spinning])

  return (
    <canvas
      ref={canvasRef}
      width={360}
      height={360}
      style={{ maxWidth: '100%', maxHeight: '100%' }}
    />
  )
}
