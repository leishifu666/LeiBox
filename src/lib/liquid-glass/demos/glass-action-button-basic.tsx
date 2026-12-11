import { HugeiconsIcon } from '@hugeicons/react'
import { RotateCcwIcon } from '@hugeicons/core-free-icons'
import { useState } from 'react'

import { GlassActionButton } from '@/components/liquid-glass'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// The wave in blue: deep, vivid, light and pale, as `colors` reads them.
const BLUE = ['#0b3fb8', '#0a6cff', '#5aa9ff', '#d6e9ff']

// Press it: the arrow droplet melts into the button and stays merged.
// "Start over" changes `resetKey`: the droplet splits off again and the label morphs back.
// Each new label comes in letter by letter.
// `sweep` is for the one action that changes the whole screen: the page leans in towards the
// button while the deploy runs, and on the success the wave opens as a ring from the button
// (`from: 'center'`) with the kit's own settings, only its colours turned blue (`colors`).
// Give it `change` too to turn the page behind the wave; leave `sweep` out for an ordinary action.
export default function Demo() {
  const [run, setRun] = useState(0)
  return (
    <div className="flex flex-col items-center gap-6">
      <GlassActionButton
        resetKey={run}
        size="lg"
        material="tinted"
        className="bg-[#0a6cff] text-white"
        pendingLabel="Deploying"
        successLabel="Deployed"
        onAction={() => wait(1400)}
        sweep={{ from: 'center', colors: BLUE }}
      >
        Deploy to production
      </GlassActionButton>
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="flex cursor-pointer items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
      >
        <HugeiconsIcon icon={RotateCcwIcon} className="size-3.5" />
        Start over
      </button>
    </div>
  )
}
