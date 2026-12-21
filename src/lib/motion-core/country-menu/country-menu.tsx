"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Globe, moveIcons } from "./icons";
import { Land } from "./land";
import { LANGS, LANG_NAMES, LANG_TAGS, WORDS, type Lang } from "./words";
import styles from "./country-menu.module.css";

const stroke = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const bars = (n: number) => <svg width={n * 4.5 - 2} height="12" viewBox={`0 0 ${n * 4.5 - 2} 12`} fill="currentColor" aria-hidden="true">{Array.from({ length: n }, (_, i) => <rect key={i} data-move="bar" x={i * 4.5} width="2.5" height="12" rx=".6" />)}</svg>;

/** Tells `tell` how wide a thing is, now and whenever that changes: in a popup still shut everything is 0 wide at first. */
function measure(node: HTMLElement | null | undefined, tell: (width: number) => void) {
  if (!node) return;
  const read = () => { if (node.offsetWidth) tell(node.offsetWidth); }, watch = new ResizeObserver(read);
  read(); watch.observe(node);
  return () => watch.disconnect();
}

/**
 * A word that changes letter by letter: the old letters lift away in a blur while the new ones rise in under them, one
 * after another. `late` holds a row back so the change runs through the menu from the Language row. With `fit` the
 * word's box takes the new width smoothly; without it nothing around it moves.
 */
function Word({ text, lang, late = 0, fit = false }: { text: string; lang: Lang; late?: number; fit?: boolean }) {
  const [words, setWords] = useState([{ id: 0, text, lang }]), last = words[words.length - 1];
  if (last.text !== text) setWords([...words, { id: last.id + 1, text, lang }]);
  const box = useRef<HTMLSpanElement>(null), [width, setWidth] = useState<number>();
  useEffect(() => {
    if (words.length < 2) return;
    const timer = setTimeout(() => setWords(all => all.filter(word => word.id >= last.id)), 900);
    return () => clearTimeout(timer);
  }, [words.length, last.id]);
  useLayoutEffect(() => (fit ? measure(box.current?.lastElementChild as HTMLElement | null, setWidth) : undefined), [fit, last.id]);
  return (
    <span ref={box} className={styles.word} style={{ width, "--late": `${late}ms` } as CSSProperties}>
      <span className={styles.said}>{text}</span>
      {words.map(word => (
        <span key={word.id} className={styles.letters} lang={LANG_TAGS[word.lang]} data-out={word !== last || undefined} data-new={word.id > 0 || undefined} aria-hidden="true">
          {[...word.text].map((letter, i) => <span key={i} style={{ "--i": i } as CSSProperties}>{letter}</span>)}
        </span>
      ))}
    </span>
  );
}

/**
 * The language in use as a small gray pill that is also the list it opens: pressed, the same pill grows over the menu
 * and the other names come into view above and below its own; choosing one shuts it round that name.
 */
const ROW = 32, PAD = 4;
function LangReel({ lang, label, turn, onOver, onPick }: { lang: Lang; label: string; turn: number; onOver: (lang: Lang | null) => void; onPick: (lang: Lang) => void }) {
  const [open, setOpen] = useState(false), at = LANGS.indexOf(lang), [over, setOver] = useState(at), [wide, setWide] = useState(66);
  const id = useId(), root = useRef<HTMLSpanElement>(null), names = useRef<(HTMLSpanElement | null)[]>([]);
  useLayoutEffect(() => measure(names.current[at], width => setWide(width + 40)), [at]);
  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => { if (root.current && !event.composedPath().includes(root.current)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  const eyed = open && over !== at ? LANGS[over] : null;
  useEffect(() => { onOver(eyed); }, [eyed, onOver]);
  const pick = (index: number) => { setOpen(false); setOver(index); if (index !== at) onPick(LANGS[index]); };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") { setOpen(false); return; }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); if (!open) { setOver(at); setOpen(true); } else setOver((over + (event.key === "ArrowDown" ? 1 : -1) + LANGS.length) % LANGS.length); }
    else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); if (open) pick(over); else { setOver(at); setOpen(true); } }
    else if (event.key === "Tab") setOpen(false);
  };
  const height = open ? LANGS.length * ROW + PAD * 2 : 28, shift = open ? 0 : 14 - (at * ROW + ROW / 2 + PAD);
  return (
    <span ref={root} className={styles.reel} data-open={open || undefined} onBlur={() => setOpen(false)} style={{ width: open ? 148 : wide, height }}
      role="combobox" tabIndex={0} aria-label={label} aria-expanded={open} aria-haspopup="listbox" aria-controls={id} aria-activedescendant={open ? `${id}-${LANGS[over]}` : undefined}
      onKeyDown={onKeyDown} onClick={() => { if (!open) { root.current?.focus({ preventScroll: true }); setOver(at); setOpen(true); } }}>
      <span id={id} role="listbox" aria-label={label} className={styles.names} style={{ transform: `translateY(${shift}px)` }}>
        <span className={styles.over} aria-hidden="true" style={{ transform: `translateY(${over * ROW}px)` }} />
        {LANGS.map((code, i) => (
          <span key={code} id={`${id}-${code}`} data-lang={code} role="option" aria-selected={i === at} lang={LANG_TAGS[code]} className={styles.name} data-on={i === at || undefined}
            onPointerDown={event => { if (open) { event.preventDefault(); setOver(i); } }} onPointerMove={() => { if (open && over !== i) setOver(i); }} onClick={event => { if (open) { event.stopPropagation(); pick(i); } }}>
            <span ref={node => { names.current[i] = node; }}>{LANG_NAMES[code]}</span>
            <svg {...stroke} width="16" height="16" strokeWidth={2}><path d="m5 12.5 4.5 4.500L19 7.500" /></svg>
          </span>
        ))}
      </span>
      <Globe turn={turn} className={styles.globe} />
    </span>
  );
}

/**
 * A site's menu whose language brings its country: every word turns letter by letter, and that country stands up in the
 * menu's white space for two seconds before the menu is plain again. Nothing of a country is loaded until its name is
 * pointed at. `dark` is what it stands on; its own Theme switch changes the menu alone. `eager` loads every country at
 * the start and `stay` keeps the first one up, for filming and stills.
 */
type MenuProps = {
  first?: Lang;
  dark?: boolean;
  eager?: boolean;
  stay?: boolean;
  preview?: boolean;
  reducedMotion?: boolean;
  onReady?: () => void;
  onLanguageChange?: (lang: Lang) => void;
  onColumnsChange?: (count: 2 | 3) => void;
  onThemeChange?: (dark: boolean) => void;
  onAction?: (action: "mcp" | "feedback" | "follow") => void;
};

export function CountryMenu({
  first = "en", dark = false, eager = false, stay = false, preview = false, reducedMotion = false,
  onReady, onLanguageChange, onColumnsChange, onThemeChange, onAction,
}: MenuProps) {
  const [lang, setLang] = useState<Lang>(first), [columns, setColumns] = useState(3), [night, setNight] = useState(dark), [turn, setTurn] = useState(0), [soon, setSoon] = useState<Lang | null>(null);
  const card = useRef<HTMLDivElement>(null), whole = useRef<HTMLDivElement>(null);
  const pick = (next: Lang) => { setLang(next); setTurn(turn + 1); onLanguageChange?.(next); };
  useEffect(() => {
    if (!preview || reducedMotion) return;
    const timer = window.setInterval(() => {
      setLang(current => LANGS[(LANGS.indexOf(current) + 1) % LANGS.length]);
      setTurn(value => value + 1);
    }, 2700);
    return () => window.clearInterval(timer);
  }, [preview, reducedMotion]);
  // The card gives under the choice and springs back; its rows lift one after another, the nearest to the pill first.
  useEffect(() => {
    const menu = card.current; if (!turn || !menu || reducedMotion) return;
    const moves = [menu.animate([{ transform: "none" }, { transform: "scale(.982)", offset: .28 }, { transform: "scale(1.005)", offset: .66 }, { transform: "none" }], { duration: 720, easing: "ease-in-out" })];
    [...menu.querySelectorAll<HTMLElement>("[data-row]")].reverse().forEach((row, i) => moves.push(row.animate([{ transform: "none" }, { transform: "translateY(-3px)", offset: .38 }, { transform: "none" }], { duration: 560, delay: 60 + i * 45, easing: "ease-in-out" })));
    if (whole.current) moves.push(...moveIcons(whole.current));
    return () => moves.forEach(move => move.cancel());
  }, [turn, reducedMotion]);
  const say = (key: keyof typeof WORDS) => WORDS[key][lang];

  const row = (id: "mcp" | "feedback" | "follow", icon: ReactNode, text: ReactNode) => <button type="button" className={styles.item} data-row onClick={() => onAction?.(id)}>{icon}{text}</button>;
  return (
    <div ref={whole} className={styles.set} data-dark={dark || undefined} data-country-menu>
      <div className={styles.head}>
        <span className={styles.link}><Word text={say("pricing")} lang={lang} late={150} fit /></span>
        <span className={styles.login}><Word text={say("login")} lang={lang} late={170} fit /></span>
        <span className={styles.trigger}><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path data-move="line" d="M3.500 7.250h13" /><path data-move="line" d="M3.500 12.750h13" /></svg></span>
      </div>
      <div className={styles.hang}>
        <div ref={card} className={styles.menu} data-dark={night || undefined}>
          <Land reduced={reducedMotion} lang={lang} turn={turn} soon={soon} eager={eager} stay={stay} onReady={onReady} />
          {row("mcp", <svg {...stroke}><circle data-move="ring" cx="12" cy="12" r="9" strokeDasharray="57 0" /><path data-move="star" d="M12 7.5c.4 2.6 1.900 4.100 4.500 4.500-2.600.4-4.100 1.900-4.500 4.500-.4-2.600-1.900-4.100-4.500-4.500 2.600-.4 4.100-1.900 4.500-4.500Z" /></svg>, <span>MCP</span>)}
          {row("feedback", <svg {...stroke} data-move="bubble"><path d="M4 5.5h16v10H9l-5 4z" />{[8.4, 12, 15.6].map(x => <circle key={x} data-move="dot" cx={x} cy="10.5" r="1.15" fill="currentColor" stroke="none" opacity="0" />)}</svg>, <Word text={say("feedback")} lang={lang} late={110} />)}
          {row("follow", <span className={styles.mark} data-move="x"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" /></svg></span>, <Word text={say("follow")} lang={lang} late={85} />)}
          <div className={styles.rule} />
          <div className={styles.setting} data-row>
            <Word text={say("theme")} lang={lang} late={60} />
            <span className={`${styles.seg} ${styles.theme}`} role="group" aria-label={say("theme")}>
              <span className={styles.thumb} aria-hidden="true" />
              <button type="button" aria-label="Light" data-mode="light" aria-pressed={!night} onClick={() => { setNight(false); if (night) onThemeChange?.(false); }}><svg {...stroke} width="16" height="16"><circle cx="12" cy="12" r="4" /><path data-move="rays" d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400" /></svg></button>
              <button type="button" aria-label="Dark" data-mode="dark" aria-pressed={night} onClick={() => { setNight(true); if (!night) onThemeChange?.(true); }}><svg {...stroke} width="16" height="16" data-move="moon"><path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500Z" /></svg></button>
            </span>
          </div>
          <div className={styles.setting} data-row>
            <Word text={say("columns")} lang={lang} late={35} />
            <span className={styles.seg} role="group" aria-label={say("columns")}>
              <span className={styles.thumb} aria-hidden="true" style={{ transform: columns === 3 ? "translateX(100%)" : undefined }} />
              {([2, 3] as const).map(n => <button key={n} type="button" aria-label={String(n)} data-on={columns === n || undefined} aria-pressed={columns === n} onClick={() => { setColumns(n); if (columns !== n) onColumnsChange?.(n); }}>{bars(n)}</button>)}
            </span>
          </div>
          <div className={styles.setting} data-row>
            <Word text={say("language")} lang={lang} late={10} />
            <LangReel onOver={setSoon} lang={lang} turn={reducedMotion ? 0 : turn} label={say("language")} onPick={pick} />
          </div>
        </div>
      </div>
    </div>
  );
}
