import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import "./standalone-choice.css";

/** Standalone demos have no Next layout, translation provider or Tailwind utilities. */
export function StandaloneChoice({ label, options, index, onChange, align = "end" }: {
  label: string;
  options: string[];
  index: number;
  onChange: (index: number) => void;
  align?: "start" | "end";
}) {
  if (options.length < 2) return null;
  return (
    <Select<number> value={index} onValueChange={next => { if (next !== null) onChange(next); }}>
      <SelectTrigger className="standalone-choice" aria-label={label}>
        <SelectValue>{options[index]}</SelectValue>
      </SelectTrigger>
      <SelectContent className="standalone-options" align={align}>
        {options.map((name, i) => <SelectItem key={name} value={i}>{name}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
