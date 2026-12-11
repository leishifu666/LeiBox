import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, FileEditIcon } from '@hugeicons/core-free-icons'
import { useState } from 'react'

import { GlassButton } from '@/components/liquid-glass'
import { createAlertDialogController, GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'

const COLS = 13
const ROWS = 7

/** 1 around the middle of the grid, falling to 0 at its edge. */
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}

const SAID = { save: 'Saved and closed', discard: 'Closed without saving' } as const

// Three answers, so they stack: the main one (Save) on top, Cancel at the bottom, and between
// them the one that throws the changes away. Closing was what the visitor chose, not losing
// their work, so that answer is the destructive one: red words, never the main action.
// They are written in the order of a row, Cancel first; the footer turns them over as it stacks.
// The answer comes back as the `returnValue` of the controller's Promise.
// Behind the button, only the Press demo's fine grid on the page's own colour, centred on it:
// plain DOM, every cell draws its own top and left line, fainter towards the edge.
export default function Demo() {
  const [close] = useState(() => createAlertDialogController())
  const [said, setSaid] = useState<keyof typeof SAID | null>(null)
  const ask = async () => {
    const { returnValue } = await close.open()
    if (returnValue === 'save' || returnValue === 'discard') setSaid(returnValue)
  }
  return (
    <div className="relative isolate flex h-[22rem] w-full max-w-xl items-center justify-center">
      <div aria-hidden className="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <span key={i} className="relative size-10" style={{ opacity: fade(i % COLS, Math.floor(i / COLS)) }}>
            <span className="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
            <span className="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
          </span>
        ))}
      </div>
      {said ? (
        <GlassButton size="lg" icon={<HugeiconsIcon icon={FileEditIcon} />} iconPosition="start" onClick={() => setSaid(null)}>
          {SAID[said]}
        </GlassButton>
      ) : (
        <GlassButton size="lg" icon={<HugeiconsIcon icon={Cancel01Icon} />} iconPosition="start" onClick={() => void ask()}>
          Close Draft
        </GlassButton>
      )}
      <GlassDialog alert controller={close}>
        <GlassDialogContent>
          <GlassDialogTitle>Save the changes to “Spring launch”?</GlassDialogTitle>
          <GlassDialogDescription>If you don’t, they will be lost.</GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose>Cancel</GlassDialogClose>
            <GlassDialogClose variant="destructive" value="discard">
              Don’t Save
            </GlassDialogClose>
            <GlassDialogClose variant="solid" value="save">
              Save
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </div>
  )
}
