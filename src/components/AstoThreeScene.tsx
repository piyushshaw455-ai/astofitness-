import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface AstoThreeSceneProps {
  onFirstInteract?: () => void;
  resetSignal?: number;
}

function createKnurlTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    const step = 8;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        ctx.fillStyle = (x + y) % (step * 2) === 0 ? '#b8b8b8' : '#4a4a4a';
        ctx.beginPath();
        ctx.moveTo(x + step / 2, y);
        ctx.lineTo(x + step, y + step / 2);
        ctx.lineTo(x + step / 2, y + step);
        ctx.lineTo(x, y + step / 2);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 4);
  return tex;
}

function createRadialBrushedTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 420; i++) {
      const y = Math.random() * size;
      const alpha = 0.03 + Math.random() * 0.06;
      ctx.fillStyle = `rgba(248, 250, 252, ${alpha})`;
      ctx.fillRect(0, y, size, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.55)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

export const AstoThreeScene: React.FC<AstoThreeSceneProps> = ({
  onFirstInteract,
  resetSignal = 0,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const resetCameraFnRef = useRef<(() => void) | null>(null);
  const onFirstInteractRef = useRef(onFirstInteract);
  onFirstInteractRef.current = onFirstInteract;

  useEffect(() => {
    if (resetSignal > 0 && resetCameraFnRef.current) {
      resetCameraFnRef.current();
    }
  }, [resetSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = width < 768;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      isMobile ? 46 : 38,
      width / height,
      0.1,
      50
    );

    const defaultCamPos = new THREE.Vector3(
      isMobile ? 2.1 : 2.35,
      isMobile ? 1.45 : 1.35,
      isMobile ? 5.6 : 4.65
    );
    const defaultTarget = new THREE.Vector3(0, isMobile ? -0.15 : -0.05, 0);

    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';

    container.appendChild(renderer.domElement);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 3.0;
    controls.maxDistance = 8.2;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.42;

    let hasInteracted = false;
    let isResetting = false;

    const handleControlStart = () => {
      isResetting = false;
      if (!hasInteracted) {
        hasInteracted = true;
        onFirstInteractRef.current?.();
      }
    };
    controls.addEventListener('start', handleControlStart);

    resetCameraFnRef.current = () => {
      isResetting = true;
    };

    const handleDoubleClick = () => {
      isResetting = true;
    };
    renderer.domElement.addEventListener('dblclick', handleDoubleClick);

    // Procedural Textures
    const knurlTex = createKnurlTexture();
    const brushedTex = createRadialBrushedTexture();
    const particleTex = createParticleTexture();

    // Shared Materials
    const carbonPlateMat = new THREE.MeshStandardMaterial({
      color: 0x111114,
      roughness: 0.36,
      metalness: 0.72,
      roughnessMap: brushedTex,
    });

    const matteObsidianMat = new THREE.MeshStandardMaterial({
      color: 0x0a0a0c,
      roughness: 0.62,
      metalness: 0.38,
    });

    const steelShaftMat = new THREE.MeshStandardMaterial({
      color: 0xd8dee6,
      roughness: 0.26,
      metalness: 0.92,
      bumpMap: knurlTex,
      bumpScale: 0.015,
    });

    const polishedChromeMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.14,
      metalness: 0.96,
    });

    const crimsonAnodizedMat = new THREE.MeshStandardMaterial({
      color: 0xd90429,
      roughness: 0.24,
      metalness: 0.78,
      emissive: 0x52000d,
      emissiveIntensity: 0.55,
    });

    const liquidGlassRingMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.72,
      transparent: true,
      opacity: 0.38,
      ior: 1.48,
      thickness: 0.4,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    // Main Sculptural Group (elevated slightly so it frames clearly above/around the CTA)
    const sculptureRoot = new THREE.Group();
    sculptureRoot.position.set(0, isMobile ? 0.68 : 0.62, 0);
    scene.add(sculptureRoot);

    const barbellGroup = new THREE.Group();
    barbellGroup.rotation.z = -0.075;
    barbellGroup.rotation.y = 0.24;
    sculptureRoot.add(barbellGroup);

    // 1. Barbell Central Shaft (along X axis)
    const shaftGeom = new THREE.CylinderGeometry(0.036, 0.036, 2.75, 32);
    shaftGeom.rotateZ(Math.PI / 2);
    const shaftMesh = new THREE.Mesh(shaftGeom, steelShaftMat);
    shaftMesh.castShadow = true;
    shaftMesh.receiveShadow = true;
    barbellGroup.add(shaftMesh);

    // Center crimson grip marker band
    const centerBandGeom = new THREE.CylinderGeometry(0.038, 0.038, 0.045, 32);
    centerBandGeom.rotateZ(Math.PI / 2);
    const centerBand = new THREE.Mesh(centerBandGeom, crimsonAnodizedMat);
    barbellGroup.add(centerBand);

    // Helper to build each side's sleeve, collars, and calibrated bumper plates
    const buildBarbellSide = (dir: 1 | -1) => {
      const sideGroup = new THREE.Group();

      // Inner shoulder stop collar
      const stopGeom = new THREE.CylinderGeometry(0.072, 0.072, 0.055, 36);
      stopGeom.rotateZ(Math.PI / 2);
      const stopMesh = new THREE.Mesh(stopGeom, polishedChromeMat);
      stopMesh.position.x = dir * 1.12;
      stopMesh.castShadow = true;
      sideGroup.add(stopMesh);

      // Crimson accent groove on shoulder stop
      const stopAccentGeom = new THREE.CylinderGeometry(0.074, 0.074, 0.014, 36);
      stopAccentGeom.rotateZ(Math.PI / 2);
      const stopAccent = new THREE.Mesh(stopAccentGeom, crimsonAnodizedMat);
      stopAccent.position.x = dir * 1.12;
      sideGroup.add(stopAccent);

      // Loading sleeve
      const sleeveGeom = new THREE.CylinderGeometry(0.056, 0.056, 0.66, 32);
      sleeveGeom.rotateZ(Math.PI / 2);
      const sleeveMesh = new THREE.Mesh(sleeveGeom, polishedChromeMat);
      sleeveMesh.position.x = dir * 1.46;
      sleeveMesh.castShadow = true;
      sideGroup.add(sleeveMesh);

      // Calibrated Plates (25kg outer profile, 20kg, 15kg)
      const plateSpecs = [
        { offset: 1.24, radius: 0.54, width: 0.088, rimRadius: 0.543, hasCrimsonRing: true },
        { offset: 1.355, radius: 0.49, width: 0.078, rimRadius: 0.493, hasCrimsonRing: false },
        { offset: 1.455, radius: 0.42, width: 0.068, rimRadius: 0.423, hasCrimsonRing: true },
      ];

      plateSpecs.forEach((spec, idx) => {
        const plateUnit = new THREE.Group();
        plateUnit.position.x = dir * spec.offset;

        // Outer rubberized/carbon disc
        const discGeom = new THREE.CylinderGeometry(
          spec.radius,
          spec.radius,
          spec.width,
          56
        );
        discGeom.rotateZ(Math.PI / 2);
        const discMesh = new THREE.Mesh(
          discGeom,
          idx === 1 ? matteObsidianMat : carbonPlateMat
        );
        discMesh.castShadow = true;
        discMesh.receiveShadow = true;
        plateUnit.add(discMesh);

        // Recessed inner face ring
        const innerFaceGeom = new THREE.CylinderGeometry(
          spec.radius * 0.72,
          spec.radius * 0.72,
          spec.width + 0.006,
          48
        );
        innerFaceGeom.rotateZ(Math.PI / 2);
        const innerFace = new THREE.Mesh(innerFaceGeom, matteObsidianMat);
        plateUnit.add(innerFace);

        // Precision machined hub collar
        const hubGeom = new THREE.CylinderGeometry(0.115, 0.115, spec.width + 0.014, 36);
        hubGeom.rotateZ(Math.PI / 2);
        const hubMesh = new THREE.Mesh(hubGeom, polishedChromeMat);
        plateUnit.add(hubMesh);

        // Crimson anodized calibration ring
        if (spec.hasCrimsonRing) {
          const ringGeom = new THREE.TorusGeometry(spec.radius * 0.72, 0.009, 14, 56);
          ringGeom.rotateY(Math.PI / 2);
          const ringOut = new THREE.Mesh(ringGeom, crimsonAnodizedMat);
          ringOut.position.x = dir * (spec.width / 2 + 0.002);
          plateUnit.add(ringOut);

          const ringIn = new THREE.Mesh(ringGeom, crimsonAnodizedMat);
          ringIn.position.x = -dir * (spec.width / 2 + 0.002);
          plateUnit.add(ringIn);
        }

        // Specular white rim bevel
        const bevelGeom = new THREE.TorusGeometry(spec.rimRadius, 0.0045, 10, 56);
        bevelGeom.rotateY(Math.PI / 2);
        const bevelMesh = new THREE.Mesh(bevelGeom, polishedChromeMat);
        plateUnit.add(bevelMesh);

        sideGroup.add(plateUnit);
      });

      // Outer Competition Lock Collar
      const lockGeom = new THREE.CylinderGeometry(0.088, 0.088, 0.072, 36);
      lockGeom.rotateZ(Math.PI / 2);
      const lockMesh = new THREE.Mesh(lockGeom, crimsonAnodizedMat);
      lockMesh.position.x = dir * 1.565;
      lockMesh.castShadow = true;
      sideGroup.add(lockMesh);

      const lockCapGeom = new THREE.CylinderGeometry(0.068, 0.068, 0.08, 32);
      lockCapGeom.rotateZ(Math.PI / 2);
      const lockCap = new THREE.Mesh(lockCapGeom, polishedChromeMat);
      lockCap.position.x = dir * 1.565;
      sideGroup.add(lockCap);

      return sideGroup;
    };

    barbellGroup.add(buildBarbellSide(1));
    barbellGroup.add(buildBarbellSide(-1));

    // 2. Sculptural Floating Glass & Crimson Architectural Halo Rings
    const haloGroup = new THREE.Group();
    sculptureRoot.add(haloGroup);

    const glassHaloGeom = new THREE.TorusGeometry(1.42, 0.014, 20, 96);
    const glassHalo = new THREE.Mesh(glassHaloGeom, liquidGlassRingMat);
    glassHalo.rotation.x = Math.PI * 0.42;
    glassHalo.rotation.y = -0.18;
    haloGroup.add(glassHalo);

    const crimsonArcGeom = new THREE.TorusGeometry(1.48, 0.005, 12, 96, Math.PI * 0.85);
    const crimsonArc = new THREE.Mesh(crimsonArcGeom, crimsonAnodizedMat);
    crimsonArc.rotation.x = Math.PI * 0.42;
    crimsonArc.rotation.y = -0.18;
    crimsonArc.rotation.z = 0.6;
    haloGroup.add(crimsonArc);

    // 3. Soft Shadow-Catcher Stage Floor (transparent over video, catches real shadows)
    const shadowFloorGeom = new THREE.PlaneGeometry(14, 14);
    shadowFloorGeom.rotateX(-Math.PI / 2);
    const shadowFloorMat = new THREE.ShadowMaterial({
      color: 0x000000,
      opacity: 0.62,
    });
    const shadowFloor = new THREE.Mesh(shadowFloorGeom, shadowFloorMat);
    shadowFloor.position.y = -0.78;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // Subtle grounded architectural stage rings on floor
    const stageRingGeom = new THREE.RingGeometry(1.75, 1.77, 96);
    stageRingGeom.rotateX(-Math.PI / 2);
    const stageRingMat = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide,
    });
    const stageRing = new THREE.Mesh(stageRingGeom, stageRingMat);
    stageRing.position.y = -0.775;
    scene.add(stageRing);

    const stageCrimsonRingGeom = new THREE.RingGeometry(1.22, 1.232, 96);
    stageCrimsonRingGeom.rotateX(-Math.PI / 2);
    const stageCrimsonRingMat = new THREE.MeshBasicMaterial({
      color: 0xd90429,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const stageCrimsonRing = new THREE.Mesh(stageCrimsonRingGeom, stageCrimsonRingMat);
    stageCrimsonRing.position.y = -0.773;
    scene.add(stageCrimsonRing);

    // 4. Atmospheric Chalk & Ember Micro-Particles
    const particleCount = isMobile ? 75 : 130;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);

    const colorWhite = new THREE.Color(0xf8fafc);
    const colorCrimson = new THREE.Color(0xd90429);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8.5;
      positions[i * 3 + 1] = -0.8 + Math.random() * 4.0;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.5;
      speeds[i] = 0.08 + Math.random() * 0.22;

      const c = Math.random() > 0.72 ? colorCrimson : colorWhite;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particleGeom = new THREE.BufferGeometry();
    particleGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.065,
      map: particleTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeom, particleMat);
    scene.add(particles);

    // 5. Soft Dynamic Lighting with Shadows
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x0a0a0b, 0.55);
    scene.add(hemiLight);

    const keySpot = new THREE.SpotLight(0xf8fafc, 68, 16, Math.PI * 0.28, 0.75, 1.4);
    keySpot.position.set(1.8, 4.8, 2.4);
    keySpot.castShadow = true;
    keySpot.shadow.mapSize.width = 1024;
    keySpot.shadow.mapSize.height = 1024;
    keySpot.shadow.camera.near = 1.0;
    keySpot.shadow.camera.far = 11;
    keySpot.shadow.bias = -0.0004;
    keySpot.target.position.set(0, 0.2, 0);
    scene.add(keySpot);
    scene.add(keySpot.target);

    const coolRimLight = new THREE.DirectionalLight(0xe2e8f0, 1.9);
    coolRimLight.position.set(-3.5, 2.2, -3.0);
    scene.add(coolRimLight);

    const crimsonRimLight = new THREE.PointLight(0xd90429, 22, 10, 1.6);
    crimsonRimLight.position.set(-2.2, 0.9, 1.8);
    scene.add(crimsonRimLight);

    const crimsonUnderLight = new THREE.PointLight(0xd90429, 10, 7, 1.8);
    crimsonUnderLight.position.set(1.8, -0.35, -1.6);
    scene.add(crimsonUnderLight);

    // Subtle pointer parallax
    const pointer = new THREE.Vector2(0, 0);
    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const mobile = w < 768;
      camera.fov = mobile ? 46 : 38;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop (60fps)
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Gentle ambient levitation & rotation
      barbellGroup.position.y = Math.sin(elapsed * 0.9) * 0.065;
      barbellGroup.rotation.x = Math.sin(elapsed * 0.55) * 0.035 + pointer.y * 0.03;
      barbellGroup.rotation.y = 0.24 + Math.sin(elapsed * 0.35) * 0.04 + pointer.x * 0.05;

      // Subtle architectural halo counter-rotation
      haloGroup.rotation.z = elapsed * 0.14;
      crimsonArc.rotation.z = 0.6 - elapsed * 0.22;

      // Dynamic breathing crimson rim lights
      crimsonRimLight.position.x = Math.cos(elapsed * 0.55) * 2.5;
      crimsonRimLight.position.z = Math.sin(elapsed * 0.55) * 2.2;
      crimsonRimLight.intensity = 20 + Math.sin(elapsed * 1.4) * 4;

      crimsonUnderLight.intensity = 9 + Math.cos(elapsed * 1.1) * 3;

      // Drift chalk/ember particles upward gently
      const posAttr = particleGeom.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        arr[i * 3 + 1] += speeds[i] * 0.008;
        arr[i * 3] += Math.sin(elapsed * 0.6 + i) * 0.0009;
        if (arr[i * 3 + 1] > 3.2) {
          arr[i * 3 + 1] = -0.8;
        }
      }
      posAttr.needsUpdate = true;

      // Smooth camera reset on double-click or reset trigger
      if (isResetting) {
        camera.position.lerp(defaultCamPos, 0.08);
        controls.target.lerp(defaultTarget, 0.08);
        if (
          camera.position.distanceTo(defaultCamPos) < 0.02 &&
          controls.target.distanceTo(defaultTarget) < 0.02
        ) {
          camera.position.copy(defaultCamPos);
          controls.target.copy(defaultTarget);
          isResetting = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      controls.removeEventListener('start', handleControlStart);
      renderer.domElement.removeEventListener('dblclick', handleDoubleClick);
      controls.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      knurlTex.dispose();
      brushedTex.dispose();
      particleTex.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D ASTO FITNESS Olympic barbell scene"
      className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing"
    />
  );
};
