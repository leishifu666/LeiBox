import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { GlassThemeToggle } from '@/components/liquid-glass/glass-theme-toggle'

const subscribe = (notify: () => void) => {
  const observer = new MutationObserver(notify)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] })
  return () => observer.disconnect()
}
const read = () => document.documentElement.classList.contains('dark') || document.documentElement.dataset.theme === 'dark'

// A plain React example. A theme provider can supply theme and onThemeChange instead.
export default function Demo() {
  const dark = useSyncExternalStore(subscribe, read, () => false)
  return <div className="flex flex-col items-center gap-8 text-center">
    <div>
      <p className="text-3xl font-semibold tracking-tight">{dark ? 'Night falls.' : 'Let the light in.'}</p>
      <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">A new theme, behind a wave of colour.</p>
    </div>
    <GlassThemeToggle theme={dark ? 'dark' : 'light'} className="size-14 border border-current/10 [&_svg]:size-6"
      onThemeChange={next => flushSync(() => {
        const root = document.documentElement
        root.classList.toggle('dark', next === 'dark')
        root.dataset.theme = next
        root.style.colorScheme = next
      })} />
  </div>
}
