import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { getRoseStagePose } from '../data/experienceData';
import { createPetalField } from '../three/petalField';
import { createSculptedRose } from '../three/roseBuilder';
import { createRoseTextures } from '../three/roseTextures';

interface RoseGarden3DProps {
  /** Incremented whenever the app wants to trigger a gentle bloom + petal burst (e.g. clicking Begin) */
  bloomSignal: number;
  /** Live ref to normalized page scroll [0..1], updated outside React renders */
  scrollProgressRef: React.MutableRefObject<number>;
}

const _ndc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _worldPos = new THREE.Vector3();

function RoseSvgFallback() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 35%, rgba(92, 22, 46, 0.55) 0%, rgba(30, 7, 16, 0.85) 48%, #070306 100%)',
      }}
    >
      <svg
        viewBox="0 0 240 280"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[260px] opacity-35"
        fill="none"
      >
        <path
          d="M120 155 C118 195 124 235 120 268"
          stroke="#27462d"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <ellipse cx="120" cy="110" rx="52" ry="44" fill="#6d142f" />
        <ellipse cx="102" cy="100" rx="34" ry="30" fill="#9a2949" />
        <ellipse cx="138" cy="104" rx="34" ry="30" fill="#8b203f" />
        <ellipse cx="120" cy="96" rx="28" ry="26" fill="#be5270" />
        <circle cx="120" cy="96" r="14" fill="#520c21" />
        <circle cx="120" cy="96" r="6" fill="#dfc08b" opacity="0.6" />
      </svg>
    </div>
  );
}

export default function RoseGarden3D({ bloomSignal, scrollProgressRef }: RoseGarden3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const burstRef = useRef<((strength?: number) => void) | null>(null);

  useEffect(() => {
    if (bloomSignal > 0) {
      burstRef.current?.(1.18);
    }
  }, [bloomSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Detect software WebGL strictly for rendering cost (pixel ratio, antialias, shadows, loop pacing)
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(window.innerWidth, window.innerHeight);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090308');
    scene.fog = new THREE.FogExp2('#090308', 0.055);

    const camera = new THREE.PerspectiveCamera(
      40,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      50
    );
    camera.position.set(0, 0.25, 6.4);

    // Zero-dependency procedural studio reflection map on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced warm/cool three-point cinematic lighting rig (moody burgundy shadows + champagne rim)
    const hemiLight = new THREE.HemisphereLight('#c48a9c', '#120208', 0.36);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#f4d6b0', 1.55);
    keyLight.position.set(4.2, 6.0, 4.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#c95f7c', 1.35);
    rimLight.position.set(-4.4, 3.6, -4.2);
    scene.add(rimLight);

    const heartGlowLight = new THREE.PointLight('#df8fa6', 0.95, 10, 2.0);
    heartGlowLight.position.set(0.2, 1.2, 1.6);
    scene.add(heartGlowLight);

    // Subtle deep burgundy backdrop glow plane far behind the scene for rich depth
    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    const textures = createRoseTextures(maxAniso);

    const backdropGeo = new THREE.PlaneGeometry(24, 24);
    const backdropCanvas = document.createElement('canvas');
    backdropCanvas.width = 256;
    backdropCanvas.height = 256;
    const bctx = backdropCanvas.getContext('2d');
    if (bctx) {
      const bg = bctx.createRadialGradient(128, 112, 8, 128, 128, 130);
      bg.addColorStop(0.0, 'rgba(98, 24, 50, 0.72)');
      bg.addColorStop(0.45, 'rgba(42, 9, 22, 0.42)');
      bg.addColorStop(1.0, 'rgba(9, 3, 8, 0.0)');
      bctx.fillStyle = bg;
      bctx.fillRect(0, 0, 256, 256);
    }
    const backdropTex = new THREE.CanvasTexture(backdropCanvas);
    backdropTex.colorSpace = THREE.SRGBColorSpace;
    const backdropMat = new THREE.MeshBasicMaterial({
      map: backdropTex,
      transparent: true,
      depthWrite: false,
    });
    const backdropPlane = new THREE.Mesh(backdropGeo, backdropMat);
    backdropPlane.position.set(0, 0.4, -7.2);
    scene.add(backdropPlane);

    const lowPower =
      isSoftwareGl ||
      (typeof navigator !== 'undefined' &&
        typeof navigator.hardwareConcurrency === 'number' &&
        navigator.hardwareConcurrency <= 4);

    // Assemble procedural 3D hero rose, companion garden rosebuds & floating petal/bokeh field
    const rose = createSculptedRose(textures, isSoftwareGl);
    scene.add(rose.root);
    for (const bud of rose.companions) {
      scene.add(bud);
    }

    const petalField = createPetalField(textures, lowPower);
    scene.add(petalField.group);

    _raycaster.layers.set(1);

    // Pre-warm shaders once on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Parallax, scroll, and click-to-bloom spring state (zero allocations in tick!)
    let targetParallaxX = 0;
    let targetParallaxY = 0;
    let currentParallaxX = 0;
    let currentParallaxY = 0;

    let currentX = 0;
    let currentY = 0.35;
    let currentZ = 0;
    let currentScale = 1.08;
    let currentRotX = 0.38;
    let currentRotZ = -0.14;
    let currentCamZ = 6.4;
    let currentCamY = 0.2;
    let currentBloom = 0.16;
    let bloomImpulse = 0;
    let bloomVel = 0;
    let spinBoost = 0;
    let lastAutoPulse = 0;

    const triggerBloom = (strength = 1) => {
      bloomVel = 3.2 * strength;
      spinBoost = 0.9 * strength;
      rose.root.getWorldPosition(_worldPos);
      petalField.triggerBurst(_worldPos.x, _worldPos.y + 0.55, _worldPos.z + 0.1, strength);
    };
    burstRef.current = triggerBloom;

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced) return;
      targetParallaxX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      targetParallaxY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (prefersReduced || e.touches.length === 0) return;
      const t = e.touches[0];
      targetParallaxX = (t.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      targetParallaxY = (t.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, video, input, textarea')) return;

      _ndc.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      _ndc.y = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObject(rose.hitProxy, false);
      if (hits.length > 0) {
        triggerBloom(1.0);
      }
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setWebglFailed(true);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    canvas.addEventListener('webglcontextlost', onContextLost);

    let disposed = false;
    let frameId = 0;
    let timeoutId = 0;
    let isTabHidden = typeof document !== 'undefined' ? document.hidden : false;
    const startTime = performance.now();
    let lastTime = startTime;

    const onVisibilityChange = () => {
      isTabHidden = document.hidden;
      if (!isTabHidden && !disposed) {
        lastTime = performance.now();
        if (!isSoftwareGl && frameId === 0) {
          frameId = requestAnimationFrame(tick);
        }
      } else if (isTabHidden && frameId !== 0) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        timeoutId = window.setTimeout(cb, 85);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 6);
    };

    const updateAndRender = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      const delta = Math.min(Math.max((now - lastTime) * 0.001, 0.001), 0.05);
      lastTime = now;

      const isNarrow = window.innerWidth < 768;
      const pose = getRoseStagePose(scrollProgressRef.current, isNarrow);

      const dampK = prefersReduced ? 12 : 3.2;
      currentX = THREE.MathUtils.damp(currentX, pose.x, dampK, delta);
      currentY = THREE.MathUtils.damp(currentY, pose.y, dampK, delta);
      currentZ = THREE.MathUtils.damp(currentZ, pose.z, dampK, delta);
      currentScale = THREE.MathUtils.damp(currentScale, pose.scale, dampK, delta);
      currentRotX = THREE.MathUtils.damp(currentRotX, pose.rotX, dampK, delta);
      currentRotZ = THREE.MathUtils.damp(currentRotZ, pose.rotZ, dampK, delta);
      currentCamZ = THREE.MathUtils.damp(currentCamZ, pose.camZ, dampK, delta);
      currentCamY = THREE.MathUtils.damp(currentCamY, pose.camY, dampK, delta);
      currentBloom = THREE.MathUtils.damp(currentBloom, pose.bloom, 2.8, delta);

      currentParallaxX = THREE.MathUtils.damp(currentParallaxX, targetParallaxX, 3.0, delta);
      currentParallaxY = THREE.MathUtils.damp(currentParallaxY, targetParallaxY, 3.0, delta);

      // Gentle damped spring for interactive click bloom impulse
      const springForce = -bloomImpulse * 18 - bloomVel * 5.2;
      bloomVel += springForce * delta;
      bloomImpulse = Math.max(0, bloomImpulse + bloomVel * delta);
      spinBoost = THREE.MathUtils.damp(spinBoost, 0, 2.2, delta);

      const hoverFloat = prefersReduced ? 0 : Math.sin(elapsed * 0.85) * 0.14;
      rose.root.position.set(
        currentX - currentParallaxX * 0.18,
        currentY + hoverFloat + currentParallaxY * 0.12,
        currentZ
      );
      rose.root.scale.setScalar(currentScale);
      rose.root.rotation.x = currentRotX + currentParallaxY * 0.10;
      rose.root.rotation.z = currentRotZ - currentParallaxX * 0.08;
      if (!prefersReduced) {
        rose.root.rotation.y += (0.14 + spinBoost) * delta;
      }

      rose.setBloom(Math.min(1, currentBloom + bloomImpulse * 0.42), prefersReduced ? 0 : elapsed);

      // Subtle light response matching section mood
      heartGlowLight.position.set(rose.root.position.x + 0.35, rose.root.position.y + 0.8, rose.root.position.z + 1.8);
      heartGlowLight.intensity = 0.95 * pose.glow + bloomImpulse * 1.1;

      camera.position.set(
        currentParallaxX * 0.38,
        currentCamY - currentParallaxY * 0.24,
        currentCamZ
      );
      camera.lookAt(0, 0.1, -0.5);

      if (!prefersReduced) {
        if (elapsed > 2.5 && elapsed - lastAutoPulse > 7.0) {
          lastAutoPulse = elapsed;
          triggerBloom(0.68);
        }
        for (let i = 0; i < rose.companions.length; i++) {
          const bud = rose.companions[i];
          const dir = i === 0 ? 1 : -1;
          bud.position.y = (i === 0 ? -0.55 : -0.78) + Math.sin(elapsed * 0.6 + i * 2.1) * 0.08;
          bud.rotation.y += 0.07 * dir * delta;
        }
        petalField.update(delta, elapsed);
      } else if (elapsed < 0.1) {
        petalField.update(0.016, 0);
      }

      renderer.render(scene, camera);
    };

    const tick = (now?: number) => {
      if (disposed || isTabHidden) {
        frameId = 0;
        return;
      }
      updateAndRender(now ?? performance.now());
      if (isSoftwareGl) {
        afterDraw(() => tick());
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick(performance.now());

    return () => {
      disposed = true;
      burstRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(timeoutId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      rose.dispose();
      petalField.dispose();
      backdropGeo.dispose();
      backdropMat.dispose();
      backdropTex.dispose();
      envTarget.dispose();
      textures.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [scrollProgressRef]);

  if (webglFailed) {
    return <RoseSvgFallback />;
  }

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ backgroundColor: '#090308' }}
    />
  );
}
