import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUp02Icon } from '@hugeicons/core-free-icons'
import { useState } from 'react'

import { GlassActionButton } from '@/components/liquid-glass'

// The wave's four colours, from the back of it to its front: deep, vivid, light, pale.
const GREEN = ['#009646', '#35ba00', '#8ceb5a', '#c4ff78']

const COLS = 13
const ROWS = 7

/** 1 around the middle of the grid, falling to 0 at its edge. */
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}

// Press it: the page leans in towards the button while the payment runs and is struck further in
// when it is done; the button lands its success (the glass swells and turns green, a check draws
// itself in) and a wave of colour opens from under it over the whole screen, with the next page
// behind it.
// The button is a GlassActionButton with `sweep`: its own action is the work the page waits on (a
// timer stands in for the request here) and `change` is what turns the page. It runs inside a
// view transition, so the new page has to be there when it returns: the button flushes the update.
// `from: 'center'` is a ring out of the button; leave it out for a wave from the top of the screen.
// `colors` makes the wave green, as the button turns: that green is the button's own class, read
// from its `data-state`. `icon` is the droplet's arrow, pointing up here.
// The button takes no second press until the turn is over: the sweep sees to that. Where nothing
// can play (reduced motion, no WebGL, no view transitions) the page just turns.
// Behind the button, only the Press demo's fine grid on the page's own colour, centred on it:
// plain DOM, every cell draws its own top and left line, fainter towards the edge.
export default function Demo() {
  const [paid, setPaid] = useState(false)
  // Changed to hand the button back: its droplet splits off again and the label morphs back.
  const [order, setOrder] = useState(0)
  return (
    <div className="relative isolate flex h-[22rem] w-full max-w-xl flex-col items-center justify-center gap-6 text-center">
      <div aria-hidden className="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <span key={i} className="relative size-10" style={{ opacity: fade(i % COLS, Math.floor(i / COLS)) }}>
            <span className="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
            <span className="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
          </span>
        ))}
      </div>
      {/* As tall above the button as below it, so the button stays in the middle of the grid. */}
      <p className="flex h-10 items-end text-4xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white">{paid ? 'Paid' : '$48.00'}</p>
      <GlassActionButton
        resetKey={order}
        size="lg"
        material="tinted"
        className="bg-neutral-900 text-white transition-colors duration-300 data-[state=success]:bg-[#30d158] data-[state=success]:text-neutral-950 dark:bg-white dark:text-neutral-900 dark:data-[state=success]:bg-[#30d158] dark:data-[state=success]:text-neutral-950"
        pendingLabel="Paying"
        successLabel="Paid"
        onAction={() => new Promise((done) => setTimeout(done, 600))}
        icon={<HugeiconsIcon icon={ArrowUp02Icon} strokeWidth={2} />}
        sweep={{ from: 'center', colors: GREEN, change: () => setPaid(true) }}
      >
        Pay now
      </GlassActionButton>
      <p className="h-10 text-sm text-neutral-600 dark:text-neutral-400">
        {paid ? (
          <button
            type="button"
            onClick={() => {
              setPaid(false)
              setOrder((n) => n + 1)
            }}
            className="cursor-pointer underline underline-offset-4 hover:text-neutral-900 dark:hover:text-white"
          >
            Back to the order
          </button>
        ) : (
          'Two tickets, Friday at 20:00'
        )}
      </p>
    </div>
  )
}
