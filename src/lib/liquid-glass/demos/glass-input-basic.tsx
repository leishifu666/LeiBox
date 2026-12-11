import { Field, FieldLabel } from '@ui-sdk/react/field'
import { HugeiconsIcon } from '@hugeicons/react'
import { Mail01Icon } from '@hugeicons/core-free-icons'
import { useLayoutEffect, useRef, useState } from 'react'

import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassInput, GlassInputError } from '@/components/liquid-glass/glass-input'
import { followGlass } from '@/components/liquid-glass/glass-layer'

const COLS = 13
const ROWS = 7

/** 1 around the middle of the grid, falling to 0 at its edge. */
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}

// Press Subscribe with the field empty, or with "hollis": the Field shakes and the message rises
// in under it, then goes up and out two seconds later. The field has no clear button here
// (`clearable={false}`): Subscribe beside it is the one thing to press.
// On a phone the button goes under the field, in the middle and as wide as its word, and moves
// down out of the message's way while it shows (`onShownChange`); the glass is told it moves (`followGlass`).
// The button is tinted glass in Apple's system blue, the one colour on the page.
// Behind it, only the Press demo's fine grid on the page's own colour, centred on the field (it
// stays still while the Field shakes): plain DOM, every cell draws its own top and left line,
// fainter towards the edge.
const Grid = () => (
  <div aria-hidden className="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
    {Array.from({ length: COLS * ROWS }, (_, i) => (
      <span key={i} className="relative size-10" style={{ opacity: fade(i % COLS, Math.floor(i / COLS)) }}>
        <span className="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span className="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    ))}
  </div>
)

export default function Demo() {
  const [subscribed, setSubscribed] = useState('')
  // Which message's pill is showing: the button makes room while either is.
  const [missing, setMissing] = useState(false)
  const [mismatch, setMismatch] = useState(false)
  const room = missing || mismatch
  const slot = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (slot.current) followGlass(slot.current)
  }, [room])
  return (
    <div className="relative isolate flex h-[24rem] w-full max-w-xl items-center justify-center">
      {/* The field and its button on one row, the same height (both `lg`, 48 px) (one under the other on a phone). The
          label above the field and the message below it are placed off its edges, so the row is
          laid out by the two alone. */}
      <form
        className="flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-center"
        onSubmit={(event) => {
          event.preventDefault()
          setSubscribed(String(new FormData(event.currentTarget).get('email')))
        }}
      >
        <div className="relative min-w-0 sm:flex-1">
          <Grid />
          {/* Relative: the label and the message are placed off the Field, which is what shakes. */}
          <Field name="email" className="relative">
            <FieldLabel className="absolute bottom-full mb-2 px-4 text-sm font-medium text-neutral-900 dark:text-white">Email</FieldLabel>
            <GlassInput
              size="lg"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              clearable={false}
              start={<HugeiconsIcon icon={Mail01Icon} />}
              onValueChange={() => setSubscribed('')}
              className="w-full"
            />
            <div className="absolute inset-x-0 top-full mt-2">
              <GlassInputError match="valueMissing" onShownChange={setMissing}>
                Enter your email address.
              </GlassInputError>
              <GlassInputError match="typeMismatch" onShownChange={setMismatch}>
                Enter a valid email address.
              </GlassInputError>
            </div>
          </Field>
        </div>
        {/* Moved by a transform, so the field above it stays where it is: down by the message's
            height and its gaps (12 + 32 px) while one shows, on a phone only. */}
        <div
          ref={slot}
          className={`max-sm:self-center transition-transform duration-[250ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${room ? 'max-sm:translate-y-11' : ''}`}
        >
          <GlassButton type="submit" size="lg" material="tinted" className="bg-[#007AFF] text-white dark:bg-[#0A84FF]">
            {subscribed ? 'Subscribed' : 'Subscribe'}
          </GlassButton>
        </div>
      </form>
    </div>
  )
}
