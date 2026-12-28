import {
  ArrowLeft, ArrowRight, ArrowUp, AudioLines, ChevronDown, ChevronLeft, ChevronRight,
  Command, Ellipsis, FileCode2, Folder, Globe, ListFilter, LoaderCircle, Mic, Monitor,
  PanelLeft, PanelRight, Plus, RotateCw, Search, Square, SquareArrowOutUpRight, SquarePen, UserRound, Zap,
} from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { useLanguage } from "@/components/common/language-provider";
import Deadwax from "@/lib/Deadwax/Deadwax";
import { deadwaxRecords } from "@/lib/Deadwax/demoRecords";
import { CountryMenu } from "@/lib/motion-core/country-menu/country-menu";
import styles from "./agent-handoff.module.css";

export type Agent = "codex" | "claude";
export type HandoffStep = "dock" | "compose" | "paste" | "working" | "ready" | "result" | "closing";
type Props = { agent: Agent; step: HandoffStep; prompt: string; name: string; fileName: string };

// The shelf wraps from the center. Place both local sleeves first so the
// target spine stays in view even in the narrowest portrait preview.
const covers = {
  IGOR: "/assets/components/spider-music/igor.webp",
  "Flower Boy": "/assets/components/spider-music/flower-boy.webp",
};
const records = [
  ...Object.entries(covers).map(([title, cover]) => ({ ...deadwaxRecords.find(record => record.title === title)!, cover })),
  ...deadwaxRecords.filter(record => !(record.title in covers)),
];

export function TourShelf() {
  const frame = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const host = frame.current!;
    // Keep the full-size 3D scene in landscape and its stacked layout in portrait.
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      if (!width || !height) return;
      const scale = Math.min(1, height / 740, width / (width < 550 ? 440 : 1280));
      host.style.setProperty("--shelf-scale", String(scale));
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, []);
  return (
    <div className={styles.shelf} ref={frame}>
      <Deadwax records={records} showPlayer={false} />
    </div>
  );
}

function Sidebar({ agent, sent, name }: { agent: Agent; sent: boolean; name: string }) {
  const { t } = useLanguage();
  const codex = agent === "codex";
  return (
    <div className={styles.sidebar}>
      <div className={styles.bar}>
        <span className={styles.lights} /><PanelLeft /><ChevronLeft className={styles.push} /><ChevronRight />
      </div>
      {codex ? (
        <>
          <div className={styles.brand}>Codex <ChevronDown /><ListFilter className={styles.push} /><Search /></div>
          {["New chat", "Dot", "Space", "Plugins", "Code Review", "More"].map((row, i) => (
            <div key={row} className={styles.row} data-active={i === 0 && !sent || undefined}>
              {i === 0 && sent ? <SquarePen /> : <i className={styles.glyph} style={{ backgroundPosition: `-58px -${114 + i * 31}px` }} />}
              {t(row)}
            </div>
          ))}
          <div className={styles.label}>{t("Pinned")}<ChevronRight /></div>
          <div className={styles.label}>{t("Projects")}<ChevronDown /></div>
          <div className={styles.row}><Folder />leibox</div>
        </>
      ) : (
        <>
          <div className={styles.modes}>{t("Chat")} <span>Cowork</span><b>Code</b></div>
          <div className={styles.row} data-active={!sent || undefined}><SquarePen />{t("New session")}</div>
          <div className={styles.row}><Search />{t("Search")}</div>
        </>
      )}
      <div className={styles.label}>{t("Recents")}<ChevronDown /></div>
      {sent && <div className={styles.row} data-active>{t(name)}</div>}
      {["Review landing layout", "Add navigation", "Check mobile spacing"].map(label => (
        <div className={styles.row} key={label}>{t(label)}</div>
      ))}
      <div className={styles.account}><UserRound />{t("Account")}</div>
    </div>
  );
}

function Workspace({ agent, step, prompt, name, fileName }: Props) {
  const { t } = useLanguage();
  const codex = agent === "codex";
  const pasted = step === "paste";
  const sent = step === "working" || step === "ready";
  const working = step === "working";
  const project = <span className={styles.project}><Folder />leibox <ChevronDown /></span>;
  return (
    <div className={styles.window} data-ad-app={agent} data-sent={sent || undefined}>
      <Sidebar agent={agent} sent={sent} name={name} />
      <div className={styles.workspace}>
        <div className={styles.toolbar}>
          <span className={styles.compact}><span className={styles.lights} />{codex ? "Codex" : "Claude Code"}</span>
          {sent && <span>{t(name)}</span>}
          <PanelRight className={styles.push} />
        </div>
        {!sent ? (
          <div className={styles.welcome}>
            {codex ? <i className={styles.codexMark} /> : <i className={styles.claudeMark} />}
            {t(codex ? "What should we build?" : "What would you like to build?")}
          </div>
        ) : (
          <div className={styles.thread}>
            <div className={styles.bubble}>{prompt}</div>
            {working ? (
              <div className={styles.progress}><LoaderCircle />{t("Creating")} {fileName}</div>
            ) : (
              <div className={styles.response}>
                {t(codex ? "The shelf is ready. Select a spine to pull out a record." : "The menu is ready. Switch languages to see the landmarks.")}
                <div className={styles.file}>
                  <FileCode2 />{fileName}
                  <span data-tour-preview>{t("Open preview")}<SquareArrowOutUpRight /></span>
                </div>
              </div>
            )}
          </div>
        )}
        <div className={styles.composer}>
          {codex && !sent && <div className={styles.context}>{project}</div>}
          <div className={styles.field}>
            <div data-tour-input className={styles.input}>
              {pasted ? <span data-pasted-prompt>{prompt}</span> : t(sent ? "Follow up" : codex ? "Do anything" : "Type / for commands")}
            </div>
            <div className={styles.actions}>
              <Plus /><span>{t(codex ? "Approve for me" : "Ask permissions")}</span>
              <span className={styles.push}>{codex ? <><Zap fill="currentColor" /> GPT-6.3 Astra <em>High</em></> : <>Sonnet <ChevronDown /></>}</span>
              <Mic />
              <span data-tour-send>{working ? <Square fill="currentColor" /> : pasted || !codex ? <ArrowUp /> : <AudioLines />}</span>
            </div>
          </div>
          {!codex && <div className={styles.environment}>{project}<Monitor />{t("Local")}<ChevronDown /></div>}
        </div>
        {pasted && <span className={styles.pasteKeys}><Command /> V</span>}
      </div>
    </div>
  );
}

function Result({ agent }: Pick<Props, "agent">) {
  return (
    <div className={styles.window} data-tour-result>
      <div className={styles.browser}>
        <span className={styles.lights} /><ArrowLeft /><ArrowRight /><RotateCw />
        <span className={styles.address}><Globe />localhost:5173</span>
        <Ellipsis className={styles.push} />
      </div>
      <div className={styles.output}>
        {agent === "codex" ? <TourShelf /> : <CountryMenu first="de" stay />}
      </div>
    </div>
  );
}

// All actions belong to the inert tour. Its only output is the running component.
export function AgentHandoff(props: Props) {
  const { agent, step } = props;
  return (
    <div className={styles.stage} data-stage={step}>
      {step !== "dock" && (step === "result" || step === "closing"
        ? <Result agent={agent} />
        : <Workspace {...props} />)}
    </div>
  );
}
