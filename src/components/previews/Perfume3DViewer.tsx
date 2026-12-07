/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { PerfumeConfig, ProductOptionRecord } from '../../shared/types';

interface Perfume3DViewerProps {
  config: PerfumeConfig;
  options: ProductOptionRecord[];
}

export function Perfume3DViewer({ config, options }: Perfume3DViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [cameraView, setCameraView] = useState<'front' | 'side' | 'top' | 'isometric'>('isometric');

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

  const glassMeshRef = useRef<THREE.Mesh | null>(null);
  const liquidMeshRef = useRef<THREE.Mesh | null>(null);
  const capMeshRef = useRef<THREE.Mesh | null>(null);
  const labelMeshRef = useRef<THREE.Mesh | null>(null);
  const labelMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Detect software WebGL
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color('#FFF5F8');

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.8, 4.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.minDistance = 2.0;
    controls.maxDistance = 8.0;
    controlsRef.current = controls;

    // Studio Environment Lighting
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const ambientLight = new THREE.AmbientLight(0xfff0f4, 1.4);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = !isSoftwareGl;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffd1dc, 1.2);
    fillLight.position.set(-4, 3, -3);
    scene.add(fillLight);

    // Ceramic Display Pedestal
    const pedestalGeo = new THREE.CylinderGeometry(1.6, 1.7, 0.2, 48);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0xfff9f2,
      roughness: 0.3,
      metalness: 0.1,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -1.35;
    pedestal.receiveShadow = true;
    scene.add(pedestal);

    // Bottle Group
    const bottleGroup = new THREE.Group();
    scene.add(bottleGroup);

    // 1. Perfume Liquid Mesh
    const liquidGeo = new THREE.CylinderGeometry(0.76, 0.84, 1.25, 48);
    const liquidMat = new THREE.MeshStandardMaterial({
      color: 0xf5d98a,
      roughness: 0.2,
      metalness: 0.1,
      transparent: false,
    });
    const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
    liquidMesh.position.y = -0.4;
    bottleGroup.add(liquidMesh);
    liquidMeshRef.current = liquidMesh;

    // 2. Bottle Glass Mesh
    const glassGeo = new THREE.CylinderGeometry(0.85, 0.95, 1.9, 48);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.05,
      roughness: 0.1,
      transmission: isSoftwareGl ? 0 : 0.88,
      thickness: 1.0,
      ior: 1.5,
      transparent: true,
      opacity: isSoftwareGl ? 0.35 : 0.92,
      depthWrite: false,
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.position.y = -0.15;
    glassMesh.castShadow = true;
    bottleGroup.add(glassMesh);
    glassMeshRef.current = glassMesh;

    // 3. Bottle Neck & Cap Mesh
    const neckGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.35, 32);
    const capMat = new THREE.MeshStandardMaterial({
      color: 0xf0c05a,
      metalness: 0.85,
      roughness: 0.2,
    });
    const neckMesh = new THREE.Mesh(neckGeo, capMat);
    neckMesh.position.y = 0.92;
    bottleGroup.add(neckMesh);

    const capGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.5, 32);
    const capMesh = new THREE.Mesh(capGeo, capMat);
    capMesh.position.y = 1.25;
    capMesh.castShadow = true;
    bottleGroup.add(capMesh);
    capMeshRef.current = capMesh;

    // 4. Curved Cylinder Sector Label Mesh (Unmirrored and crisp)
    const labelGeo = new THREE.CylinderGeometry(0.865, 0.865, 1.05, 64, 1, true, -Math.PI / 6, Math.PI / 3);
    const labelMat = new THREE.MeshBasicMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: true,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.set(0, -0.12, 0);
    labelMesh.renderOrder = 3;
    bottleGroup.add(labelMesh);
    labelMeshRef.current = labelMesh;
    labelMatRef.current = labelMat;

    // Render loop
    let reqId = 0;
    const animate = () => {
      reqId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(reqId);
      controls.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Synchronise configuration changes in real time (High-res unmirrored canvas texture)
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const bottleGroup = scene.children.find((c) => c instanceof THREE.Group);
    if (bottleGroup) {
      const scaleY = config.bottleSize === '15ml' ? 0.82 : config.bottleSize === '50ml' ? 1.18 : 1.0;
      bottleGroup.scale.set(scaleY, scaleY, scaleY);
    }

    if (liquidMeshRef.current) {
      const liquidMat = liquidMeshRef.current.material as THREE.MeshStandardMaterial;
      const liquidOpt = options.find(
        (o) => o.productSlug === 'perfume' && o.groupKey === 'liquid_color' && o.optionKey === config.liquidColor
      );
      if (liquidOpt?.colorHex) {
        liquidMat.color.set(liquidOpt.colorHex);
      }
    }

    if (glassMeshRef.current) {
      const glassMat = glassMeshRef.current.material as THREE.MeshPhysicalMaterial;
      const matKey = config.bottleMaterial || 'clear_glass';
      if (matKey === 'frosted_glass') {
        glassMat.roughness = 0.5;
        glassMat.transmission = 0.6;
        glassMat.color.set(0xffffff);
      } else if (matKey === 'amber_glass') {
        glassMat.roughness = 0.15;
        glassMat.transmission = 0.8;
        glassMat.color.set(0xd98a1a);
      } else if (matKey === 'pink_glass') {
        glassMat.roughness = 0.15;
        glassMat.transmission = 0.85;
        glassMat.color.set(0xffd1dc);
      } else {
        glassMat.roughness = 0.1;
        glassMat.transmission = 0.88;
        glassMat.color.set(0xffffff);
      }
    }

    if (labelMeshRef.current && labelMatRef.current) {
      // High-resolution canvas for ultra-crisp text
      const canvas = document.createElement('canvas');
      canvas.width = 2048;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const isDirectPrint = config.printStyle === 'direct_print';
        
        if (!isDirectPrint) {
          ctx.fillStyle = '#FFFDFB';
          ctx.beginPath();
          ctx.roundRect(280, 120, 1488, 784, 56);
          ctx.fill();
          ctx.lineWidth = 12;
          ctx.strokeStyle = '#D64572';
          ctx.stroke();
        } else {
          ctx.clearRect(0, 0, 2048, 1024);
        }

        ctx.fillStyle = isDirectPrint ? '#3E2733' : '#7A5C6B';
        ctx.font = 'bold 64px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BANANA YOGURT BOUTIQUE', 1024, 280);

        ctx.fillStyle = '#3E2733';
        ctx.font = 'bold 136px serif';
        const displayName = (config.customBottleName || 'YOUR NAME').slice(0, 22);
        ctx.fillText(displayName, 1024, 490);

        ctx.fillStyle = '#D64572';
        ctx.font = 'bold 72px system-ui, sans-serif';
        ctx.fillText('1-OF-1 BESPOKE BLEND', 1024, 660);

        ctx.fillStyle = isDirectPrint ? '#57534E' : '#7A5C6B';
        ctx.font = '56px monospace';
        const sizeShort = config.bottleSize.toUpperCase();
        ctx.fillText(`CUSTOM STICKER · ${sizeShort}`, 1024, 810);

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        // Unmirrored forward-facing repeat mapping
        texture.wrapS = THREE.ClampToEdgeWrapping;
        texture.repeat.set(1, 1);
        
        labelMatRef.current.map = texture;
        labelMatRef.current.needsUpdate = true;
      }
    }
  }, [config, options]);

  const setAngle = (view: 'front' | 'side' | 'top' | 'isometric') => {
    setCameraView(view);
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    if (view === 'front') {
      camera.position.set(0, 0, 4.5);
    } else if (view === 'side') {
      camera.position.set(4.5, 0, 0);
    } else if (view === 'top') {
      camera.position.set(0, 5.2, 0.01);
    } else {
      camera.position.set(2.8, 2.2, 3.8);
    }
    controls.target.set(0, 0, 0);
    controls.update();
  };

  return (
    <div className="relative w-full aspect-[4/3] bg-[#FFF5F8] border-2 border-[#F4D5DF] rounded-3xl overflow-hidden shadow-xs flex flex-col">
      <div ref={containerRef} data-testid="live-product-preview" className="w-full flex-1 cursor-grab active:cursor-grabbing" />

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 p-1 bg-white/90 backdrop-blur-sm rounded-full border-2 border-[#F4D5DF] shadow-xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A5C6B] px-2.5 hidden sm:inline">
          View:
        </span>
        {(['isometric', 'front', 'side', 'top'] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setAngle(v)}
            className={`px-3 py-1 text-[11px] font-bold rounded-full transition-colors cursor-pointer capitalize ${
              cameraView === v
                ? 'bg-[#D64572] text-white shadow-xs'
                : 'text-[#7A5C6B] hover:text-[#3E2733]'
            }`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}
