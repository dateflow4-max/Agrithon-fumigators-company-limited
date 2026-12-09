import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bug, FlaskConical, Sparkles, Stethoscope, Package } from 'lucide-react';
import { AgrithonLogo } from './AgrithonLogo';

interface OrbitalPhysicsStageProps {
  selectedService: string;
  onSelectService: (serviceId: string) => void;
  isMobile: boolean;
}

const ORBITAL_NODES = [
  { id: 'fumigation', label: 'Fumigation', icon: Bug },
  { id: 'soil-testing', label: 'Soil Lab', icon: FlaskConical },
  { id: 'cleaning-cesspool', label: 'Sanitation', icon: Sparkles },
  { id: 'veterinary', label: 'Veterinary', icon: Stethoscope },
  { id: 'agro-inputs', label: 'Agro Inputs', icon: Package },
];

type PhysicsPhase = 'dispersing' | 'snapping';

interface DynamicNodeState {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  vRot: number;
  bounces: number;
  phase: PhysicsPhase;
  phaseStartedAt: number;
}

/**
 * Builds an organic glossy Venom-like symbiote tendril polygon path tapering from a wide
 * root at the shield center, bowing fluidly, pinching in the middle, and flaring onto the node.
 */
function buildVenomTendrilShape(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  tick: number,
  seed: number
): { bodyPath: string; sheenPath: string; midBlob: { x: number; y: number; r: number } } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const px = -uy;
  const py = ux;

  // Organic slithering wave
  const waveA = Math.sin(tick * 0.16 + seed * 2.1) * Math.min(18, dist * 0.14);
  const waveB = Math.cos(tick * 0.12 + seed * 3.4) * Math.min(14, dist * 0.11);

  const rootHalf = 9.5;
  const pinchHalf = Math.max(2.2, 5.4 - dist * 0.015);
  const tipHalf = 8.2;

  const mid1X = x1 + dx * 0.34 + px * waveA;
  const mid1Y = y1 + dy * 0.34 + py * waveA;
  const mid2X = x1 + dx * 0.72 + px * waveB;
  const mid2Y = y1 + dy * 0.72 + py * waveB;

  const r1X = x1 + px * rootHalf;
  const r1Y = y1 + py * rootHalf;
  const r2X = x1 - px * rootHalf;
  const r2Y = y1 - py * rootHalf;

  const m1aX = mid1X + px * (pinchHalf * 1.15);
  const m1aY = mid1Y + py * (pinchHalf * 1.15);
  const m1bX = mid1X - px * (pinchHalf * 1.15);
  const m1bY = mid1Y - py * (pinchHalf * 1.15);

  const m2aX = mid2X + px * pinchHalf;
  const m2aY = mid2Y + py * pinchHalf;
  const m2bX = mid2X - px * pinchHalf;
  const m2bY = mid2Y - py * pinchHalf;

  const t1X = x2 + px * tipHalf;
  const t1Y = y2 + py * tipHalf;
  const t2X = x2 - px * tipHalf;
  const t2Y = y2 - py * tipHalf;

  const bodyPath = [
    `M ${r1X.toFixed(1)} ${r1Y.toFixed(1)}`,
    `C ${m1aX.toFixed(1)} ${m1aY.toFixed(1)}, ${m2aX.toFixed(1)} ${m2aY.toFixed(1)}, ${t1X.toFixed(1)} ${t1Y.toFixed(1)}`,
    `A ${tipHalf} ${tipHalf} 0 0 1 ${t2X.toFixed(1)} ${t2Y.toFixed(1)}`,
    `C ${m2bX.toFixed(1)} ${m2bY.toFixed(1)}, ${m1bX.toFixed(1)} ${m1bY.toFixed(1)}, ${r2X.toFixed(1)} ${r2Y.toFixed(1)}`,
    'Z',
  ].join(' ');

  // Specular wet-goo highlight spine along the upper contour
  const sheenPath = `M ${(x1 + px * 3).toFixed(1)} ${(y1 + py * 3).toFixed(1)} C ${(mid1X + px * 2).toFixed(1)} ${(mid1Y + py * 2).toFixed(1)}, ${(mid2X + px * 2).toFixed(1)} ${(mid2Y + py * 2).toFixed(1)}, ${(x2 + px * 2).toFixed(1)} ${(y2 + py * 2).toFixed(1)}`;

  return {
    bodyPath,
    sheenPath,
    midBlob: {
      x: (mid1X + mid2X) * 0.5,
      y: (mid1Y + mid2Y) * 0.5,
      r: Math.max(3.5, Math.min(7, dist * 0.045)),
    },
  };
}

export const OrbitalPhysicsStage: React.FC<OrbitalPhysicsStageProps> = ({
  selectedService,
  onSelectService,
  isMobile,
}) => {
  const radius = isMobile ? 86 : 106;
  const floorY = isMobile ? 116 : 138;
  const stageSize = isMobile ? 284 : 336;
  const center = stageSize / 2;

  const [orbitAngle, setOrbitAngle] = useState(0);
  const [nodesMap, setNodesMap] = useState<Record<string, DynamicNodeState>>({});
  const [pulseCount, setPulseCount] = useState(0);
  const [gooTick, setGooTick] = useState(0);

  const angleRef = useRef(0);
  const nodesRef = useRef<Record<string, DynamicNodeState>>({});

  useEffect(() => {
    nodesRef.current = nodesMap;
  }, [nodesMap]);

  useEffect(() => {
    let rafId = 0;

    const step = (now: number) => {
      angleRef.current = (angleRef.current + 0.0085) % (Math.PI * 2);
      setOrbitAngle(angleRef.current);

      const curMap = nodesRef.current;
      const keys = Object.keys(curMap);

      if (keys.length > 0) {
        const nextMap: Record<string, DynamicNodeState> = {};
        let anyActive = false;

        for (const id of keys) {
          const cur = curMap[id];
          const nodeIdx = ORBITAL_NODES.findIndex((n) => n.id === id);
          const safeIdx = nodeIdx >= 0 ? nodeIdx : 0;
          const targetAngle =
            angleRef.current + (safeIdx / ORBITAL_NODES.length) * Math.PI * 2 - Math.PI / 2;
          const targetX = Math.cos(targetAngle) * radius;
          const targetY = Math.sin(targetAngle) * radius;

          if (cur.phase === 'dispersing') {
            anyActive = true;
            let nextVy = cur.vy + 0.68;
            let nextVx = cur.vx * 0.988;
            let nextX = cur.x + nextVx;
            let nextY = cur.y + nextVy;
            const nextRot = cur.rotation + cur.vRot;
            let nextVRot = cur.vRot * 0.98;
            let bounces = cur.bounces;

            const maxReach = center - 28;
            if (nextX > maxReach) {
              nextX = maxReach;
              nextVx = -Math.abs(nextVx) * 0.68;
              nextVRot *= -0.7;
            } else if (nextX < -maxReach) {
              nextX = -maxReach;
              nextVx = Math.abs(nextVx) * 0.68;
              nextVRot *= -0.7;
            }

            if (nextY < -maxReach + 8) {
              nextY = -maxReach + 8;
              nextVy = Math.abs(nextVy) * 0.55;
            }

            if (nextY >= floorY) {
              nextY = floorY;
              nextVy = -Math.abs(nextVy) * 0.62;
              nextVx *= 0.88;
              nextVRot *= 0.72;
              bounces += 1;
              if (Math.abs(nextVy) < 1.8) {
                nextVy = 0;
              }
            }

            const elapsed = now - cur.phaseStartedAt;
            if (elapsed > 920 || (bounces >= 2 && Math.abs(nextVy) < 1.2 && elapsed > 620)) {
              nextMap[id] = {
                ...cur,
                x: nextX,
                y: nextY,
                vx: nextVx * 0.35,
                vy: nextVy * 0.35,
                rotation: nextRot,
                vRot: 0,
                bounces,
                phase: 'snapping',
                phaseStartedAt: now,
              };
            } else {
              nextMap[id] = {
                ...cur,
                x: nextX,
                y: nextY,
                vx: nextVx,
                vy: nextVy,
                rotation: nextRot,
                vRot: nextVRot,
                bounces,
              };
            }
          } else if (cur.phase === 'snapping') {
            anyActive = true;
            const dx = targetX - cur.x;
            const dy = targetY - cur.y;
            const dist = Math.hypot(dx, dy);

            const springK = 0.056;
            const damping = 0.8;
            const nextVx = (cur.vx + dx * springK) * damping;
            const nextVy = (cur.vy + dy * springK) * damping;
            const nextX = cur.x + nextVx;
            const nextY = cur.y + nextVy;
            const nextRot = cur.rotation * 0.82;

            const remaining = Math.hypot(targetX - nextX, targetY - nextY);
            const speed = Math.hypot(nextVx, nextVy);

            if (remaining >= 3.2 || speed >= 0.9 || dist > 5) {
              nextMap[id] = {
                ...cur,
                x: nextX,
                y: nextY,
                vx: nextVx,
                vy: nextVy,
                rotation: nextRot,
              };
            }
          }
        }

        if (anyActive) {
          setGooTick((t) => t + 1);
        }

        nodesRef.current = nextMap;
        setNodesMap(nextMap);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [center, floorY, radius]);

  const handleNodeTap = (id: string, idx: number) => {
    onSelectService(id);

    const currentAngle =
      angleRef.current + (idx / ORBITAL_NODES.length) * Math.PI * 2 - Math.PI / 2;
    const startX = Math.cos(currentAngle) * radius;
    const startY = Math.sin(currentAngle) * radius;
    const radialSpeed = isMobile ? 2.8 : 3.8;

    const updated = {
      ...nodesRef.current,
      [id]: {
        id,
        x: startX,
        y: startY,
        vx: Math.cos(currentAngle) * radialSpeed,
        vy: Math.sin(currentAngle) * radialSpeed - 3.6,
        rotation: 0,
        vRot: (idx % 2 === 0 ? 1 : -1) * 8,
        bounces: 0,
        phase: 'dispersing' as PhysicsPhase,
        phaseStartedAt: performance.now(),
      },
    };
    nodesRef.current = updated;
    setNodesMap(updated);
  };

  const handleShieldTap = () => {
    const now = performance.now();
    const allDispersed: Record<string, DynamicNodeState> = {};
    const burstSpeed = isMobile ? 4.4 : 5.8;

    setPulseCount((c) => c + 1);

    ORBITAL_NODES.forEach((node, idx) => {
      const currentAngle =
        angleRef.current + (idx / ORBITAL_NODES.length) * Math.PI * 2 - Math.PI / 2;
      const startX = Math.cos(currentAngle) * radius;
      const startY = Math.sin(currentAngle) * radius;

      allDispersed[node.id] = {
        id: node.id,
        x: startX,
        y: startY,
        vx: Math.cos(currentAngle) * burstSpeed,
        vy: Math.sin(currentAngle) * burstSpeed - 4.4,
        rotation: 0,
        vRot: (idx % 2 === 0 ? 1 : -1) * 11,
        bounces: 0,
        phase: 'dispersing',
        phaseStartedAt: now + idx * 22,
      };
    });

    nodesRef.current = allDispersed;
    setNodesMap(allDispersed);
  };

  const snappingEntries = Object.values(nodesMap).filter((item) => item.phase === 'snapping');
  const activeCount = Object.keys(nodesMap).length;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 24 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.95, ease: [0.2, 0.7, 0.1, 1] }}
      className="flex flex-col items-center gap-3"
    >
      <div
        className="relative flex items-center justify-center select-none"
        style={{ width: stageSize, height: stageSize }}
      >
        {/* Outer & Inner Orbit Guides */}
        <div
          className="absolute rounded-full border border-dashed border-black/15 pointer-events-none"
          style={{ width: radius * 2, height: radius * 2 }}
        />
        <div
          className="absolute rounded-full border border-black/6 pointer-events-none"
          style={{ width: radius * 1.4, height: radius * 1.4 }}
        />

        {/* Gravitational Floor Boundary */}
        <div
          className="absolute left-6 right-6 h-px bg-gradient-to-r from-transparent via-black/18 to-transparent pointer-events-none"
          style={{ top: center + floorY + 24 }}
        />

        {/* Dark Symbiote Pulse Wave */}
        <AnimatePresence>
          {pulseCount > 0 && (
            <motion.div
              key={`pulse-${pulseCount}`}
              initial={{ scale: 0.45, opacity: 0.65 }}
              animate={{ scale: 2.2, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="absolute w-24 h-24 rounded-full border-2 border-[#111111]/60 pointer-events-none"
            />
          )}
        </AnimatePresence>

        {/* Glossy Black Venom Symbiote Goo Tendrils */}
        {snappingEntries.length > 0 && (
          <svg
            width={stageSize}
            height={stageSize}
            className="absolute inset-0 pointer-events-none z-20 overflow-visible"
          >
            <defs>
              <linearGradient id="venom-goo-fill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#050507" />
                <stop offset="55%" stopColor="#14141A" />
                <stop offset="100%" stopColor="#09090D" />
              </linearGradient>
              <filter id="venom-goo-shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000000" floodOpacity="0.35" />
              </filter>
            </defs>

            {/* Central Symbiote Core Splash */}
            <circle cx={center} cy={center} r="22" fill="#09090D" opacity="0.92" />

            {snappingEntries.map((node, i) => {
              const tx = center + node.x;
              const ty = center + node.y;
              const { bodyPath, sheenPath, midBlob } = buildVenomTendrilShape(
                center,
                center,
                tx,
                ty,
                gooTick,
                i + 1
              );

              return (
                <g key={`tendril-${node.id}`} filter="url(#venom-goo-shadow)">
                  <path d={bodyPath} fill="url(#venom-goo-fill)" />
                  {/* Glossy specular liquid highlight */}
                  <path
                    d={sheenPath}
                    stroke="#6B7280"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.48"
                  />
                  {/* Organic goo bulge pulling the node */}
                  <circle cx={midBlob.x} cy={midBlob.y} r={midBlob.r} fill="#0B0B0F" />
                  <circle
                    cx={midBlob.x - 1.2}
                    cy={midBlob.y - 1.2}
                    r={Math.max(1.1, midBlob.r * 0.35)}
                    fill="#D1D5DB"
                    opacity="0.4"
                  />
                  {/* Symbiote grip collar wrapping onto the orb */}
                  <circle
                    cx={tx}
                    cy={ty}
                    r="23"
                    fill="none"
                    stroke="#0A0A0D"
                    strokeWidth="4"
                    opacity="0.88"
                  />
                </g>
              );
            })}
          </svg>
        )}

        {/* Clickable Center Shield Icon */}
        <motion.button
          type="button"
          onClick={handleShieldTap}
          whileTap={{ scale: 0.88 }}
          whileHover={{ scale: 1.06 }}
          animate={{
            scale: snappingEntries.length > 0 ? 1.12 : activeCount > 0 ? 0.96 : 1,
          }}
          transition={{ type: 'spring', stiffness: 360, damping: 20 }}
          title="Tap shield to scatter and pull services back"
          aria-label="Trigger orbital dispersal and symbiote pull-back"
          className={`relative z-30 rounded-2xl p-1.5 bg-white shadow-lg border cursor-pointer transition-colors duration-200 ${
            snappingEntries.length > 0
              ? 'border-[#111111] shadow-black/35'
              : 'border-black/12 hover:border-[#111111]'
          }`}
        >
          <AgrithonLogo size={isMobile ? 46 : 54} dark />
        </motion.button>

        {/* Orbiting / Dispersing / Snapping Nodes */}
        {ORBITAL_NODES.map((item, idx) => {
          const Icon = item.icon;
          const dyn = nodesMap[item.id];
          const active = selectedService === item.id;

          let x = 0;
          let y = 0;
          let rot = 0;

          if (dyn) {
            x = dyn.x;
            y = dyn.y;
            rot = dyn.rotation;
          } else {
            const angle = orbitAngle + (idx / ORBITAL_NODES.length) * Math.PI * 2 - Math.PI / 2;
            x = Math.cos(angle) * radius;
            y = Math.sin(angle) * radius;
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNodeTap(item.id, idx)}
              title={`Tap ${item.label}`}
              aria-label={`Select ${item.label}`}
              style={{
                transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(
                  1
                )}deg) scale(${dyn ? 1.08 : active ? 1.08 : 1})`,
              }}
              className={`absolute z-30 w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border shadow-md cursor-pointer transition-colors ${
                dyn
                  ? 'bg-[#111111] text-[#EEFF41] border-[#111111]'
                  : active
                    ? 'bg-[#FF5A1F] text-white border-[#FF5A1F]'
                    : 'bg-white text-[#111111] border-black/12 hover:border-[#111111]'
              }`}
            >
              <Icon className="w-5 h-5" />
            </button>
          );
        })}
      </div>

      <span className="text-[11px] font-mono text-[#6B7280] text-center">
        Tap the shield to release &amp; pull services back into orbit
      </span>
    </motion.div>
  );
};
