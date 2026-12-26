import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

function getDeviceTier(width) {
  if (width >= 1024) return 'desktop';
  if (width >= 640) return 'tablet';
  return 'mobile';
}

function createRoundedShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function createRoundedAlphaTexture(w = 512, h = 288, r = 28) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(w - r, 0);
  ctx.quadraticCurveTo(w, 0, w, r);
  ctx.lineTo(w, h - r);
  ctx.quadraticCurveTo(w, h, w - r, h);
  ctx.lineTo(r, h);
  ctx.quadraticCurveTo(0, h, 0, h - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createParticleSpriteTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createBackFaceTexture() {
  const w = 1024;
  const h = 576;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Premium Navy Gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#0D1936');
  bg.addColorStop(0.5, '#081229');
  bg.addColorStop(1, '#0F254A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Radial accent glow
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.44, 10, w * 0.5, h * 0.44, 340);
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
  glow.addColorStop(0.6, 'rgba(37, 99, 235, 0.1)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative inner border
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, w - 64, h - 64);

  // Star emblem circle
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.beginPath();
  ctx.arc(w / 2, 164, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#FBBF24';
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', w / 2, 166);

  // Subtitle
  ctx.fillStyle = '#7DD3FC';
  ctx.font = '700 22px sans-serif';
  ctx.fillText('GERAKAN NASIONAL KARAKTER', w / 2, 252);

  // Main Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 44px sans-serif';
  ctx.fillText('7 KEBIASAAN', w / 2, 314);
  ctx.fillText('ANAK INDONESIA HEBAT', w / 2, 368);

  // Pill line below
  ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
  const pillW = 700;
  const pillH = 48;
  const px = (w - pillW) / 2;
  const py = 426;
  ctx.beginPath();
  ctx.roundRect(px, py, pillW, pillH, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#A7F3D0';
  ctx.font = '700 20px sans-serif';
  ctx.fillText('Bangun • Ibadah • Olahraga • Makan • Belajar • Sosial • Tidur', w / 2, py + 25);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export default function ThreePosterCanvas({ posterUrl = '/images/loading-poster.jpg', onWebGLUnavailable }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      const tier = getDeviceTier(width);

      renderer = new THREE.WebGLRenderer({
        antialias: tier !== 'mobile',
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier === 'mobile' ? 1.5 : 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      const updateCameraDistance = (w, h) => {
        const aspect = w / Math.max(1, h);
        camera.aspect = aspect;
        // Hitung jarak Z dinamis dari FOV horizontal agar poster 16:9 utuh kiri-kanan di HP potret
        const halfFovV = THREE.MathUtils.degToRad(42 / 2);
        const posterTotalW = 3.36;
        const minZForWidth = (posterTotalW / 2) / (Math.tan(halfFovV) * Math.max(0.38, aspect) * 0.84);
        camera.position.set(0, 0.08, Math.max(5.2, minZForWidth));
        camera.updateProjectionMatrix();
      };
      updateCameraDistance(width, height);

      // Lighting
      const ambient = new THREE.AmbientLight(0xdbeafe, 0.9);
      scene.add(ambient);

      const dirKey = new THREE.DirectionalLight(0xffffff, 1.85);
      dirKey.position.set(3.5, 4.5, 5);
      scene.add(dirKey);

      const dirRim = new THREE.DirectionalLight(0x38bdf8, 1.15);
      dirRim.position.set(-4, -2.5, -3);
      scene.add(dirRim);

      const pointA = new THREE.PointLight(0x38bdf8, 3.2, 12);
      pointA.position.set(2.2, 1.2, 2.2);
      scene.add(pointA);

      const pointB = new THREE.PointLight(0x2563eb, 2.6, 12);
      pointB.position.set(-2.2, -1.0, 2.0);
      scene.add(pointB);

      // 3D Poster Group (diposisikan ke atas agar memberi jarak bersih di atas kotak sapaan)
      const posterGroup = new THREE.Group();
      const basePosterY = width / Math.max(1, height) < 0.85 ? 0.62 : 0.48;
      posterGroup.position.y = basePosterY;
      scene.add(posterGroup);

      const posterW = 3.2;
      let posterH = 1.8; // 16:9 default, diperbarui sesuai rasio gambar asli saat texture siap

      const alphaMask = createRoundedAlphaTexture(512, 288, 28);
      const backTex = createBackFaceTexture();

      const frontMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        alphaMap: alphaMask,
        transparent: true,
        clearcoat: 0.78,
        clearcoatRoughness: 0.14,
        roughness: 0.22,
        metalness: 0.05,
        reflectivity: 0.88,
      });

      const backMat = new THREE.MeshPhysicalMaterial({
        map: backTex,
        alphaMap: alphaMask,
        transparent: true,
        clearcoat: 0.65,
        clearcoatRoughness: 0.18,
        roughness: 0.26,
        metalness: 0.12,
      });

      const frontMesh = new THREE.Mesh(new THREE.PlaneGeometry(posterW, posterH), frontMat);
      frontMesh.position.z = 0.056;

      const backMesh = new THREE.Mesh(new THREE.PlaneGeometry(posterW, posterH), backMat);
      backMesh.position.z = -0.056;
      backMesh.rotation.y = Math.PI;

      // Ketebalan poster (ExtrudeGeometry) & Frame Emissive Biru
      const slabShape = createRoundedShape(posterW + 0.04, posterH + 0.04, 0.18);
      const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.014,
        bevelSegments: 2,
      });
      slabGeo.center();
      const slabMat = new THREE.MeshStandardMaterial({
        color: 0x0f254a,
        roughness: 0.35,
        metalness: 0.55,
      });
      const slabMesh = new THREE.Mesh(slabGeo, slabMat);

      // Frame emissive biru mengelilingi poster
      const outerFrame = createRoundedShape(posterW + 0.14, posterH + 0.14, 0.22);
      const innerHole = createRoundedShape(posterW - 0.01, posterH - 0.01, 0.16);
      outerFrame.holes.push(innerHole);
      const frameGeo = new THREE.ExtrudeGeometry(outerFrame, {
        depth: 0.105,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 2,
      });
      frameGeo.center();
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0x1d4ed8,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.45,
        roughness: 0.2,
        metalness: 0.5,
      });
      const frameMesh = new THREE.Mesh(frameGeo, frameMat);

      posterGroup.add(slabMesh, frameMesh, frontMesh, backMesh);

      // Load texture asli tanpa mengubah isi poster
      const loader = new THREE.TextureLoader();
      const posterTex = loader.load(posterUrl, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        if (tex.image?.width && tex.image?.height) {
          const naturalH = posterW * (tex.image.height / tex.image.width);
          if (Math.abs(naturalH - posterH) > 0.05) {
            posterH = naturalH;
            frontMesh.geometry.dispose();
            backMesh.geometry.dispose();
            frontMesh.geometry = new THREE.PlaneGeometry(posterW, posterH);
            backMesh.geometry = new THREE.PlaneGeometry(posterW, posterH);
          }
        }
        frontMat.map = tex;
        frontMat.needsUpdate = true;
      });

      // Background Floating Particles (Desktop: 210, Tablet: 150, Mobile: 85)
      const particleCount = tier === 'desktop' ? 210 : tier === 'tablet' ? 150 : 85;
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);
      const speeds = new Float32Array(particleCount);

      const palette = [
        new THREE.Color('#3B82F6'), // biru
        new THREE.Color('#22D3EE'), // cyan
        new THREE.Color('#FFFFFF'), // putih
        new THREE.Color('#34D399'), // sedikit hijau
      ];

      for (let i = 0; i < particleCount; i += 1) {
        positions[i * 3] = (Math.random() - 0.5) * 12;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 7.5;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1.5;
        const c = palette[i % 10 === 0 ? 3 : i % 3];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
        speeds[i] = 0.3 + Math.random() * 0.7;
      }

      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const spriteTex = createParticleSpriteTexture();
      const particleMat = new THREE.PointsMaterial({
        size: tier === 'mobile' ? 0.11 : 0.095,
        map: spriteTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

      // Garis orbit transparan & glowing spheres (di belakang poster agar tidak memotong wajah)
      const orbitGroup = new THREE.Group();
      orbitGroup.position.set(0, basePosterY, -0.65);
      scene.add(orbitGroup);

      const ringGeo1 = new THREE.TorusGeometry(2.45, 0.008, 12, 96);
      const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.2 });
      const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
      ring1.rotation.x = Math.PI * 0.42;
      ring1.rotation.y = 0.18;

      const ringGeo2 = new THREE.TorusGeometry(2.85, 0.006, 12, 96);
      const ringMat2 = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.14 });
      const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
      ring2.rotation.x = Math.PI * 0.56;
      ring2.rotation.y = -0.22;

      orbitGroup.add(ring1, ring2);

      const sphereColors = [0x38bdf8, 0x60a5fa, 0x22d3ee, 0x34d399, 0x818cf8];
      const orbitingSpheres = sphereColors.map((col, idx) => {
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 16, 16),
          new THREE.MeshStandardMaterial({
            color: col,
            emissive: col,
            emissiveIntensity: 1.7,
            roughness: 0.2,
          })
        );
        orbitGroup.add(mesh);
        return { mesh, idx, radius: idx % 2 === 0 ? 2.45 : 2.85, speed: idx % 2 === 0 ? 0.42 : -0.32 };
      });

      // Optional light Bloom on Desktop
      let composer = null;
      if (tier === 'desktop' && !reducedMotion) {
        try {
          composer = new EffectComposer(renderer);
          composer.addPass(new RenderPass(scene, camera));
          composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), 0.3, 0.45, 0.85));
          composer.addPass(new OutputPass());
        } catch {
          composer = null;
        }
      }

      // Mouse Raycaster + Gyroscope Interaction
      const raycaster = new THREE.Raycaster();
      const pointerNDC = new THREE.Vector2(0, 0);
      let pointerActive = false;
      let hovered = false;
      let targetTiltX = 0;
      let targetTiltY = 0;

      const onPointerMove = (e) => {
        const rect = container.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        pointerNDC.set(nx, ny);
        pointerActive = true;
        targetTiltY = nx * 0.28;
        targetTiltX = -ny * 0.2;
      };

      const onPointerLeave = () => {
        pointerActive = false;
        hovered = false;
        targetTiltX = 0;
        targetTiltY = 0;
      };

      const onDeviceOrientation = (e) => {
        if (pointerActive || typeof e.beta !== 'number' || typeof e.gamma !== 'number') return;
        const gx = Math.max(-30, Math.min(30, e.gamma)) / 30;
        const gy = Math.max(-30, Math.min(30, e.beta - 35)) / 30;
        targetTiltY = gx * 0.22;
        targetTiltX = gy * 0.16;
      };

      container.addEventListener('pointermove', onPointerMove);
      container.addEventListener('pointerleave', onPointerLeave);
      const canAutoGyro =
        tier !== 'desktop' &&
        typeof window.DeviceOrientationEvent !== 'undefined' &&
        typeof window.DeviceOrientationEvent.requestPermission !== 'function';
      if (canAutoGyro) {
        window.addEventListener('deviceorientation', onDeviceOrientation);
      }

      const onResize = () => {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        updateCameraDistance(w, h);
        renderer.setSize(w, h);
        if (composer) composer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      // Timer (r183+) dengan fallback aman ke Clock
      const timer = typeof THREE.Timer === 'function' ? new THREE.Timer() : new THREE.Clock();
      if (typeof timer.connect === 'function') timer.connect(document);

      const CYCLE_SEC = 14;
      let curTiltX = 0;
      let curTiltY = 0;

      const animate = () => {
        if (typeof timer.update === 'function') timer.update();
        const t = typeof timer.getElapsed === 'function' ? timer.getElapsed() : timer.getElapsedTime();

        if (!reducedMotion) {
          // Raycaster check saat pointer aktif
          if (pointerActive) {
            raycaster.setFromCamera(pointerNDC, camera);
            const hits = raycaster.intersectObjects([frontMesh, backMesh, frameMesh], false);
            hovered = hits.length > 0;
          }

          // Smooth emissive highlight saat di-hover
          const targetEmissive = hovered ? 2.15 : 1.45;
          frameMat.emissiveIntensity = THREE.MathUtils.lerp(frameMat.emissiveIntensity, targetEmissive, 0.08);

          // Animasi flip 360° (jeda singkat di sisi depan ~30% siklus, lalu ease-in-out)
          const u = (t % CYCLE_SEC) / CYCLE_SEC;
          const flipY = u < 0.28 ? 0 : easeInOutCubic((u - 0.28) / 0.72) * Math.PI * 2;

          // Floating sine + tilt
          curTiltX = THREE.MathUtils.lerp(curTiltX, targetTiltX, 0.08);
          curTiltY = THREE.MathUtils.lerp(curTiltY, targetTiltY, 0.08);

          posterGroup.position.y = basePosterY + Math.sin(t * 1.25) * 0.075;
          posterGroup.rotation.y = flipY + curTiltY;
          posterGroup.rotation.x = Math.sin(t * 0.8) * 0.035 + curTiltX;
          posterGroup.rotation.z = Math.cos(t * 0.65) * 0.022;

          // Gerak partikel latar & bola orbit
          const posAttr = particleGeo.attributes.position;
          for (let i = 0; i < particleCount; i += 1) {
            let y = posAttr.getY(i) + speeds[i] * 0.004;
            if (y > 3.8) y = -3.8;
            posAttr.setY(i, y);
          }
          posAttr.needsUpdate = true;
          particles.rotation.y = t * 0.025 + curTiltY * 0.15;

          orbitingSpheres.forEach((s) => {
            const ang = t * s.speed + (s.idx / orbitingSpheres.length) * Math.PI * 2;
            s.mesh.position.set(
              Math.cos(ang) * s.radius,
              Math.sin(ang * 1.1) * 0.62,
              Math.sin(ang) * (s.radius * 0.55)
            );
          });

          pointA.position.x = Math.cos(t * 0.7) * 2.6;
          pointA.position.y = Math.sin(t * 0.9) * 1.4;
        }

        if (composer) composer.render();
        else renderer.render(scene, camera);
      };

      renderer.setAnimationLoop(animate);

      return () => {
        renderer.setAnimationLoop(null);
        window.removeEventListener('resize', onResize);
        container.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerleave', onPointerLeave);
        if (canAutoGyro) {
          window.removeEventListener('deviceorientation', onDeviceOrientation);
        }
        if (typeof timer.dispose === 'function') timer.dispose();

        posterTex.dispose();
        backTex.dispose();
        alphaMask.dispose();
        spriteTex.dispose();

        scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              for (const val of Object.values(m)) {
                if (val?.isTexture) val.dispose();
              }
              m.dispose();
            });
          }
        });

        if (composer) composer.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      onWebGLUnavailable?.();
      return undefined;
    }
  }, [posterUrl, onWebGLUnavailable]);

  return <div ref={containerRef} className="w-full h-full" />;
}
