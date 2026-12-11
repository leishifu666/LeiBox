import {
  GlassAccordion,
  GlassAccordionClose,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionList,
  GlassAccordionNext,
  GlassAccordionPrevious,
  GlassAccordionTrigger,
} from '@/components/liquid-glass/glass-accordion'

const COLS = 15
const ROWS = 13

/** 1 around the middle of the grid, falling to 0 at its edge. */
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}

const pillars = [
  { value: 'shahada', title: 'Shahada', text: 'The testimony that there is no god but Allah, and that Muhammad is His messenger.' },
  { value: 'salah', title: 'Salah', text: 'Five prayers a day, at dawn, noon, afternoon, sunset and night, facing the Kaaba.' },
  { value: 'zakat', title: 'Zakat', text: 'One fortieth of the savings held for a year, given to those in need.' },
  { value: 'sawm', title: 'Sawm', text: 'The fast of Ramadan: no food or drink from dawn until sunset, for a month.' },
  { value: 'hajj', title: 'Hajj', text: 'The pilgrimage to Mecca, once in a lifetime for those who are able to make it.' },
]

// Press a pill: it grows into a card with its text while the others make room. The arrows step
// from card to card without closing one; the cross, or Escape, hands the card back to its pill.
// Behind them, only the Press demo's fine grid on the page's own colour, centred on the list:
// plain DOM, every cell draws its own top and left line, fainter towards the edge.
export default function Demo() {
  return (
    <GlassAccordion className="flex h-[34rem] max-w-xl items-center gap-4 px-4 sm:gap-6">
      <div aria-hidden className="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(15,40px)]">
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <span key={i} className="relative size-10" style={{ opacity: fade(i % COLS, Math.floor(i / COLS)) }}>
            <span className="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
            <span className="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-5">
        <GlassAccordionPrevious aria-label="Previous pillar" />
        <GlassAccordionNext aria-label="Next pillar" />
      </div>
      <GlassAccordionList aria-label="The five pillars of Islam">
        {pillars.map((pillar) => (
          <GlassAccordionItem key={pillar.value} value={pillar.value}>
            <GlassAccordionTrigger>{pillar.title}</GlassAccordionTrigger>
            <GlassAccordionContent>
              <p>
                <span className="font-medium">{pillar.title}.</span> {pillar.text}
              </p>
            </GlassAccordionContent>
          </GlassAccordionItem>
        ))}
      </GlassAccordionList>
      <GlassAccordionClose aria-label="Close" className="absolute end-4 top-4" />
    </GlassAccordion>
  )
}
