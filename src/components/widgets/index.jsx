import React from 'react';
import { WidgetFrame } from './common.jsx';
import Starter from './Starter.jsx';
import { OhmTriangle, DcLoop, MeterWidget, RangePick, SpotLab, SequenceLab } from './MeterLab.jsx';
import { Flow, AcDc, Phases, Probes, Faults, SymbolPicker, SymbolGuide, Explorer, GroundLab, XfmrLab, ShortFuse, Checklist, StopCompare, RungLabWidget } from './Concepts.jsx';

// widget type -> component. The list of valid types lives in src/content/widgetTypes.js (kept in sync by a test).
export const WIDGETS = {
  flow: Flow, acdc: AcDc, phases: Phases, probes: Probes, faults: Faults, symbols: SymbolPicker, symbolguide: SymbolGuide, explorer: Explorer,
  powerpath: Starter, starter: Starter, ground: GroundLab, transformer: XfmrLab, shortfuse: ShortFuse, checklist: Checklist,
  stopcmp: StopCompare, rungs: RungLabWidget,
  triangle: OhmTriangle, dcloop: DcLoop, meter: MeterWidget, rangepick: RangePick, spot: SpotLab, sequence: SequenceLab,
};

export default function Widget({ w }) {
  const C = WIDGETS[w.type];
  if (!C) return <div className="wgt wgt-missing">Unknown widget "{w.type}"</div>;
  const cfg = w.type === 'starter' ? { ...w, control: true, parts: w.parts, controls: w.controls || ['disc', 'jam', 'reset', 'blow'] } : w;
  return <WidgetFrame w={w}><C w={cfg} /></WidgetFrame>;
}
