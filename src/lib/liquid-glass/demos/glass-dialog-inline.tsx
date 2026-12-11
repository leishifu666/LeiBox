import { HugeiconsIcon } from '@hugeicons/react'
import { Link02Icon } from '@hugeicons/core-free-icons'
import { useState } from 'react'

import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle, GlassDialogTrigger } from '@/components/liquid-glass/glass-dialog'

const photos = ['#0a84ff', '#ff6b3d', '#ffd60a', '#30d158', '#bf5af2', '#ff375f', '#64d2ff', '#ff9f0a']

// An album in a frame of its own, as an app preview would be. `inline` keeps the dialog and its
// dim inside the frame (the nearest positioned box), and `modal="trap-focus"` leaves the page
// around it usable. The pane's rim bends the photos it covers: flat colour, plain DOM.
// (The frame clips instead of hiding its overflow: a box that hides it can still be scrolled,
// and focus moving to the button would scroll it by the few px its glass reaches past the edge.)
export default function Demo() {
  const [copied, setCopied] = useState(false)
  return (
    <div className="relative isolate flex h-[26rem] w-full max-w-xl items-end justify-center overflow-clip rounded-[28px] bg-white pb-8 text-neutral-900 dark:bg-neutral-900 dark:text-white">
      <div aria-hidden className="absolute inset-0 -z-10 flex flex-col p-5">
        <div className="flex items-baseline justify-between px-1 pb-4">
          <span className="text-lg font-semibold tracking-tight">Lisbon, May</span>
          <span className="text-sm opacity-60">8 photos</span>
        </div>
        <div className="grid flex-1 grid-cols-4 gap-3">
          {photos.map((colour) => (
            <span key={colour} className="rounded-2xl" style={{ background: colour }} />
          ))}
        </div>
      </div>
      <GlassDialog modal="trap-focus">
        <GlassDialogTrigger size="lg" icon={<HugeiconsIcon icon={Link02Icon} />} iconPosition="start">
          {copied ? 'Link copied' : 'Share album'}
        </GlassDialogTrigger>
        <GlassDialogContent inline>
          <GlassDialogTitle>Share This Album</GlassDialogTitle>
          <GlassDialogDescription>Anyone with the link can see all 8 photos. You can turn it off at any time.</GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose>Not Now</GlassDialogClose>
            <GlassDialogClose variant="solid" onClick={() => setCopied(true)}>
              Copy Link
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </div>
  )
}
