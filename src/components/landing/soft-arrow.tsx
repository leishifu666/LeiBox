import styles from "./soft-arrow.module.css";

export function SoftArrow() {
  return (
    <span data-arrow-slot aria-hidden>
      <span data-soft-arrow className={`block size-8 shrink-0 pointer-events-none ${styles.arrow}`} />
    </span>
  );
}
