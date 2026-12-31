import React from 'react';
import { WidgetFrame } from './common.jsx';
import Starter from './Starter.jsx';
import { OhmTriangle, DcLoop, MeterWidget, RangePick, SpotLab, SequenceLab } from './MeterLab.jsx';
import { GaugeLab, WireHeat, VoltRun, BendLab, StripLab, MatchLab } from './WireLab.jsx';
import { TermStrip, WireNumbers, TorqueLab } from './TermLab.jsx';
import { FaultLoopLab, BondMap, X2Lab } from './BondLab.jsx';
import { OpBench, BlockStack, PilotBench } from './StationLab.jsx';
import { RelayBench, SocketMap, SuppressorLab } from './RelayLab.jsx';
import { PsuBench, PsuSizer, DcWireBench } from './PsuLab.jsx';
import { PlcBench, ScanBench, InputWireBench, SinkSourceBench, InputDiagBench } from './PlcInputLab.jsx';
import { SensorDetect, SensorWire, SensorDiag } from './SensorLab.jsx';
import { OutBench, OutWireBench, OutPowerBench, OutLoadBench, OutDiagBench } from './PlcOutputLab.jsx';
import { Flow, AcDc, Phases, Probes, Faults, SymbolPicker, SymbolGuide, Explorer, GroundLab, XfmrLab, ShortFuse, Checklist, StopCompare, RungLabWidget } from './Concepts.jsx';

// widget type -> component. The list of valid types lives in src/content/widgetTypes.js (kept in sync by a test).
export const WIDGETS = {
  sensordetect: SensorDetect, sensorwire: SensorWire, sensordiag: SensorDiag,
  flow: Flow, acdc: AcDc, phases: Phases, probes: Probes, faults: Faults, symbols: SymbolPicker, symbolguide: SymbolGuide, explorer: Explorer,
  powerpath: Starter, starter: Starter, ground: GroundLab, transformer: XfmrLab, shortfuse: ShortFuse, checklist: Checklist,
  stopcmp: StopCompare, rungs: RungLabWidget,
  triangle: OhmTriangle, dcloop: DcLoop, meter: MeterWidget, rangepick: RangePick, spot: SpotLab, sequence: SequenceLab,
  gauge: GaugeLab, wireheat: WireHeat, vrun: VoltRun, bend: BendLab, strip: StripLab, match: MatchLab,
  tstrip: TermStrip, wirenum: WireNumbers, torque: TorqueLab,
  faultloop: FaultLoopLab, bondmap: BondMap, x2bond: X2Lab,
  opbench: OpBench, blockstack: BlockStack, pilotbench: PilotBench,
  relaybench: RelayBench, socketmap: SocketMap, suppressor: SuppressorLab,
  psubench: PsuBench, psusizer: PsuSizer, dcwirebench: DcWireBench,
  plcbench: PlcBench, scanbench: ScanBench, inputwirebench: InputWireBench, sinksourcebench: SinkSourceBench, inputdiagbench: InputDiagBench,
  outbench: OutBench, outwirebench: OutWireBench, outpowerbench: OutPowerBench, outloadbench: OutLoadBench, outdiagbench: OutDiagBench,
};

export default function Widget({ w }) {
  const C = WIDGETS[w.type];
  if (!C) return <div className="wgt wgt-missing">Unknown widget "{w.type}"</div>;
  const cfg = w.type === 'starter' ? { ...w, control: true, parts: w.parts, controls: w.controls || ['disc', 'jam', 'reset', 'blow'] } : w;
  return <WidgetFrame w={w}><C w={cfg} /></WidgetFrame>;
}
