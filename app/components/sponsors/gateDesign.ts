// Coordinates run from hinge to seam and from sill to lintel.
type Line = [number, number][];
const lancet = (x: number, w: number): Line => [[x-w,.12],[x-w,.59],[x,.78],[x+w,.59],[x+w,.12]];
const lozenge = (x: number, y: number, w: number, h: number): Line => [[x-w,y],[x,y+h],[x+w,y],[x,y-h],[x-w,y]];
const chevron = (y: number): Line => [[.09,y+.12],[.52,y],[.93,y+.12]];
const fan = (top: number): Line[] => [.12,.37,.63,.89].map(x => [[.5,.22],[x,top]]);
const gates: { ribs: Line[]; metal: "silver" | "brass" | "iron"; duration: number; delay: number }[] = [
  { ribs: [lancet(.5,.35)], metal: "silver", duration: .34, delay: .015 },
  { ribs: [lozenge(.5,.44,.42,.34), lozenge(.5,.44,.28,.22)], metal: "brass", duration: .38, delay: .045 },
  { ribs: [lancet(.28,.17), lancet(.72,.17)], metal: "silver", duration: .35, delay: .06 },
  { ribs: [.22,.42,.62].map(chevron), metal: "brass", duration: .40, delay: .02 },
  { ribs: fan(.74), metal: "silver", duration: .36, delay: .04 },
  { ribs: [lozenge(.5,.29,.34,.20),lozenge(.5,.63,.34,.20)], metal: "brass", duration: .33, delay: .065 },
  { ribs: [lancet(.5,.38),lancet(.5,.22),chevron(.18)], metal: "silver", duration: .39, delay: .03 },
];
const throne = { ribs: [...fan(.81), lozenge(.5,.56,.39,.28),chevron(.13)], metal: "brass" as const, duration: .47, delay: .028 };
export const gateDesign = (index: number, final: boolean) => final ? throne : gates[index % gates.length];
export function hingeProgress(local: number, duration: number, delay = 0) {
  const t = Math.min(1, Math.max(0, (local - delay) / duration));
  return t * t * (3 - 2 * t);
}
