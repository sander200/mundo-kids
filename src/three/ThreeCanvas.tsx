import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  createExplorerCharacter,
  createParkFriend,
  createCartoonTree,
  createMushroomTrampoline,
  createShapePedestal,
  createLetterAnimalPedestal,
  createRainbowMesh,
  createPlaygroundSlide,
  createStarGeometry,
  PlayableCharacterRig,
} from './proceduralModels';
import { ExplorerConfig, GameMode, Language, LetterOption, TaskState } from '../types/game';
import { soundEffects } from '../audio/soundEffects';

interface ThreeCanvasProps {
  explorerConfig: ExplorerConfig;
  currentMode: GameMode;
  task: TaskState;
  lang: Language;
  activeLetters: LetterOption[];
  hintSignal?: number;
  isTvMode?: boolean;
  tvSelectedIndex?: number;
  tvConfirmSignal?: number;
  onSelectShape?: (shape: string, color: number) => void;
  onCollectStar?: (newCount: number) => void;
  onCountApple?: (currentCount: number) => void;
  onSelectLetter?: (letter: string) => void;
  onGreetFriend?: (friendName: string) => void;
  joystickVector?: { x: number; y: number };
  triggerJumpSignal?: number;
}

export const ThreeCanvas: React.FC<ThreeCanvasProps> = ({
  explorerConfig,
  currentMode,
  task,
  lang,
  activeLetters,
  hintSignal,
  isTvMode = false,
  tvSelectedIndex = 0,
  tvConfirmSignal = 0,
  onSelectShape,
  onCollectStar,
  onCountApple,
  onSelectLetter,
  onGreetFriend,
  joystickVector,
  triggerJumpSignal,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const modeRef = useRef<GameMode>(currentMode);
  modeRef.current = currentMode;

  const taskRef = useRef<TaskState>(task);
  taskRef.current = task;

  const langRef = useRef<Language>(lang);
  langRef.current = lang;

  const activeLettersRef = useRef<LetterOption[]>(activeLetters);
  activeLettersRef.current = activeLetters;

  const isTvModeRef = useRef<boolean>(isTvMode);
  isTvModeRef.current = isTvMode;

  const tvSelectedIndexRef = useRef<number>(tvSelectedIndex);
  tvSelectedIndexRef.current = tvSelectedIndex;

  const joystickRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  if (joystickVector) {
    joystickRef.current = joystickVector;
  }

  const jumpRequestRef = useRef<boolean>(false);
  const lastJumpSignal = useRef<number>(0);
  if (triggerJumpSignal && triggerJumpSignal !== lastJumpSignal.current) {
    lastJumpSignal.current = triggerJumpSignal;
    jumpRequestRef.current = true;
  }

  const callbacksRef = useRef({
    onSelectShape,
    onCollectStar,
    onCountApple,
    onSelectLetter,
    onGreetFriend,
  });
  callbacksRef.current = {
    onSelectShape,
    onCollectStar,
    onCountApple,
    onSelectLetter,
    onGreetFriend,
  };

  const sceneHooksRef = useRef<{
    rebuildPlayer?: (cfg: ExplorerConfig) => void;
    onModeOrRoundChange?: (mode: GameMode, roundId?: number) => void;
    rebuildLettersAndLabels?: (letters: LetterOption[], currentLang: Language) => void;
    triggerHintPulse?: () => void;
    triggerTvConfirm?: (index: number) => void;
  }>({});

  useEffect(() => {
    sceneHooksRef.current.rebuildPlayer?.(explorerConfig);
  }, [explorerConfig]);

  useEffect(() => {
    sceneHooksRef.current.onModeOrRoundChange?.(currentMode, task.roundId);
  }, [currentMode, task.roundId]);

  useEffect(() => {
    sceneHooksRef.current.rebuildLettersAndLabels?.(activeLetters, lang);
  }, [activeLetters, lang]);

  useEffect(() => {
    if (hintSignal && hintSignal > 0) {
      sceneHooksRef.current.triggerHintPulse?.();
    }
  }, [hintSignal]);

  useEffect(() => {
    if (tvConfirmSignal && tvConfirmSignal > 0) {
      sceneHooksRef.current.triggerTvConfirm?.(tvSelectedIndexRef.current);
    }
  }, [tvConfirmSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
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

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    const skyColor = 0xbbf2f6;
    scene.background = new THREE.Color(skyColor);
    scene.fog = new THREE.FogExp2(skyColor, 0.012);

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      120
    );
    camera.position.set(0, 6.2, 10.5);

    // 2. Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // 3. Studio Environment Map
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
    } catch {}

    // 4. Warm/Cool Studio Lighting
    const sunLight = new THREE.DirectionalLight(0xfff9e6, 1.75);
    sunLight.position.set(14, 24, 16);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 1024;
      sunLight.shadow.mapSize.height = 1024;
      sunLight.shadow.camera.near = 0.5;
      sunLight.shadow.camera.far = 55;
      sunLight.shadow.camera.left = -16;
      sunLight.shadow.camera.right = 16;
      sunLight.shadow.camera.top = 16;
      sunLight.shadow.camera.bottom = -16;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x86efac, 1.15);
    hemiLight.position.set(0, 30, 0);
    scene.add(hemiLight);

    // 5. Island Terrain & Water
    const islandTerrainGroup = new THREE.Group();
    scene.add(islandTerrainGroup);

    const islandMat = new THREE.MeshStandardMaterial({
      color: 0x86efac,
      roughness: 0.75,
      metalness: 0.04,
    });
    const island = new THREE.Mesh(new THREE.CylinderGeometry(16, 20, 2.8, 40), islandMat);
    island.position.y = -1.4;
    island.receiveShadow = true;
    islandTerrainGroup.add(island);

    const stageCircle = new THREE.Mesh(
      new THREE.CylinderGeometry(6.2, 6.4, 0.06, 36),
      new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.8 })
    );
    stageCircle.position.set(0, 0.01, -0.8);
    stageCircle.receiveShadow = true;
    islandTerrainGroup.add(stageCircle);

    const shore = new THREE.Mesh(
      new THREE.CylinderGeometry(19, 23, 1.5, 36),
      new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.85 })
    );
    shore.position.y = -2.2;
    shore.receiveShadow = true;
    islandTerrainGroup.add(shore);

    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 160),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.2,
        metalness: 0.25,
        transparent: true,
        opacity: 0.88,
      })
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -2.5;
    islandTerrainGroup.add(ocean);

    const rainbow = createRainbowMesh();
    scene.add(rainbow);

    // Fluffy Clouds
    const cloudsGroup = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.3,
    });
    for (let c = 0; c < 7; c++) {
      const cGroup = new THREE.Group();
      for (let p = 0; p < 4; p++) {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(1.1 + (p % 2) * 0.5, 12, 12),
          cloudMat
        );
        puff.position.set((p - 1.5) * 1.2, (p % 2) * 0.3, 0);
        cGroup.add(puff);
      }
      const angle = (c / 7) * Math.PI * 2;
      cGroup.position.set(Math.cos(angle) * 24, 11 + (c % 3) * 2, Math.sin(angle) * 24);
      cloudsGroup.add(cGroup);
    }
    scene.add(cloudsGroup);

    // Background Trees (spaced wide around perimeter)
    const trees = [
      createCartoonTree(1.05, true),
      createCartoonTree(0.9, false),
      createCartoonTree(1.1, true),
      createCartoonTree(0.95, false),
    ];
    trees[0].position.set(-9.5, 0, -6.5);
    trees[1].position.set(-11.0, 0, 2.5);
    trees[2].position.set(9.5, 0, -6.5);
    trees[3].position.set(11.0, 0, 2.5);
    trees.forEach((t) => scene.add(t));

    // Playground Slide (kept on outer right so it never overlaps pedestals)
    const playground = createPlaygroundSlide(9.2, -3.5);
    scene.add(playground);

    // 3 Cute NPC Park Friends (kept in Free Explore park & well clear of learning pedestals)
    const friends = [
      createParkFriend('bear', '#f97316', 'safari', 'Bibi 🐻', -8.2, 1.8),
      createParkFriend('bunny', '#f43f5e', 'crown', 'Lili 🐰', 8.0, 2.2),
      createParkFriend('robot', '#22c55e', 'propeller', 'Tito 🤖', -7.2, -6.5),
    ];
    friends.forEach((f) => scene.add(f.rig.group));

    // Bouncy Mushroom Trampolines
    const mushrooms = [
      createMushroomTrampoline('#ef4444', -5.2, 4.8),
      createMushroomTrampoline('#3b82f6', 5.2, 4.8),
    ];
    mushrooms.forEach((m) => scene.add(m.group));

    // Click destination ring on ground
    const targetRing = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.65, 24),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    targetRing.rotation.x = -Math.PI / 2;
    targetRing.position.y = 0.04;
    targetRing.visible = false;
    scene.add(targetRing);

    // ============================================================================
    // 3D PULSING HINT AURA EFFECT (Aura Dome + Ripple Rings + Orbiting Sparkles + Arrow)
    // ============================================================================
    const hintAuraGroup = new THREE.Group();
    hintAuraGroup.visible = false;
    scene.add(hintAuraGroup);

    // 1. Glowing Spherical Aura Shell around the 3D object
    const auraShellMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const auraShell = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 24), auraShellMat);
    auraShell.position.y = 1.25;
    hintAuraGroup.add(auraShell);

    // 2. Inner bright core aura
    const auraCoreMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.25,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const auraCore = new THREE.Mesh(new THREE.SphereGeometry(1.38, 24, 24), auraCoreMat);
    auraCore.position.y = 1.25;
    hintAuraGroup.add(auraCore);

    // 3. Expanding Concentric Ground Aura Waves
    const waveRing1Mat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });
    const waveRing1 = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.25, 32), waveRing1Mat);
    waveRing1.rotation.x = -Math.PI / 2;
    waveRing1.position.y = 0.06;
    hintAuraGroup.add(waveRing1);

    const waveRing2Mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });
    const waveRing2 = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.25, 32), waveRing2Mat);
    waveRing2.rotation.x = -Math.PI / 2;
    waveRing2.position.y = 0.06;
    hintAuraGroup.add(waveRing2);

    // 4. Orbiting Golden Sparkle Orbs
    const sparkleOrbs: THREE.Mesh[] = [];
    const orbGeom = new THREE.SphereGeometry(0.11, 10, 10);
    const orbMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    for (let i = 0; i < 6; i++) {
      const orb = new THREE.Mesh(orbGeom, orbMat);
      sparkleOrbs.push(orb);
      hintAuraGroup.add(orb);
    }

    // 5. Bouncing Pointer Arrow above the Aura
    const arrowCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 0.72, 16),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.5,
        roughness: 0.2,
      })
    );
    arrowCone.rotation.x = Math.PI;
    arrowCone.position.y = 3.4;
    hintAuraGroup.add(arrowCone);

    // ============================================================================
    // ANDROID TV 3D SELECTION RING (Shown ONLY when isTvMode is active)
    // ============================================================================
    const tvFocusGroup = new THREE.Group();
    tvFocusGroup.visible = false;
    const tvFocusRing = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.48, 32),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      })
    );
    tvFocusRing.rotation.x = -Math.PI / 2;
    tvFocusRing.position.y = 0.08;
    tvFocusGroup.add(tvFocusRing);
    scene.add(tvFocusGroup);

    // ============================================================================
    // FOCUSED ACTIVITY ZONES (Spacious Arc - "Afastar" so pedestals never crowd!)
    // ============================================================================
    const PEDESTAL_ARC_COORDS: [number, number][] = [
      [-5.6, -2.1],
      [-2.9, -4.1],
      [0.0, -4.8],
      [2.9, -4.1],
      [5.6, -2.1],
    ];

    // A. SHAPE STATIONS
    const shapesGroup = new THREE.Group();
    const shapeStations = [
      createShapePedestal('cube', 0xef4444, 'Cubo', PEDESTAL_ARC_COORDS[0][0], PEDESTAL_ARC_COORDS[0][1]),
      createShapePedestal('sphere', 0x3b82f6, 'Esfera', PEDESTAL_ARC_COORDS[1][0], PEDESTAL_ARC_COORDS[1][1]),
      createShapePedestal('pyramid', 0xeab308, 'Pirámide', PEDESTAL_ARC_COORDS[2][0], PEDESTAL_ARC_COORDS[2][1]),
      createShapePedestal('cylinder', 0x22c55e, 'Cilindro', PEDESTAL_ARC_COORDS[3][0], PEDESTAL_ARC_COORDS[3][1]),
      createShapePedestal('star', 0xa855f7, 'Estrella', PEDESTAL_ARC_COORDS[4][0], PEDESTAL_ARC_COORDS[4][1]),
    ];
    shapeStations.forEach((st) => shapesGroup.add(st.group));
    scene.add(shapesGroup);

    // B. VOWEL & CONSONANT ANIMAL PEDESTALS (Upright Letters + 3D Animated Animals!)
    const lettersGroup = new THREE.Group();
    scene.add(lettersGroup);
    let letterStations: ReturnType<typeof createLetterAnimalPedestal>[] = [];

    const buildLetterPedestals = (letters: LetterOption[], currentLang: Language) => {
      // Clear previous pedestals
      while (lettersGroup.children.length > 0) {
        lettersGroup.remove(lettersGroup.children[0]);
      }
      letterStations = [];

      letters.slice(0, 5).forEach((item, idx) => {
        const [px, pz] = PEDESTAL_ARC_COORDS[idx] || [0, -4.8];
        const word =
          currentLang === 'pt'
            ? item.wordPt
            : currentLang === 'es'
              ? item.wordEs
              : item.wordEn;
        const label = `${item.char} · ${word} ${item.icon}`;
        const station = createLetterAnimalPedestal(
          item.char,
          item.animalType,
          item.colorHex,
          label,
          px,
          pz
        );
        letterStations.push(station);
        lettersGroup.add(station.group);
      });
    };

    buildLetterPedestals(activeLettersRef.current, langRef.current);

    // C. COUNTING STARS (Spaced cleanly across the stage arc)
    const countingStarsGroup = new THREE.Group();
    const starGeom = createStarGeometry(0.45, 0.9, 5, 0.32);
    const collectibleStars: THREE.Mesh[] = [];
    const starCoords = [
      [-4.8, 1.15, -1.8],
      [-2.4, 1.15, -3.5],
      [0.0, 1.15, -4.2],
      [2.4, 1.15, -3.5],
      [4.8, 1.15, -1.8],
    ];

    starCoords.forEach(([sx, sy, sz], idx) => {
      const starMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        roughness: 0.2,
        metalness: 0.65,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.2,
      });
      const starMesh = new THREE.Mesh(starGeom, starMat);
      starMesh.position.set(sx, sy, sz);
      starMesh.castShadow = true;
      starMesh.userData = { isStar: true, collected: false, starIndex: idx };
      countingStarsGroup.add(starMesh);
      collectibleStars.push(starMesh);
    });
    scene.add(countingStarsGroup);

    // 6. Playable Explorer Character (Positioned in foreground so pedestals behind are 100% clear)
    const explorer: PlayableCharacterRig = createExplorerCharacter(explorerConfig);
    scene.add(explorer.group);

    const playerPos = new THREE.Vector3(0, 0, 1.25);
    const playerVelocity = new THREE.Vector3();
    let isGrounded = true;
    let walkPhase = 0;
    let squashTimer = 0;
    let hintTimer = 0;

    const clickTargetPos = new THREE.Vector3();
    let hasClickTarget = false;
    let pendingInteractionAction: (() => void) | null = null;

    const hopTowardsAndTrigger = (targetX: number, targetZ: number, action: () => void) => {
      const dx = targetX - playerPos.x;
      const dz = targetZ - playerPos.z;
      const dist = Math.hypot(dx, dz);

      if (modeRef.current !== 'free_explore' || dist < 3.5) {
        explorer.group.rotation.y = Math.atan2(dx, dz);
        playerVelocity.y = 6.8;
        isGrounded = false;
        squashTimer = 0.4;
        friends.forEach((f) => f.cheer());
        action();
      } else {
        clickTargetPos.set(targetX, 0, targetZ);
        hasClickTarget = true;
        targetRing.position.set(targetX, 0.04, targetZ);
        targetRing.visible = true;
        pendingInteractionAction = () => {
          playerVelocity.y = 6.8;
          isGrounded = false;
          friends.forEach((f) => f.cheer());
          action();
        };
      }
    };

    const updateSceneForMode = (mode: GameMode) => {
      hasClickTarget = false;
      targetRing.visible = false;
      pendingInteractionAction = null;
      hintTimer = 0;
      hintAuraGroup.visible = false;

      const isExplore = mode === 'free_explore';
      shapesGroup.visible = mode === 'shapes_colors' || isExplore;
      lettersGroup.visible = mode === 'letters';
      countingStarsGroup.visible = mode === 'counting' || isExplore;

      // Hide NPC friends & slide during focused learning modes so they never overlap with pedestals
      friends.forEach((f) => {
        f.rig.group.visible = isExplore;
      });
      playground.visible = isExplore;
      mushrooms.forEach((m) => {
        m.group.visible = isExplore;
      });

      if (mode === 'counting' || isExplore) {
        collectibleStars.forEach((s) => {
          s.userData.collected = false;
          s.visible = true;
          s.scale.setScalar(1);
        });
      }

      if (!isExplore) {
        playerPos.set(0, 0, 1.25);
        playerVelocity.set(0, 5.5, 0);
        isGrounded = false;
        explorer.group.rotation.y = Math.PI;
      }
    };

    updateSceneForMode(modeRef.current);

    sceneHooksRef.current = {
      rebuildPlayer: (newCfg: ExplorerConfig) => {
        explorer.rebuildCharacter(newCfg);
        if (isGrounded) {
          playerVelocity.y = 6.2;
          isGrounded = false;
          squashTimer = 0.35;
        }
      },
      onModeOrRoundChange: (mode: GameMode) => {
        updateSceneForMode(mode);
      },
      rebuildLettersAndLabels: (letters: LetterOption[], currentLang: Language) => {
        buildLetterPedestals(letters, currentLang);
      },
      triggerHintPulse: () => {
        hintTimer = 5.0;
        soundEffects.playHintShimmer();
      },
      triggerTvConfirm: (idx: number) => {
        const mode = modeRef.current;
        if (mode === 'shapes_colors') {
          const st = shapeStations[idx % shapeStations.length];
          if (st) {
            hopTowardsAndTrigger(st.group.position.x * 0.65, st.group.position.z + 1.2, () => {
              soundEffects.playDing();
              callbacksRef.current.onSelectShape?.(
                st.group.userData.shapeType,
                st.group.userData.colorHex
              );
            });
          }
        } else if (mode === 'letters') {
          const lt = letterStations[idx % letterStations.length];
          if (lt) {
            hopTowardsAndTrigger(lt.group.position.x * 0.65, lt.group.position.z + 1.2, () => {
              soundEffects.playDing();
              callbacksRef.current.onSelectLetter?.(lt.group.userData.char);
            });
          }
        } else if (mode === 'counting') {
          const starObj =
            collectibleStars.find((s) => s.visible && !s.userData.collected) ||
            collectibleStars[idx % collectibleStars.length];
          if (starObj && starObj.visible && !starObj.userData.collected) {
            hopTowardsAndTrigger(starObj.position.x, starObj.position.z + 0.8, () => {
              starObj.userData.collected = true;
              starObj.visible = false;
              soundEffects.playDing();
              callbacksRef.current.onCollectStar?.(1);
            });
          }
        } else {
          // In free explore, OK triggers a jump!
          jumpRequestRef.current = true;
        }
      },
    };

    // Keyboard / Remote Arrow Controls (in free explore)
    const keys = { up: false, down: false, left: false, right: false, jump: false };

    const onKeyDown = (e: KeyboardEvent) => {
      // Only move character directly with arrows when in free_explore mode;
      // in learning modes on Android TV, Left/Right arrows cycle the 3D target selection!
      if (modeRef.current === 'free_explore') {
        if (['ArrowUp', 'KeyW'].includes(e.code)) keys.up = true;
        if (['ArrowDown', 'KeyS'].includes(e.code)) keys.down = true;
        if (['ArrowLeft', 'KeyA'].includes(e.code)) keys.left = true;
        if (['ArrowRight', 'KeyD'].includes(e.code)) keys.right = true;
      } else {
        if (e.code === 'KeyW') keys.up = true;
        if (e.code === 'KeyS') keys.down = true;
        if (e.code === 'KeyA') keys.left = true;
        if (e.code === 'KeyD') keys.right = true;
      }
      if (e.code === 'Space') {
        keys.jump = true;
        e.preventDefault();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (['ArrowUp', 'KeyW'].includes(e.code)) keys.up = false;
      if (['ArrowDown', 'KeyS'].includes(e.code)) keys.down = false;
      if (['ArrowLeft', 'KeyA'].includes(e.code)) keys.left = false;
      if (['ArrowRight', 'KeyD'].includes(e.code)) keys.right = false;
      if (e.code === 'Space') keys.jump = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Pointer / Touch Raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      for (const hit of intersects) {
        let obj: THREE.Object3D | null = hit.object;
        let isVisible = true;
        let checkVis: THREE.Object3D | null = obj;
        while (checkVis) {
          if (!checkVis.visible) {
            isVisible = false;
            break;
          }
          checkVis = checkVis.parent;
        }
        if (!isVisible) continue;

        while (obj && obj !== scene) {
          if (obj.userData.isShapeStation || obj.userData.isShapeTarget) {
            const shapeType = obj.userData.shapeType;
            const colorHex = obj.userData.colorHex;
            const worldPos = new THREE.Vector3();
            obj.getWorldPosition(worldPos);
            hopTowardsAndTrigger(worldPos.x * 0.65, worldPos.z + 1.2, () => {
              soundEffects.playDing();
              callbacksRef.current.onSelectShape?.(shapeType, colorHex);
            });
            return;
          }
          if (obj.userData.isLetter) {
            const char = obj.userData.char;
            const worldPos = new THREE.Vector3();
            obj.getWorldPosition(worldPos);
            hopTowardsAndTrigger(worldPos.x * 0.65, worldPos.z + 1.2, () => {
              soundEffects.playDing();
              callbacksRef.current.onSelectLetter?.(char);
            });
            return;
          }
          if (obj.userData.isStar && !obj.userData.collected) {
            const starObj = obj;
            hopTowardsAndTrigger(starObj.position.x, starObj.position.z + 0.8, () => {
              if (!starObj.userData.collected) {
                starObj.userData.collected = true;
                starObj.visible = false;
                soundEffects.playDing();
                callbacksRef.current.onCollectStar?.(1);
              }
            });
            return;
          }
          if (obj.userData.isApple) {
            const worldPos = new THREE.Vector3();
            obj.getWorldPosition(worldPos);
            hopTowardsAndTrigger(worldPos.x, worldPos.z + 1.0, () => {
              soundEffects.playDing();
              callbacksRef.current.onCountApple?.(1);
            });
            return;
          }
          if (obj.userData.isFriend) {
            const friendName = obj.userData.friendName;
            const worldPos = new THREE.Vector3();
            obj.getWorldPosition(worldPos);
            hopTowardsAndTrigger(worldPos.x * 0.8, worldPos.z + 1.2, () => {
              soundEffects.playBoing();
              callbacksRef.current.onGreetFriend?.(friendName);
            });
            return;
          }
          if (obj.userData.isMushroom) {
            const worldPos = new THREE.Vector3();
            obj.getWorldPosition(worldPos);
            clickTargetPos.set(worldPos.x, 0, worldPos.z);
            hasClickTarget = true;
            targetRing.position.set(worldPos.x, 0.04, worldPos.z);
            targetRing.visible = true;
            return;
          }
          obj = obj.parent;
        }
      }

      const groundHit = intersects.find((h) => h.point.y < 0.6 && h.point.y > -0.6);
      if (groundHit) {
        clickTargetPos.set(groundHit.point.x, 0, groundHit.point.z);
        hasClickTarget = true;
        pendingInteractionAction = null;
        targetRing.position.set(groundHit.point.x, 0.04, groundHit.point.z);
        targetRing.visible = true;
        soundEffects.playPop();
      }
    };

    const canvasDom = renderer.domElement;
    canvasDom.addEventListener('click', onPointerDown);

    // 7. Render Loop
    let frameId = 0;
    const clock = new THREE.Clock();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 60);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.08);
      elapsed += dt;

      mushrooms.forEach((m) => m.update(dt));
      friends.forEach((f) => f.update(dt, elapsed, playerPos));

      collectibleStars.forEach((star, idx) => {
        if (star.visible) {
          star.rotation.y += dt * 1.6;
          star.position.y = 1.15 + Math.sin(elapsed * 2.8 + idx) * 0.1;
        }
      });
      cloudsGroup.rotation.y = elapsed * 0.012;

      if (explorer.propeller) {
        explorer.propeller.rotation.y += dt * 14;
      }

      // ============================================================================
      // HINT PULSING AURA & TARGET HIGHLIGHTING
      // ============================================================================
      const activeTargetId = taskRef.current.targetId;
      let hintTargetPos: THREE.Vector3 | null = null;

      shapeStations.forEach((st, i) => {
        st.shapeMesh.rotation.y = Math.sin(elapsed * 1.4 + i) * 0.35;
        const mat = st.shapeMesh.material as THREE.MeshStandardMaterial;
        const isTarget =
          modeRef.current === 'shapes_colors' &&
          st.group.userData.shapeType === activeTargetId;

        if (isTarget && hintTimer > 0) {
          const pulse = 1 + Math.sin(elapsed * 8) * 0.18;
          st.shapeMesh.scale.setScalar(pulse);
          mat.emissive.setHex(0xfacc15);
          mat.emissiveIntensity = 0.45 + Math.sin(elapsed * 8) * 0.35;
          hintTargetPos = st.group.position;
        } else {
          st.shapeMesh.scale.setScalar(1);
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
        }
        st.shapeMesh.position.y = 1.25 + Math.sin(elapsed * 2.2 + i) * 0.08;
      });

      letterStations.forEach((st, i) => {
        // 1. Upright Letter Medallion gentle float & sway
        st.coinGroup.position.y = 1.05 + Math.sin(elapsed * 2.4 + i) * 0.06;
        st.coinGroup.rotation.y = Math.sin(elapsed * 1.6 + i) * 0.16;

        // 2. Cute 3D Animal Mascot lively bounce, head turn & wing/ear flapping ("Animar"!)
        const bounce = Math.abs(Math.sin(elapsed * 3.4 + i * 0.9)) * 0.14;
        st.mascotGroup.position.y = 2.02 + bounce;
        st.mascotGroup.rotation.y = Math.sin(elapsed * 2.1 + i) * 0.35;
        st.mascotGroup.rotation.z = Math.cos(elapsed * 2.6 + i) * 0.07;

        if (st.leftFlap) {
          st.leftFlap.rotation.z = Math.sin(elapsed * 8.5 + i) * 0.28;
        }
        if (st.rightFlap) {
          st.rightFlap.rotation.z = -Math.sin(elapsed * 8.5 + i) * 0.28;
        }

        const isTarget =
          modeRef.current === 'letters' && st.group.userData.char === activeTargetId;

        if (isTarget && hintTimer > 0) {
          const pulse = 1 + Math.sin(elapsed * 8) * 0.18;
          st.coinGroup.scale.setScalar(pulse);
          st.mascotGroup.scale.setScalar(pulse * 1.05);
          st.rimMat.emissive.setHex(0xfacc15);
          st.rimMat.emissiveIntensity = 0.45 + Math.sin(elapsed * 8) * 0.35;
          hintTargetPos = st.group.position;
        } else {
          st.coinGroup.scale.setScalar(1);
          st.mascotGroup.scale.setScalar(1);
          st.rimMat.emissive.setHex(0x000000);
          st.rimMat.emissiveIntensity = 0;
        }
      });

      if (modeRef.current === 'counting' && hintTimer > 0) {
        const nextStar = collectibleStars.find((s) => s.visible && !s.userData.collected);
        if (nextStar) {
          const pulse = 1 + Math.sin(elapsed * 8) * 0.22;
          nextStar.scale.setScalar(pulse);
          hintTargetPos = new THREE.Vector3(nextStar.position.x, 0, nextStar.position.z);
        }
      }

      // Animate the Multi-Layered 3D Pulsing Aura around the target object!
      if (hintTimer > 0 && hintTargetPos) {
        hintTimer -= dt;
        hintAuraGroup.visible = true;
        hintAuraGroup.position.set(
          (hintTargetPos as THREE.Vector3).x,
          0,
          (hintTargetPos as THREE.Vector3).z
        );

        // 1. Pulsing outer & inner aura shells
        const shellScale = 1.05 + Math.sin(elapsed * 7) * 0.2;
        auraShell.scale.setScalar(shellScale);
        auraShellMat.opacity = 0.32 + Math.sin(elapsed * 7) * 0.16;

        const coreScale = 1.2 + Math.cos(elapsed * 7) * 0.18;
        auraCore.scale.setScalar(coreScale);
        auraCoreMat.opacity = 0.22 + Math.cos(elapsed * 7) * 0.12;

        // 2. Concentric expanding ground wave rings
        const wave1Progress = (elapsed * 1.4) % 1;
        waveRing1.scale.setScalar(0.8 + wave1Progress * 1.4);
        waveRing1Mat.opacity = (1 - wave1Progress) * 0.85;

        const wave2Progress = (elapsed * 1.4 + 0.5) % 1;
        waveRing2.scale.setScalar(0.8 + wave2Progress * 1.4);
        waveRing2Mat.opacity = (1 - wave2Progress) * 0.75;

        // 3. Orbiting sparkle orbs rising in a helix
        sparkleOrbs.forEach((orb, idx) => {
          const angle = elapsed * 4.5 + (idx / sparkleOrbs.length) * Math.PI * 2;
          const r = 1.25 + Math.sin(elapsed * 5 + idx) * 0.15;
          const y = 0.6 + ((elapsed * 1.2 + idx * 0.35) % 1.8);
          orb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
        });

        // 4. Bouncing top arrow
        arrowCone.position.y = 3.55 + Math.sin(elapsed * 7) * 0.25;
        arrowCone.rotation.y += dt * 3.5;
      } else {
        hintAuraGroup.visible = false;
      }

      // ============================================================================
      // ANDROID TV 3D FOCUS RING (Only visible on TV mode during activities)
      // ============================================================================
      if (isTvModeRef.current && modeRef.current !== 'free_explore') {
        const idx = tvSelectedIndexRef.current;
        let focusPos: THREE.Vector3 | null = null;
        if (modeRef.current === 'shapes_colors') {
          focusPos = shapeStations[idx % shapeStations.length]?.group.position || null;
        } else if (modeRef.current === 'letters') {
          focusPos = letterStations[idx % letterStations.length]?.group.position || null;
        } else if (modeRef.current === 'counting') {
          const star =
            collectibleStars.find((s) => s.visible && !s.userData.collected) ||
            collectibleStars[idx % collectibleStars.length];
          if (star) {
            focusPos = new THREE.Vector3(star.position.x, 0, star.position.z);
          }
        }

        if (focusPos) {
          tvFocusGroup.visible = true;
          tvFocusGroup.position.set(focusPos.x, 0, focusPos.z);
          const s = 1 + Math.sin(elapsed * 6) * 0.1;
          tvFocusRing.scale.set(s, s, 1);
        } else {
          tvFocusGroup.visible = false;
        }
      } else {
        tvFocusGroup.visible = false;
      }

      if (targetRing.visible) {
        const s = 1 + Math.sin(elapsed * 6) * 0.12;
        targetRing.scale.set(s, s, 1);
      }

      // Character Movement Input
      let moveX = 0;
      let moveZ = 0;

      if (keys.left) moveX -= 1;
      if (keys.right) moveX += 1;
      if (keys.up) moveZ -= 1;
      if (keys.down) moveZ += 1;

      if (joystickRef.current.x !== 0 || joystickRef.current.y !== 0) {
        moveX = joystickRef.current.x;
        moveZ = joystickRef.current.y;
        hasClickTarget = false;
        targetRing.visible = false;
        pendingInteractionAction = null;
      }

      if (hasClickTarget) {
        const dx = clickTargetPos.x - playerPos.x;
        const dz = clickTargetPos.z - playerPos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.45) {
          moveX = dx / dist;
          moveZ = dz / dist;
        } else {
          hasClickTarget = false;
          targetRing.visible = false;
          if (pendingInteractionAction) {
            const act = pendingInteractionAction;
            pendingInteractionAction = null;
            act();
          }
        }
      }

      const inputLen = Math.hypot(moveX, moveZ);
      const isMoving = inputLen > 0.08;

      if (isMoving) {
        const maxSpeed = 4.8;
        const clampedLen = Math.min(1, inputLen);
        const normX = (moveX / inputLen) * clampedLen;
        const normZ = (moveZ / inputLen) * clampedLen;

        playerVelocity.x = THREE.MathUtils.damp(playerVelocity.x, normX * maxSpeed, 12, dt);
        playerVelocity.z = THREE.MathUtils.damp(playerVelocity.z, normZ * maxSpeed, 12, dt);

        const targetAngle = Math.atan2(normX, normZ);
        const currentAngle = explorer.group.rotation.y;
        const angleDiff = Math.atan2(
          Math.sin(targetAngle - currentAngle),
          Math.cos(targetAngle - currentAngle)
        );
        explorer.group.rotation.y = currentAngle + angleDiff * Math.min(1, dt * 12);

        const actualSpeed = Math.hypot(playerVelocity.x, playerVelocity.z);
        walkPhase += dt * actualSpeed * 2.3;

        const swing = Math.sin(walkPhase);
        explorer.leftLeg.rotation.x = swing * 0.65;
        explorer.rightLeg.rotation.x = -swing * 0.65;
        explorer.leftArm.rotation.x = -swing * 0.55;
        explorer.rightArm.rotation.x = swing * 0.55;

        const bounceBob = Math.abs(Math.cos(walkPhase));
        explorer.bodyGroup.position.y = bounceBob * 0.09;
        explorer.bodyGroup.rotation.z = Math.sin(walkPhase) * 0.05;

        explorer.ears.forEach((ear, idx) => {
          ear.rotation.x = Math.sin(walkPhase * 2 + idx) * 0.14;
        });

        if (isGrounded && Math.abs(swing) > 0.92) {
          soundEffects.playStep();
        }
      } else {
        playerVelocity.x = THREE.MathUtils.damp(playerVelocity.x, 0, 14, dt);
        playerVelocity.z = THREE.MathUtils.damp(playerVelocity.z, 0, 14, dt);

        explorer.leftLeg.rotation.x = THREE.MathUtils.damp(explorer.leftLeg.rotation.x, 0, 12, dt);
        explorer.rightLeg.rotation.x = THREE.MathUtils.damp(explorer.rightLeg.rotation.x, 0, 12, dt);
        explorer.leftArm.rotation.x = THREE.MathUtils.damp(explorer.leftArm.rotation.x, 0, 12, dt);
        explorer.rightArm.rotation.x = THREE.MathUtils.damp(explorer.rightArm.rotation.x, 0, 12, dt);
        explorer.bodyGroup.rotation.z = THREE.MathUtils.damp(explorer.bodyGroup.rotation.z, 0, 12, dt);
        explorer.bodyGroup.position.y = Math.sin(elapsed * 2.6) * 0.03;
      }

      // Jump Physics
      const wantsJump = keys.jump || jumpRequestRef.current;
      jumpRequestRef.current = false;

      if (wantsJump && isGrounded) {
        playerVelocity.y = 7.6;
        isGrounded = false;
        squashTimer = 0.35;
        soundEffects.playBoing();
      }

      playerVelocity.y -= 18.5 * dt;
      playerPos.y += playerVelocity.y * dt;

      if (playerPos.y <= 0) {
        if (!isGrounded && playerVelocity.y < -2.0) {
          squashTimer = 0.28;
        }
        playerPos.y = 0;
        playerVelocity.y = 0;
        isGrounded = true;
      }

      if (squashTimer > 0) {
        squashTimer -= dt;
        const s = Math.sin(squashTimer * Math.PI * 5) * 0.16;
        explorer.bodyGroup.scale.set(1 + s, 1 - s, 1 + s);
      } else {
        explorer.bodyGroup.scale.set(1, 1, 1);
      }

      mushrooms.forEach((m) => {
        const dx = playerPos.x - m.group.position.x;
        const dz = playerPos.z - m.group.position.z;
        if (Math.hypot(dx, dz) < 1.55 && playerPos.y <= 1.25 && playerVelocity.y <= 0) {
          playerVelocity.y = 11.5;
          isGrounded = false;
          squashTimer = 0.45;
          m.bounce();
          friends.forEach((f) => f.cheer());
          soundEffects.playBoing();
        }
      });

      playerPos.x += playerVelocity.x * dt;
      playerPos.z += playerVelocity.z * dt;

      const maxRadius = 13.0;
      const distFromCenter = Math.hypot(playerPos.x, playerPos.z);
      if (distFromCenter > maxRadius) {
        playerPos.x = (playerPos.x / distFromCenter) * maxRadius;
        playerPos.z = (playerPos.z / distFromCenter) * maxRadius;
      }

      explorer.group.position.copy(playerPos);

      if (countingStarsGroup.visible) {
        collectibleStars.forEach((star) => {
          if (star.visible && !star.userData.collected) {
            const dx = playerPos.x - star.position.x;
            const dz = playerPos.z - star.position.z;
            if (Math.hypot(dx, dz) < 1.35) {
              star.userData.collected = true;
              star.visible = false;
              squashTimer = 0.35;
              friends.forEach((f) => f.cheer());
              soundEffects.playDing();
              callbacksRef.current.onCollectStar?.(1);
            }
          }
        });
      }

      const isPortrait = camera.aspect < 1.0;
      let targetCamX = playerPos.x;
      let targetCamY = isPortrait ? playerPos.y + 7.6 : playerPos.y + 5.6;
      let targetCamZ = isPortrait ? playerPos.z + 11.8 : playerPos.z + 8.8;
      let lookAtX = playerPos.x;
      let lookAtY = isPortrait ? playerPos.y + 2.2 : playerPos.y + 1.2;
      let lookAtZ = playerPos.z - 1.2;

      if (modeRef.current !== 'free_explore') {
        targetCamX = playerPos.x * 0.3;
        targetCamY = isPortrait ? 8.2 : 6.1;
        targetCamZ = isPortrait ? 12.6 : 9.2;
        lookAtX = playerPos.x * 0.15;
        lookAtY = isPortrait ? 2.3 : 1.5;
        lookAtZ = isPortrait ? -1.2 : -1.8;
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 5.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 5.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 5.5, dt);
      camera.lookAt(lookAtX, lookAtY, lookAtZ);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!isSoftwareGl) {
      try {
        renderer.compile(scene, camera);
      } catch {}
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      canvasDom.removeEventListener('click', onPointerDown);

      if (isSoftwareGl) {
        clearTimeout(frameId);
      } else {
        cancelAnimationFrame(frameId);
      }

      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full overflow-hidden"
      style={{ touchAction: 'none' }}
    />
  );
};
