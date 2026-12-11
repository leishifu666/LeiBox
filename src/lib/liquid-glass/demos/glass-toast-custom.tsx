import { HugeiconsIcon } from '@hugeicons/react'
import { Mail01Icon } from '@hugeicons/core-free-icons'
import { useEffect, useRef, useState } from 'react'

import { GlassButton } from '@/components/liquid-glass'
import { createToaster, GlassToast, GlassToastAction, GlassToastDescription, GlassToastTitle, GlassToaster } from '@/components/liquid-glass/glass-toast'

type Sender = { initials: string; color: string }

const COLS = 13
const ROWS = 7

/** 1 around the middle of the grid, falling to 0 at its edge. */
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}

const MESSAGES = [
  { title: 'Hollis Grant', description: 'Can you review the draft before noon?', data: { initials: 'HG', color: '#2563eb' } },
  { title: 'Inès Moreau', description: 'The invoice went out this morning.', data: { initials: 'IM', color: '#db2777' } },
  { title: 'Tomás Rey', description: 'Lunch at one? The usual place.', data: { initials: 'TR', color: '#059669' } },
]

// A toast of your own: the toaster's children render each toast, and whatever else it needs
// comes in `data`. Here every message carries its sender, drawn as a disc of flat colour before
// the text, and the stack stands at the bottom of the screen, in the middle: the page leans in
// towards it there. Swipe a message down to dismiss it.
// Behind the button, only the Press demo's fine grid on the page's own colour, centred on it:
// plain DOM, every cell draws its own top and left line, fainter towards the edge.
export default function Demo() {
  const [toast] = useState(() => createToaster({ duration: 8000 }))
  const [replied, setReplied] = useState('')
  const count = useRef(0)
  // The toasts leave with the demo.
  useEffect(() => () => void toast.dismiss(), [toast])
  const receive = () => {
    const message = MESSAGES[count.current++ % MESSAGES.length]
    toast({ ...message, action: { label: 'Reply', onAction: () => setReplied(message.title) } })
  }
  return (
    <div className="relative isolate flex h-[22rem] w-full max-w-xl flex-col items-center justify-center gap-4">
      <div aria-hidden className="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <span key={i} className="relative size-10" style={{ opacity: fade(i % COLS, Math.floor(i / COLS)) }}>
            <span className="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
            <span className="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
          </span>
        ))}
      </div>
      <GlassButton size="lg" icon={<HugeiconsIcon icon={Mail01Icon} />} iconPosition="start" onClick={receive}>
        New message
      </GlassButton>
      <p aria-live="polite" className="h-5 text-sm text-neutral-500 dark:text-neutral-400">
        {replied && `Replying to ${replied}`}
      </p>
      <GlassToaster toaster={toast} side="bottom" align="center" aria-label="Messages">
        {(item) => {
          const sender = item.data as Sender
          return (
            <GlassToast
              icon={
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white" style={{ background: sender.color }}>
                  {sender.initials}
                </span>
              }
            >
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <GlassToastTitle />
                <GlassToastDescription />
              </div>
              <GlassToastAction />
            </GlassToast>
          )
        }}
      </GlassToaster>
    </div>
  )
}
