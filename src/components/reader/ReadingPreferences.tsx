import { Focus, Minimize2 } from "lucide-react";
import type { ReadingPreferences as Preferences } from "@/lib/reading-preferences";
export default function ReadingPreferences({
  value,
  onChange,
}: {
  value: Preferences;
  onChange: (next: Partial<Preferences>) => void;
}) {
  return (
    <div className="reading-preferences" aria-label="Reading preferences">
      <div role="group" aria-label="Article text size">
        <span className="mono">TEXT SIZE</span>
        {([16, 18, 20] as const).map((size, index) => (
          <button
            type="button"
            key={size}
            aria-pressed={value.size === size}
            aria-label={`${["Small", "Default", "Large"][index]} article text`}
            onClick={() => onChange({ size })}
          >
            <span aria-hidden="true" style={{ fontSize: `${size}px` }}>
              A
            </span>
          </button>
        ))}
      </div>
      <button
        type="button"
        aria-pressed={value.focus}
        onClick={() => onChange({ focus: !value.focus })}
      >
        {value.focus ? <Minimize2 size={15} /> : <Focus size={15} />}{" "}
        {value.focus ? "Exit reading mode" : "Reading mode"}
      </button>
      {value.focus && <small className="mono">ESC TO EXIT</small>}
    </div>
  );
}
