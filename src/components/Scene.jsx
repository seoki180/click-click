import { Canvas } from '@react-three/fiber'
import {
  Environment,
  ContactShadows,
  OrbitControls,
} from '@react-three/drei'
import { Suspense } from 'react'
import SwitchKeychain from './SwitchKeychain.jsx'

// 탭2: 핀 없는 클리커 4개를 하우징이 맞닿는 2×2 정방형 격자로 배치
const GRID = [
  { x: -0.78, z: -0.78 },
  { x: 0.78, z: -0.78 },
  { x: -0.78, z: 0.78 },
  { x: 0.78, z: 0.78 },
]

export default function Scene({ tab = 1, locked = false, onPress, onRelease }) {
  const isGrid = tab === 2
  // 탭2는 위에서 내려다보는 앵글로 정방형 격자가 보이게
  const cameraPos = isGrid ? [0, 5.8, 4.8] : [0, 0.7, 5.4]
  const shadowScale = isGrid ? 7 : 6

  return (
    <Canvas
      key={tab}
      shadows
      dpr={[1, 2]}
      gl={{ preserveDrawingBuffer: true }}
      camera={{ position: cameraPos, fov: 42 }}
    >
      <color attach="background" args={['#0c0e16']} />
      <fog attach="fog" args={['#0c0e16', 6, 12]} />

      {/* 조명 */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[3, 5, 4]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-4, 2, -2]} intensity={0.6} color="#6ea8ff" />

      <Suspense fallback={null}>
        {isGrid ? (
          GRID.map((p, i) => (
            <SwitchKeychain
              key={i}
              offsetX={p.x}
              offsetZ={p.z}
              showKeyring={false}
              idle={false}
              onPress={onPress}
              onRelease={onRelease}
            />
          ))
        ) : (
          <SwitchKeychain onPress={onPress} onRelease={onRelease} />
        )}

        {/* 바닥 그림자 */}
        <ContactShadows
          position={[0, -0.95, 0]}
          opacity={0.55}
          scale={shadowScale}
          blur={2.4}
          far={3}
          color="#000000"
        />

        {/* 플라스틱/금속 반사용 환경맵 (외부 CDN 대신 자체 호스팅) */}
        <Environment files={`${import.meta.env.BASE_URL}hdri/potsdamer_platz_1k.hdr`} />
      </Suspense>

      {/* 살펴보기용 회전 (키캡 누름과 충돌하지 않도록 키캡에서 이벤트 stopPropagation) */}
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableRotate={!locked}
        minPolarAngle={isGrid ? Math.PI / 8 : Math.PI / 4}
        maxPolarAngle={Math.PI / 1.8}
        enableDamping
        dampingFactor={0.08}
      />
    </Canvas>
  )
}
