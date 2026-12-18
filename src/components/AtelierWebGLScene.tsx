import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/**
 * Light-mode 3D sunlit porcelain & sapphire geometric atelier backdrop for Itqan Edu.
 * Sculpted floating geometric forms + atmospheric sky shader, 60fps & mobile battery friendly.
 */
export default function AtelierWebGLScene() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.06
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#f1f5fb')
    scene.fog = new THREE.Fog('#f1f5fb', 10, 26)

    const camera = new THREE.PerspectiveCamera(
      44,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      50,
    )
    camera.position.set(0, 0.2, 10.5)

    // Sunlit studio lighting for crisp light-mode porcelain materials
    const hemi = new THREE.HemisphereLight('#ffffff', '#c7daf4', 1.45)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight('#fff8f0', 1.7)
    keyLight.position.set(6, 8, 7)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight('#7aaef0', 0.9)
    rimLight.position.set(-7, -3, 4)
    scene.add(rimLight)

    // Atmospheric light-field caustic shader backdrop plane
    const bgPlaneGeo = new THREE.PlaneGeometry(34, 22, 1, 1)
    const bgShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSkyA: { value: new THREE.Color('#eef4fc') },
        uSkyB: { value: new THREE.Color('#d8e8fa') },
        uWarm: { value: new THREE.Color('#fde7dc') },
      },
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uSkyA;
        uniform vec3 uSkyB;
        uniform vec3 uWarm;
        varying vec2 vUv;

        void main() {
          float flow1 = sin(vUv.x * 4.2 + uTime * 0.28) * cos(vUv.y * 3.1 - uTime * 0.22);
          float flow2 = sin((vUv.x * 2.5 - vUv.y * 3.4) + uTime * 0.18);
          float blend = smoothstep(-0.7, 0.9, flow1 * 0.5 + flow2 * 0.5);

          vec3 col = mix(uSkyA, uSkyB, blend * 0.72);
          float warmSpot = smoothstep(0.65, 0.0, distance(vUv, vec2(0.82, 0.78)));
          col = mix(col, uWarm, warmSpot * 0.55);

          // Subtle architectural draft lines
          float gx = 1.0 - smoothstep(0.0, 0.012, abs(fract(vUv.x * 16.0) - 0.5));
          float gy = 1.0 - smoothstep(0.0, 0.015, abs(fract(vUv.y * 10.0) - 0.5));
          col = mix(col, vec3(0.11, 0.30, 0.54), max(gx, gy) * 0.04);

          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
    const bgPlane = new THREE.Mesh(bgPlaneGeo, bgShaderMat)
    bgPlane.position.z = -7.5
    scene.add(bgPlane)

    // Sculpted Porcelain & Sapphire 3D Geometric Solids
    const porcelainMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.25,
      metalness: 0.04,
      transparent: true,
      opacity: 0.78,
    })
    const sapphireMat = new THREE.MeshStandardMaterial({
      color: '#3576c8',
      roughness: 0.3,
      metalness: 0.08,
      transparent: true,
      opacity: 0.22,
    })
    const wireMat = new THREE.MeshBasicMaterial({
      color: '#1d4e89',
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    })
    const coralMat = new THREE.MeshStandardMaterial({
      color: '#e0632b',
      roughness: 0.38,
      metalness: 0.06,
      transparent: true,
      opacity: 0.32,
    })

    // Cluster 1 (upper far edge — frames the canvas without cutting behind hero text)
    const clusterA = new THREE.Group()
    clusterA.position.set(6.2, 2.35, -3.6)
    scene.add(clusterA)

    const icoGeo = new THREE.IcosahedronGeometry(1.45, 0)
    const icoSolid = new THREE.Mesh(icoGeo, porcelainMat)
    const icoWire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.78, 0), wireMat)
    const torusGeo = new THREE.TorusGeometry(2.3, 0.04, 20, 96)
    const torusMesh = new THREE.Mesh(torusGeo, coralMat)
    torusMesh.rotation.x = Math.PI * 0.38
    clusterA.add(icoSolid, icoWire, torusMesh)

    // Cluster 2 (lower far opposite edge)
    const clusterB = new THREE.Group()
    clusterB.position.set(-5.8, -2.1, -3.4)
    scene.add(clusterB)

    const octGeo = new THREE.OctahedronGeometry(1.3, 0)
    const octMesh = new THREE.Mesh(octGeo, porcelainMat)
    const octShell = new THREE.Mesh(new THREE.OctahedronGeometry(1.62, 0), wireMat)
    clusterB.add(octMesh, octShell)

    // Cluster 3 (soft sapphire translucent dodecahedron in upper left distance)
    const prismGeo = new THREE.DodecahedronGeometry(0.9, 0)
    const prism = new THREE.Mesh(prismGeo, sapphireMat)
    prism.position.set(-4.6, 2.4, -4.4)
    scene.add(prism)

    // Floating geometric constellation points
    const ptsCount = 75
    const pts = new Float32Array(ptsCount * 3)
    for (let i = 0; i < ptsCount; i++) {
      pts[i * 3] = (Math.random() - 0.5) * 18
      pts[i * 3 + 1] = (Math.random() - 0.5) * 10
      pts[i * 3 + 2] = (Math.random() - 0.5) * 6 - 2
    }
    const ptsGeo = new THREE.BufferGeometry()
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(pts, 3))
    const ptsMat = new THREE.PointsMaterial({
      color: '#1d4e89',
      size: 0.08,
      transparent: true,
      opacity: 0.28,
    })
    const constellation = new THREE.Points(ptsGeo, ptsMat)
    scene.add(constellation)

    const targetMouse = new THREE.Vector2(0, 0)
    const smoothMouse = new THREE.Vector2(0, 0)
    let scrollFactor = 0

    const onPointerMove = (e: PointerEvent) => {
      targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1
      targetMouse.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    const onScroll = () => {
      scrollFactor = Math.min(1, window.scrollY / 900)
    }
    const onResize = () => {
      if (!container) return
      const w = container.clientWidth
      const h = Math.max(1, container.clientHeight)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })

    const timer = new THREE.Timer()
    timer.connect(document)

    const renderFrame = () => {
      if (document.hidden) return
      timer.update()
      const t = reducedMotion ? 0.9 : timer.getElapsed()

      smoothMouse.lerp(targetMouse, 0.045)
      bgShaderMat.uniforms.uTime.value = t

      camera.position.x = smoothMouse.x * 0.65
      camera.position.y = 0.2 - scrollFactor * 0.95 + smoothMouse.y * 0.35
      camera.lookAt(0, -scrollFactor * 0.4, 0)

      clusterA.rotation.y = t * 0.22 + smoothMouse.x * 0.3
      clusterA.rotation.x = Math.sin(t * 0.35) * 0.18 + smoothMouse.y * 0.15
      clusterA.position.y = 2.35 + Math.sin(t * 0.6) * 0.18
      torusMesh.rotation.z = t * 0.3

      clusterB.rotation.y = -t * 0.26
      clusterB.rotation.z = t * 0.15
      clusterB.position.y = -2.1 + Math.cos(t * 0.55) * 0.22

      prism.rotation.x = t * 0.28
      prism.rotation.y = t * 0.34
      constellation.rotation.y = t * 0.02

      renderer.render(scene, camera)
    }

    if (reducedMotion) {
      renderFrame()
    } else {
      renderer.setAnimationLoop(renderFrame)
    }

    return () => {
      renderer.setAnimationLoop(null)
      timer.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      bgPlaneGeo.dispose()
      bgShaderMat.dispose()
      icoGeo.dispose()
      icoWire.geometry.dispose()
      torusGeo.dispose()
      octGeo.dispose()
      octShell.geometry.dispose()
      prismGeo.dispose()
      ptsGeo.dispose()
      porcelainMat.dispose()
      sapphireMat.dispose()
      wireMat.dispose()
      coralMat.dispose()
      ptsMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden no-print"
    />
  )
}
