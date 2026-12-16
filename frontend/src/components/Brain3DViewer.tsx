import { useEffect, useRef, useState } from "react";
import { Brain } from "lucide-react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

interface Brain3DViewerProps {
  dark?: boolean;
  thinking?: boolean;
  awakening?: boolean;
  active?: boolean;
  modelUrl?: string;
}

type LoadState = "loading" | "ready" | "error";

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (!mat) return;
    const materials = Array.isArray(mat) ? mat : [mat];
    for (const m of materials) {
      const stdMat = m as THREE.MeshStandardMaterial;
      const textureKeys: (keyof THREE.MeshStandardMaterial)[] = [
        "map",
        "normalMap",
        "roughnessMap",
        "metalnessMap",
        "aoMap",
        "emissiveMap",
        "alphaMap",
        "bumpMap",
      ];
      for (const key of textureKeys) {
        const tex = stdMat[key];
        if (tex && tex instanceof THREE.Texture) {
          tex.dispose();
        }
      }
      m.dispose();
    }
  });
}

export function Brain3DViewer({
  dark = true,
  thinking = false,
  awakening = false,
  active = false,
  modelUrl = "/models/brain.glb",
}: Brain3DViewerProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");

  const stateRef = useRef({ dark, thinking, awakening, active });
  stateRef.current = { dark, thinking, awakening, active };

  useEffect(() => {
    const host = canvasHostRef.current;
    const stage = stageRef.current;
    if (!host || !stage) return;

    let cancelled = false;
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setLoadState("error");
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = stateRef.current.dark ? 0.96 : 0.92;
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(host.clientWidth, 120);
    const height = Math.max(host.clientHeight, 120);
    renderer.setSize(width, height, false);
    renderer.domElement.className = "brain3d-canvas";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(0, 0.04, 3.25);

    // Cybernetic neon rig (avoid overexposing white albedo)
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x050914, 0.52);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0x7dd3fc, 0.72);
    keyLight.position.set(2.0, 2.5, 3.0);
    scene.add(keyLight);

    const cyanRim = new THREE.PointLight(0x00e5ff, 5.4, 14);
    cyanRim.position.set(-2.1, 0.9, 2.1);
    scene.add(cyanRim);

    const limeRim = new THREE.PointLight(0xc8ff1a, 3.4, 14);
    limeRim.position.set(2.1, -1.0, 1.9);
    scene.add(limeRim);

    const cobaltBack = new THREE.PointLight(0x2563eb, 4.2, 14);
    cobaltBack.position.set(0, 1.4, -2.2);
    scene.add(cobaltBack);

    const pivot = new THREE.Group();
    scene.add(pivot);

    let loadedModel: THREE.Object3D | null = null;
    const emissiveMaterials: THREE.MeshStandardMaterial[] = [];
    const neonCyan = new THREE.Color(0x00d4ff);
    const neonCobalt = new THREE.Color(0x0ea5e9);

    const loader = new GLTFLoader();

    loader.load(
      modelUrl,
      (gltf) => {
        if (cancelled) {
          disposeObject3D(gltf.scene);
          return;
        }

        const model = gltf.scene;

        // Tune materials for cybernetic neon contrast instead of flat white glare
        model.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh || !mesh.material) return;
          const mats = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];

          for (const m of mats) {
            const std = m as THREE.MeshStandardMaterial;
            if (!std || !std.isMeshStandardMaterial) continue;

            if (std.color) {
              std.color.multiplyScalar(0.5).lerp(neonCobalt, 0.42);
            }
            std.emissive = neonCyan.clone();
            if (std.map && !std.emissiveMap) {
              std.emissiveMap = std.map;
            }
            std.emissiveIntensity = 0.72;
            std.metalness = Math.min(std.metalness ?? 0.35, 0.45);
            std.roughness = Math.max(std.roughness ?? 0.4, 0.28);
            std.needsUpdate = true;
            emissiveMaterials.push(std);
          }
        });

        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const targetSize = 1.92;
        const scale = targetSize / maxDim;

        model.scale.setScalar(scale);
        model.position.set(
          -center.x * scale,
          -center.y * scale,
          -center.z * scale
        );

        pivot.add(model);
        loadedModel = model;
        setLoadState("ready");
      },
      undefined,
      () => {
        if (!cancelled) {
          setLoadState("error");
        }
      }
    );

    let targetTiltX = 0;
    let targetTiltY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetTiltY = THREE.MathUtils.clamp(nx * 0.35, -0.35, 0.35);
      targetTiltX = THREE.MathUtils.clamp(ny * 0.25, -0.25, 0.25);
    };

    const handlePointerLeave = () => {
      targetTiltX = 0;
      targetTiltY = 0;
    };

    stage.addEventListener("pointermove", handlePointerMove, { passive: true });
    stage.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.round(entry.contentRect.width), 80);
        const h = Math.max(Math.round(entry.contentRect.height), 80);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(host);

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(stage);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = 0;
    let lastTime = performance.now();
    let spinAngle = 0;

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!isVisible || document.hidden) return;

      const {
        dark: isDark,
        thinking: isThinking,
        awakening: isAwakening,
        active: isActive,
      } = stateRef.current;

      renderer.toneMappingExposure = isDark ? 0.96 : 0.92;
      hemiLight.intensity = isDark ? 0.5 : 0.72;

      const pulseWave = motionQuery.matches
        ? 0
        : (Math.sin(now * 0.0032) + 1) * 0.5;

      cyanRim.intensity =
        (isThinking || isAwakening ? 7.2 : isActive ? 5.8 : 5.0) +
        pulseWave * 1.4;
      limeRim.intensity =
        (isThinking || isAwakening ? 5.2 : isActive ? 3.8 : 3.1) +
        pulseWave * 1.1;

      const baseEmissive =
        isThinking || isAwakening ? 1.05 : isActive ? 0.85 : 0.68;
      const emissiveVal = baseEmissive + pulseWave * 0.28;
      for (const mat of emissiveMaterials) {
        mat.emissiveIntensity = emissiveVal;
      }

      const speed = motionQuery.matches
        ? 0.05
        : isAwakening
          ? 2.2
          : isThinking
            ? 1.15
            : isActive
              ? 0.55
              : 0.42;

      spinAngle += dt * speed;
      pivot.rotation.y += (spinAngle + targetTiltY - pivot.rotation.y) * 0.14;
      pivot.rotation.x += (targetTiltX - pivot.rotation.x) * 0.1;

      if (!motionQuery.matches) {
        const bobAmp = isThinking || isAwakening ? 0.055 : 0.038;
        pivot.position.y = Math.sin(now * 0.002) * bobAmp;
      } else {
        pivot.position.y = 0;
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener("pointermove", handlePointerMove);
      stage.removeEventListener("pointerleave", handlePointerLeave);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();

      if (loadedModel) {
        pivot.remove(loadedModel);
        disposeObject3D(loadedModel);
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [modelUrl]);

  return (
    <div
      ref={stageRef}
      className={`brain3d-stage ${loadState === "ready" ? "is-ready" : ""}`}
    >
      <div ref={canvasHostRef} className="brain3d-canvas-host" />
      {loadState !== "ready" && (
        <div className="brain3d-fallback" aria-hidden="true">
          <Brain size={72} strokeWidth={1.3} />
          {loadState === "loading" && <span className="brain3d-loading-ring" />}
        </div>
      )}
    </div>
  );
}
