import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { useSpring, animated } from '@react-spring/three'

const AnimatedGroup = animated.group

// 키캡이 눌리는 깊이(모델 단위)
const PRESS_DEPTH = 0.2

// 파란 클릭축 스템 — 하우징에서 솟아올라 키캡을 떠받친다(가동부 연결).
function Stem() {
  const blue = '#2f7bff'
  const mat = (
    <meshStandardMaterial color={blue} roughness={0.4} metalness={0.05} />
  )
  return (
    <group>
      {/* 스템 본체: 하우징 윗면 ~ 키캡 아래까지 채워 떠 보이지 않게 */}
      <mesh position={[0, 0.44, 0]} castShadow>
        <boxGeometry args={[0.56, 0.52, 0.56]} />
        {mat}
      </mesh>
      {/* 키캡 밑면에 물리는 십자(+) 디테일 */}
      <mesh position={[0, 0.66, 0]} castShadow>
        <boxGeometry args={[0.5, 0.16, 0.14]} />
        {mat}
      </mesh>
      <mesh position={[0, 0.66, 0]} castShadow>
        <boxGeometry args={[0.14, 0.16, 0.5]} />
        {mat}
      </mesh>
    </group>
  )
}

export default function SwitchKeychain({
  onPress,
  onRelease,
  offsetX = 0,
  offsetZ = 0,
  showKeyring = true,
  idle = true,
}) {
  const rootRef = useRef()
  const [pressed, setPressed] = useState(false)

  // 키캡+스템의 y 오프셋을 스프링으로 제어 (탄성 있는 손맛)
  const [{ y }, api] = useSpring(() => ({
    y: 0,
    config: { tension: 700, friction: 18 },
  }))

  const press = (e) => {
    e.stopPropagation()
    if (pressed) return
    setPressed(true)
    api.start({ y: -PRESS_DEPTH, config: { tension: 1600, friction: 32 } })
    onPress?.()
  }

  const release = (e) => {
    e?.stopPropagation?.()
    if (!pressed) return
    setPressed(false)
    // 바닥에서 튀어오르는 느낌
    api.start({ y: 0, config: { tension: 520, friction: 12 } })
    onRelease?.()
  }

  // 살아있는 느낌의 미세한 idle 흔들림 (offsetX로 위상차를 줘 여러 개가 동기화돼 보이지 않게)
  useFrame((state) => {
    if (!idle || !rootRef.current) return
    const t = state.clock.elapsedTime + offsetX
    rootRef.current.rotation.y = Math.sin(t * 0.5) * 0.18
    rootRef.current.rotation.x = -0.12 + Math.sin(t * 0.7) * 0.04
    rootRef.current.position.y = Math.sin(t * 0.9) * 0.04
  })

  // 반투명 클리어 플라스틱(상부 하우징)
  const clearMat = {
    color: '#dfe7f5',
    roughness: 0.18,
    metalness: 0,
    transmission: 0.85,
    thickness: 0.6,
    ior: 1.45,
    transparent: true,
    opacity: 0.92,
  }

  return (
    <group ref={rootRef} position={[offsetX, 0, offsetZ]} rotation={[-0.12, 0, 0]}>
      {/* ===== 고정부: 하우징 + 핀 ===== */}

      {/* 하부 하우징 */}
      <RoundedBox
        args={[1.55, 0.55, 1.55]}
        radius={0.08}
        smoothness={4}
        position={[0, -0.35, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#14161f" roughness={0.6} metalness={0.1} />
      </RoundedBox>

      {/* 상부 하우징 (반투명 클리어) */}
      <RoundedBox
        args={[1.3, 0.5, 1.3]}
        radius={0.07}
        smoothness={4}
        position={[0, 0.02, 0]}
        castShadow
      >
        <meshPhysicalMaterial {...clearMat} />
      </RoundedBox>

      {/* 키링: 연결 포스트 + 점프링 + 스플릿 링 (상부 하우징 뒤쪽 위로 돌출) */}
      {showKeyring && (
        <group position={[0, 0.27, -0.5]}>
          {/* 하우징에 박히는 짧은 금속 포스트 */}
          <mesh position={[0, 0.1, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 0.34, 16]} />
            <meshStandardMaterial color="#c9ccd6" metalness={1} roughness={0.3} />
          </mesh>
          {/* 점프링 (작은 고리) */}
          <mesh position={[0, 0.34, 0]} castShadow>
            <torusGeometry args={[0.12, 0.035, 16, 32]} />
            <meshStandardMaterial color="#c9ccd6" metalness={1} roughness={0.28} />
          </mesh>
          {/* 스플릿 링 (큰 고리) */}
          <mesh position={[0, 0.62, 0]} castShadow>
            <torusGeometry args={[0.26, 0.05, 16, 40]} />
            <meshStandardMaterial color="#d8dbe4" metalness={1} roughness={0.25} />
          </mesh>
        </group>
      )}

      {/* ===== 가동부: 스템 + 키캡 (함께 눌림) ===== */}
      <AnimatedGroup position-y={y}>
        <Stem />

        {/* 키캡 */}
        <RoundedBox
          args={[1.0, 0.42, 1.0]}
          radius={0.12}
          smoothness={5}
          position={[0, 0.73, 0]}
          castShadow
          receiveShadow
          // 포인터/터치 통합 처리
          onPointerDown={press}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerOut={release}
        >
          <meshStandardMaterial
            color="#f3f5fb"
            roughness={0.35}
            metalness={0.04}
          />
        </RoundedBox>
      </AnimatedGroup>
    </group>
  )
}
