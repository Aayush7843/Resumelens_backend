"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

interface ResumeSceneProps {
  isDark: boolean;
  reducedMotion: boolean;
}

function ResumeDocumentAssembly({ isDark, reducedMotion }: ResumeSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const scanBeamRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!groupRef.current) return;

    if (!reducedMotion) {
      const targetX = state.pointer.y * 0.12 + 0.08;
      const targetY = state.pointer.x * 0.18 - 0.16;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        0.05
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY,
        0.05
      );

      if (scanBeamRef.current) {
        const t = state.clock.getElapsedTime();
        scanBeamRef.current.position.y = Math.sin(t * 1.15) * 1.35;
      }
    }
  });

  const paperColor = isDark ? "#151b26" : "#ffffff";
  const paperEdgeColor = isDark ? "#273145" : "#e2e8f0";
  const lineMuted = isDark ? "#2d374c" : "#cbd5e1";
  const lineStrong = isDark ? "#475569" : "#94a3b8";
  const accentColor = isDark ? "#6c72ff" : "#4338ca";
  const emeraldColor = isDark ? "#34d399" : "#15803d";
  const amberColor = isDark ? "#fbbf24" : "#d97706";
  const badgeBg = isDark ? "#1c2333" : "#f8fafc";

  return (
    <Float
      speed={reducedMotion ? 0 : 1.4}
      rotationIntensity={reducedMotion ? 0 : 0.08}
      floatIntensity={reducedMotion ? 0 : 0.25}
    >
      <group ref={groupRef} rotation={[0.08, -0.16, 0]}>
        {/* Back depth card */}
        <RoundedBox
          args={[2.7, 3.5, 0.05]}
          radius={0.08}
          smoothness={4}
          position={[-0.18, -0.1, -0.18]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={paperEdgeColor}
            roughness={0.65}
            metalness={0.05}
          />
        </RoundedBox>

        {/* Main resume sheet */}
        <RoundedBox
          args={[2.75, 3.55, 0.07]}
          radius={0.08}
          smoothness={4}
          position={[0, 0, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={paperColor}
            roughness={0.42}
            metalness={0.04}
          />
        </RoundedBox>

        {/* Header band & avatar-free clean ATS block */}
        <RoundedBox
          args={[1.25, 0.14, 0.02]}
          radius={0.02}
          position={[-0.5, 1.38, 0.048]}
        >
          <meshStandardMaterial color={accentColor} roughness={0.3} />
        </RoundedBox>
        <RoundedBox
          args={[1.85, 0.06, 0.02]}
          radius={0.015}
          position={[-0.2, 1.18, 0.048]}
        >
          <meshStandardMaterial color={lineStrong} roughness={0.5} />
        </RoundedBox>

        {/* Contact pills */}
        {[-0.85, -0.25, 0.35].map((x, idx) => (
          <RoundedBox
            key={idx}
            args={[0.48, 0.08, 0.02]}
            radius={0.02}
            position={[x, 0.96, 0.048]}
          >
            <meshStandardMaterial color={lineMuted} roughness={0.5} />
          </RoundedBox>
        ))}

        {/* Experience section block */}
        <RoundedBox
          args={[0.72, 0.08, 0.02]}
          radius={0.02}
          position={[-0.76, 0.65, 0.048]}
        >
          <meshStandardMaterial color={lineStrong} roughness={0.4} />
        </RoundedBox>
        {[0.46, 0.31, 0.16, -0.05, -0.2].map((y, idx) => (
          <RoundedBox
            key={idx}
            args={[idx % 2 === 0 ? 2.15 : 1.75, 0.055, 0.02]}
            radius={0.015}
            position={[idx % 2 === 0 ? -0.04 : -0.24, y, 0.048]}
          >
            <meshStandardMaterial color={lineMuted} roughness={0.5} />
          </RoundedBox>
        ))}

        {/* Skills matrix pills */}
        <RoundedBox
          args={[0.62, 0.08, 0.02]}
          radius={0.02}
          position={[-0.81, -0.52, 0.048]}
        >
          <meshStandardMaterial color={lineStrong} roughness={0.4} />
        </RoundedBox>
        {[
          { x: -0.82, y: -0.74, w: 0.52, color: accentColor },
          { x: -0.2, y: -0.74, w: 0.56, color: lineMuted },
          { x: 0.44, y: -0.74, w: 0.52, color: accentColor },
          { x: -0.76, y: -0.92, w: 0.64, color: lineMuted },
          { x: -0.05, y: -0.92, w: 0.6, color: emeraldColor },
          { x: 0.56, y: -0.92, w: 0.44, color: amberColor },
        ].map((pill, idx) => (
          <RoundedBox
            key={idx}
            args={[pill.w, 0.1, 0.025]}
            radius={0.03}
            position={[pill.x, pill.y, 0.052]}
          >
            <meshStandardMaterial color={pill.color} roughness={0.35} />
          </RoundedBox>
        ))}

        {/* Projects / Education bottom lines */}
        {[-1.22, -1.38].map((y, idx) => (
          <RoundedBox
            key={idx}
            args={[idx === 0 ? 2.0 : 1.5, 0.055, 0.02]}
            radius={0.015}
            position={[idx === 0 ? -0.12 : -0.37, y, 0.048]}
          >
            <meshStandardMaterial color={lineMuted} roughness={0.5} />
          </RoundedBox>
        ))}

        {/* Floating ATS Score Card (top-right depth layer) */}
        <group position={[1.38, 1.12, 0.28]} rotation={[0, -0.12, 0]}>
          <RoundedBox args={[1.15, 0.72, 0.06]} radius={0.06} smoothness={4} castShadow>
            <meshStandardMaterial color={badgeBg} roughness={0.35} metalness={0.08} />
          </RoundedBox>
          <RoundedBox args={[0.7, 0.06, 0.02]} radius={0.015} position={[-0.1, 0.18, 0.04]}>
            <meshStandardMaterial color={lineStrong} roughness={0.4} />
          </RoundedBox>
          <RoundedBox args={[0.85, 0.1, 0.02]} radius={0.03} position={[-0.02, -0.02, 0.04]}>
            <meshStandardMaterial color={emeraldColor} roughness={0.3} />
          </RoundedBox>
          <RoundedBox args={[0.55, 0.06, 0.02]} radius={0.015} position={[-0.17, -0.2, 0.04]}>
            <meshStandardMaterial color={accentColor} roughness={0.35} />
          </RoundedBox>
        </group>

        {/* Floating Keyword Match Card (bottom-left depth layer) */}
        <group position={[-1.32, -1.05, 0.25]} rotation={[0, 0.14, 0]}>
          <RoundedBox args={[1.18, 0.64, 0.06]} radius={0.06} smoothness={4} castShadow>
            <meshStandardMaterial color={badgeBg} roughness={0.35} metalness={0.08} />
          </RoundedBox>
          <RoundedBox args={[0.8, 0.06, 0.02]} radius={0.015} position={[-0.06, 0.14, 0.04]}>
            <meshStandardMaterial color={lineStrong} roughness={0.4} />
          </RoundedBox>
          <RoundedBox args={[0.42, 0.09, 0.02]} radius={0.02} position={[-0.25, -0.09, 0.04]}>
            <meshStandardMaterial color={accentColor} roughness={0.3} />
          </RoundedBox>
          <RoundedBox args={[0.38, 0.09, 0.02]} radius={0.02} position={[0.24, -0.09, 0.04]}>
            <meshStandardMaterial color={amberColor} roughness={0.3} />
          </RoundedBox>
        </group>

        {/* Translucent ATS scanner beam */}
        <mesh ref={scanBeamRef} position={[0, 0.2, 0.085]}>
          <boxGeometry args={[2.86, 0.04, 0.015]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={isDark ? 1.1 : 0.6}
            transparent
            opacity={0.75}
          />
        </mesh>
      </group>
    </Float>
  );
}

export default function HeroResume3DCanvas({ isDark, reducedMotion }: ResumeSceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 0.15, 5.4], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <ambientLight intensity={isDark ? 0.65 : 0.85} />
      <directionalLight
        position={[4, 6, 5]}
        intensity={isDark ? 1.35 : 1.15}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight
        position={[-4, -2, 3]}
        intensity={isDark ? 0.45 : 0.35}
        color={isDark ? "#6c72ff" : "#c7d2fe"}
      />

      <ResumeDocumentAssembly isDark={isDark} reducedMotion={reducedMotion} />

      <ContactShadows
        position={[0, -2.15, 0]}
        opacity={isDark ? 0.45 : 0.22}
        scale={7}
        blur={2.4}
        far={4}
      />
    </Canvas>
  );
}
