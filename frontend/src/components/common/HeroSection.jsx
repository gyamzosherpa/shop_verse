import { useRef, Suspense, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Float,
  Stars,
  MeshDistortMaterial,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import * as THREE from "three";

// ── Glowing distorted sphere ──────────────────────────────────────────────
function CoreSphere() {
  const meshRef = useRef();
  useFrame((state) => {
    meshRef.current.rotation.x = state.clock.elapsedTime * 0.15;
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.25;
  });
  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1.5}>
      <mesh ref={meshRef} scale={2}>
        <sphereGeometry args={[1, 128, 128]} />
        <MeshDistortMaterial
          color="#6366f1"
          distort={0.45}
          speed={2}
          roughness={0}
          metalness={1}
          emissive="#4f46e5"
          emissiveIntensity={0.4}
        />
      </mesh>
    </Float>
  );
}

// ── Rotating hex rings ────────────────────────────────────────────────────
function HexRing({ radius, speed, color, tilt }) {
  const ref = useRef();
  useFrame((state) => {
    ref.current.rotation.z = state.clock.elapsedTime * speed;
    ref.current.rotation.x =
      tilt + Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
  });
  return (
    <mesh ref={ref}>
      <torusGeometry args={[radius, 0.04, 6, 6]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={1.5}
        wireframe
      />
    </mesh>
  );
}

// ── Flying particles grid ─────────────────────────────────────────────────
function ParticleGrid() {
  const ref = useRef();
  const count = 120;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return pos;
  }, []);

  useFrame((state) => {
    ref.current.rotation.y = state.clock.elapsedTime * 0.03;
    ref.current.rotation.x = state.clock.elapsedTime * 0.01;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        color="#a78bfa"
        transparent
        opacity={0.7}
        sizeAttenuation
      />
    </points>
  );
}

// ── Scanning laser beam ───────────────────────────────────────────────────
function LaserBeam() {
  const ref = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    ref.current.rotation.z = t * 0.8;
    ref.current.rotation.y = Math.sin(t * 0.4) * 1.2;
  });
  return (
    <mesh ref={ref}>
      <cylinderGeometry args={[0.01, 0.01, 14, 4]} />
      <meshStandardMaterial
        color="#06b6d4"
        emissive="#06b6d4"
        emissiveIntensity={3}
        transparent
        opacity={0.6}
      />
    </mesh>
  );
}

// ── Orbiting cubes ────────────────────────────────────────────────────────
function OrbitingCubes() {
  const groupRef = useRef();
  const cubeRefs = [useRef(), useRef(), useRef(), useRef()];

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = t * 0.4;
    groupRef.current.rotation.x = Math.sin(t * 0.2) * 0.3;
    cubeRefs.forEach((r, i) => {
      if (r.current) {
        r.current.rotation.x = t * (0.5 + i * 0.2);
        r.current.rotation.z = t * (0.3 + i * 0.15);
      }
    });
  });

  const offsets = [
    [4.5, 0, 0],
    [-4.5, 0, 0],
    [0, 0, 4.5],
    [0, 0, -4.5],
  ];

  return (
    <group ref={groupRef}>
      {offsets.map((pos, i) => (
        <mesh
          key={i}
          ref={cubeRefs[i]}
          position={pos}
          scale={0.3 + (i % 2) * 0.15}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? "#f59e0b" : "#8b5cf6"}
            emissive={i % 2 === 0 ? "#f59e0b" : "#8b5cf6"}
            emissiveIntensity={1.2}
            wireframe
          />
        </mesh>
      ))}
    </group>
  );
}

// ── Energy shield rings ───────────────────────────────────────────────────
function EnergyShield() {
  const ref = useRef();
  useFrame((state) => {
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.08;
    ref.current.scale.set(pulse, pulse, pulse);
    ref.current.rotation.z = state.clock.elapsedTime * 0.15;
  });
  return (
    <group ref={ref}>
      {[3.2, 3.6, 4.0].map((r, i) => (
        <mesh key={i} rotation={[Math.PI / 2 + i * 0.3, 0, 0]}>
          <torusGeometry args={[r, 0.015, 3, 80]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.5}
            transparent
            opacity={0.5 - i * 0.1}
          />
        </mesh>
      ))}
    </group>
  );
}

// ── Ground grid ───────────────────────────────────────────────────────────
function GroundGrid() {
  const ref = useRef();
  useFrame((state) => {
    ref.current.position.z = (state.clock.elapsedTime * 0.8) % 2;
  });

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const verts = [];
    const size = 20;
    const divisions = 20;
    const step = size / divisions;

    for (let i = 0; i <= divisions; i++) {
      const x = -size / 2 + i * step;
      verts.push(x, -3.5, -size / 2, x, -3.5, size / 2);
    }
    for (let j = 0; j <= divisions; j++) {
      const z = -size / 2 + j * step;
      verts.push(-size / 2, -3.5, z, size / 2, -3.5, z);
    }

    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    return geo;
  }, []);

  return (
    <lineSegments ref={ref} geometry={geometry}>
      <lineBasicMaterial color="#6366f1" transparent opacity={0.2} />
    </lineSegments>
  );
}

// ── Main scene ────────────────────────────────────────────────────────────
function Scene() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.2} />
      <pointLight position={[8, 8, 8]} intensity={2} color="#6366f1" />
      <pointLight position={[-8, -4, -8]} intensity={1.5} color="#f59e0b" />
      <pointLight position={[0, 6, -6]} intensity={1} color="#22d3ee" />
      <pointLight position={[0, -6, 6]} intensity={0.8} color="#8b5cf6" />

      {/* Stars background */}
      <Stars
        radius={80}
        depth={60}
        count={4000}
        factor={3}
        saturation={0.5}
        fade
        speed={0.5}
      />

      {/* Sparkles */}
      <Sparkles count={60} scale={12} size={1.5} speed={0.4} color="#a78bfa" />
      <Sparkles count={40} scale={8} size={2} speed={0.6} color="#22d3ee" />

      {/* Core elements */}
      <CoreSphere />
      <EnergyShield />
      <OrbitingCubes />
      <LaserBeam />
      <ParticleGrid />
      <GroundGrid />

      {/* Hex rings */}
      <HexRing radius={3.0} speed={0.6} color="#f59e0b" tilt={0.3} />
      <HexRing radius={4.2} speed={-0.4} color="#8b5cf6" tilt={0.8} />
      <HexRing radius={5.5} speed={0.25} color="#22d3ee" tilt={1.2} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.4}
        maxPolarAngle={Math.PI * 0.65}
        minPolarAngle={Math.PI * 0.35}
      />
    </>
  );
}

// ── HUD overlay elements ──────────────────────────────────────────────────
function HUDElements() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Corner brackets */}
      <div className="absolute top-6 left-6 w-12 h-12 border-l-2 border-t-2 border-cyan-400/60" />
      <div className="absolute top-6 right-6 w-12 h-12 border-r-2 border-t-2 border-cyan-400/60" />
      <div className="absolute bottom-6 left-6 w-12 h-12 border-l-2 border-b-2 border-cyan-400/60" />
      <div className="absolute bottom-6 right-6 w-12 h-12 border-r-2 border-b-2 border-cyan-400/60" />

      {/* Scanning line */}
      <motion.div
        className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent"
        animate={{ top: ["10%", "90%", "10%"] }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
      />

      {/* Top status bar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-3">
        <motion.div
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="flex items-center gap-1.5"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
          <span className="text-green-400 text-xs font-mono tracking-widest">
            SYSTEM ONLINE
          </span>
        </motion.div>
        <span className="text-gray-600 text-xs font-mono">|</span>
        <span className="text-cyan-400/70 text-xs font-mono tracking-widest">
          SHOPVERSE v2.0
        </span>
      </div>

      {/* Left data stream */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-1">
        {["PWR: 100%", "SYS: OK", "NET: LIVE", "SEC: ON"].map((label, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1 + i * 0.2 }}
            className="text-[10px] font-mono text-indigo-400/50 tracking-widest"
          >
            {label}
          </motion.div>
        ))}
      </div>

      {/* Right data stream */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-1 items-end">
        {["AI: READY", "STORE: UP", "CART: 0", "USD: $0"].map((label, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1 + i * 0.2 }}
            className="text-[10px] font-mono text-indigo-400/50 tracking-widest"
          >
            {label}
          </motion.div>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4">
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            className="h-1 rounded-full bg-indigo-500/40"
            animate={{ width: ["16px", "40px", "16px"] }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.3,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Crosshair */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="w-24 h-24 border border-cyan-400/10 rounded-full"
        />
        <div className="absolute top-1/2 left-0 right-0 h-px bg-cyan-400/10 -translate-y-1/2" />
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-cyan-400/10 -translate-x-1/2" />
      </div>
    </div>
  );
}

export default function HeroSection() {
  return (
    <section className="relative h-[45vh] min-h-[240px] flex items-center overflow-hidden bg-gray-950">
      {/* 3D Canvas */}
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 1, 9], fov: 50 }}>
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </Canvas>
      </div>

      {/* HUD overlay */}
      <HUDElements />

      {/* Dark gradient overlay — left side for text legibility */}
      <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-gray-950/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-gray-950/60 via-transparent to-gray-950/30" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-lg"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-2 mb-5"
          >
            <motion.div
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-cyan-400"
            />
            <span className="text-cyan-400 text-xs font-mono tracking-[0.2em] uppercase">
              Next-gen Shopping Experience
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-5xl md:text-6xl font-black text-white leading-none mb-2"
          >
            SHOP THE
          </motion.h1>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-5xl md:text-6xl font-black leading-none mb-6"
          >
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
              FUTURE
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-gray-400 text-sm mb-8 leading-relaxed font-mono"
          >
            AI-powered recommendations · Seamless checkout · Premium products
          </motion.p>

          {/* Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-wrap gap-3"
          >
            <Link
              to="/products"
              className="relative px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold text-sm transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/30 overflow-hidden group"
            >
              <span className="relative z-10 flex items-center gap-2">
                ENTER STORE
                <motion.span
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                >
                  →
                </motion.span>
              </span>
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full"
                transition={{ duration: 0.6 }}
              />
            </Link>

            <Link
              to="/products?featured=true"
              className="px-6 py-3 bg-transparent hover:bg-white/5 text-cyan-400 rounded-lg font-bold text-sm border border-cyan-400/40 hover:border-cyan-400 transition-all duration-200 font-mono tracking-wider"
            >
              FEATURED
            </Link>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="flex items-center gap-6 mt-8 pt-6 border-t border-white/10"
          >
            {[
              { value: "10K+", label: "Products" },
              { value: "99.9%", label: "Uptime" },
              { value: "24/7", label: "Support" },
            ].map(({ value, label }) => (
              <div key={label}>
                <p className="text-white font-black text-lg leading-none">
                  {value}
                </p>
                <p className="text-gray-500 text-xs font-mono mt-0.5">
                  {label}
                </p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
