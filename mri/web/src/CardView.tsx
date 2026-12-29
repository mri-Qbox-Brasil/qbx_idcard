import { useEffect, useRef } from 'react'
import type { Card } from './nui'

const WIDTH = 1024
const FACE = 646
const BACK_TOP = 673

// The page the game draws on the card prop, scaled down: the preview is always the real thing.
export function CardView({ card, face, width }: { card?: Card; face: 'front' | 'back'; width: number }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const latest = useRef(card)
  latest.current = card
  const send = () => latest.current && frame.current?.contentWindow?.postMessage({ action: 'card', card: latest.current, photo: null }, '*')
  useEffect(() => {
    send()
  }, [card])

  const scale = width / WIDTH
  return (
    <div className="relative shrink-0 overflow-hidden rounded-lg" style={{ width, height: FACE * scale }}>
      <iframe
        ref={frame}
        src="../../web/card.html?id=0"
        onLoad={send}
        tabIndex={-1}
        title={face}
        className="pointer-events-none absolute left-0 top-0 border-0"
        style={{ width: WIDTH, height: 1346, transformOrigin: '0 0', transform: `scale(${scale}) translateY(${face === 'back' ? -BACK_TOP : 0}px)` }}
      />
    </div>
  )
}
