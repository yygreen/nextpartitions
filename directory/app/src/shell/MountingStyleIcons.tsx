type DiagramProps = { className?: string };

const CEILING_Y = 8;
const FLOOR_Y = 72;
const P1 = 14;
const P2 = 40;
const P3 = 66;
const PILASTER_W = 6;
const DOOR_INSET = 2;

function CeilingLine() {
  return <line x1="2" y1={CEILING_Y} x2="78" y2={CEILING_Y} strokeWidth={3} stroke="currentColor" strokeLinecap="round" />;
}
function FloorLine() {
  return <line x1="2" y1={FLOOR_Y} x2="78" y2={FLOOR_Y} strokeWidth={3} stroke="currentColor" strokeLinecap="round" />;
}

function Pilaster({ x, yTop, yBottom }: { x: number; yTop: number; yBottom: number }) {
  return <rect x={x - PILASTER_W / 2} y={yTop} width={PILASTER_W} height={yBottom - yTop} fill="currentColor" opacity={0.85} />;
}

function Door({ xLeft, xRight, yTop, yBottom }: { xLeft: number; xRight: number; yTop: number; yBottom: number }) {
  const x = xLeft + PILASTER_W / 2 + DOOR_INSET;
  const w = xRight - xLeft - PILASTER_W - DOOR_INSET * 2;
  return (
    <>
      <rect x={x} y={yTop} width={w} height={yBottom - yTop} fill="currentColor" opacity={0.35} stroke="currentColor" strokeWidth={1.5} />
      <circle cx={x + w - 3} cy={yTop + (yBottom - yTop) / 2} r={1} fill="currentColor" />
    </>
  );
}

export function OverheadBracedDiagram({ className }: DiagramProps) {
  const pTop = 22;
  const doorTop = 30;
  const doorBottom = 60;
  return (
    <svg viewBox="0 0 80 80" className={className}>
      <CeilingLine />
      <FloorLine />
      <rect x={P1 - PILASTER_W / 2} y={pTop - 4} width={P3 - P1 + PILASTER_W} height={4} fill="currentColor" />
      <Pilaster x={P1} yTop={pTop} yBottom={FLOOR_Y} />
      <Pilaster x={P2} yTop={pTop} yBottom={FLOOR_Y} />
      <Pilaster x={P3} yTop={pTop} yBottom={FLOOR_Y} />
      <Door xLeft={P1} xRight={P2} yTop={doorTop} yBottom={doorBottom} />
      <Door xLeft={P2} xRight={P3} yTop={doorTop} yBottom={doorBottom} />
    </svg>
  );
}

export function FloorMountedDiagram({ className }: DiagramProps) {
  const pTop = 22;
  const doorTop = 30;
  const doorBottom = 60;
  return (
    <svg viewBox="0 0 80 80" className={className}>
      <CeilingLine />
      <FloorLine />
      <Pilaster x={P1} yTop={pTop} yBottom={FLOOR_Y} />
      <Pilaster x={P2} yTop={pTop} yBottom={FLOOR_Y} />
      <Pilaster x={P3} yTop={pTop} yBottom={FLOOR_Y} />
      <Door xLeft={P1} xRight={P2} yTop={doorTop} yBottom={doorBottom} />
      <Door xLeft={P2} xRight={P3} yTop={doorTop} yBottom={doorBottom} />
    </svg>
  );
}

export function CeilingHungDiagram({ className }: DiagramProps) {
  const pBottom = 58;
  const doorTop = 16;
  const doorBottom = 50;
  return (
    <svg viewBox="0 0 80 80" className={className}>
      <CeilingLine />
      <FloorLine />
      <Pilaster x={P1} yTop={CEILING_Y} yBottom={pBottom} />
      <Pilaster x={P2} yTop={CEILING_Y} yBottom={pBottom} />
      <Pilaster x={P3} yTop={CEILING_Y} yBottom={pBottom} />
      <Door xLeft={P1} xRight={P2} yTop={doorTop} yBottom={doorBottom} />
      <Door xLeft={P2} xRight={P3} yTop={doorTop} yBottom={doorBottom} />
    </svg>
  );
}

export function FloorToCeilingDiagram({ className }: DiagramProps) {
  const doorTop = 18;
  const doorBottom = 60;
  return (
    <svg viewBox="0 0 80 80" className={className}>
      <CeilingLine />
      <FloorLine />
      <Pilaster x={P1} yTop={CEILING_Y} yBottom={FLOOR_Y} />
      <Pilaster x={P2} yTop={CEILING_Y} yBottom={FLOOR_Y} />
      <Pilaster x={P3} yTop={CEILING_Y} yBottom={FLOOR_Y} />
      <Door xLeft={P1} xRight={P2} yTop={doorTop} yBottom={doorBottom} />
      <Door xLeft={P2} xRight={P3} yTop={doorTop} yBottom={doorBottom} />
    </svg>
  );
}
