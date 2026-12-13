import type { CharacterKind } from "@little-us/shared";
import { Character } from "@/components/character/character";
import type { CharacterState } from "@/lib/characters";
import { Eyebrow } from "@/components/ui/card";

/** Honest, designed placeholder for sections that land in a later phase. */
export function Soon({ eyebrow, title, text, kind, state, phase, items }: {
  eyebrow: string; title: React.ReactNode; text: string; kind: CharacterKind; state: CharacterState; phase: string; items: string[];
}) {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-1 font-display text-[40px] leading-[1.05] tracking-tight">{title}</h1>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-2">{text}</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {items.map((i) => <li key={i} className="rounded-full bg-surface px-3.5 py-1.5 text-[13px] font-semibold text-ink-2 shadow-soft">{i}</li>)}
        </ul>
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-bg-2 px-4 py-2 text-[12.5px] font-semibold text-ink-2">
          <span className="size-1.5 rounded-full bg-rose" />Being built · {phase}
        </p>
      </div>
      <div className="grid aspect-square max-h-[460px] place-items-center rounded-[44px] bg-bg-2">
        <Character kind={kind} state={state} size={300} />
      </div>
    </div>
  );
}
