import * as THREE from 'three';
import { AnimalMascotType, CharacterType, ExplorerConfig, HatType } from '../types/game';

export function createPolkaDotTexture(baseColor: string, dotColor: string = '#ffffff'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = dotColor;
  const dots = [
    [64, 64], [192, 64], [128, 128], [64, 192], [192, 192],
    [0, 128], [256, 128], [128, 0], [128, 256],
  ];
  dots.forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#c26a27';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#9a4e14';
  ctx.lineWidth = 4;
  for (let i = 0; i < 256; i += 20) {
    ctx.beginPath();
    ctx.moveTo(0, i + Math.sin(i * 0.1) * 5);
    ctx.bezierCurveTo(80, i - 8, 160, i + 8, 256, i);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createFloatingLabelSprite(text: string, bgColor: string = '#ffffff', textColor: string = '#1e293b'): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 360, 96);

  // Pill background with generous horizontal padding
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(10, 12, 340, 72, 36);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = '900 33px Nunito, Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 180, 50);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.55, 0.72, 1);
  sprite.renderOrder = 20;
  return sprite;
}

export function createStarGeometry(innerRadius = 0.48, outerRadius = 0.95, points = 5, depth = 0.32): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const step = Math.PI / points;

  for (let i = 0; i < 2 * points; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = i * step - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.08,
    bevelThickness: 0.08,
  });
  geom.center();
  return geom;
}

// Helper to add sculpted 3D cartoon eyes + blush + smile to any 3D object
function add3DCuteFace(parent: THREE.Object3D, zOffset: number, yOffset: number = 0, scale: number = 1) {
  const faceGroup = new THREE.Group();
  faceGroup.position.set(0, yOffset, zOffset);
  faceGroup.scale.setScalar(scale);

  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 });
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.5 });

  [-0.17, 0.17].forEach((x) => {
    // Eye white
    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), eyeWhiteMat);
    eyeWhite.position.set(x, 0.06, 0);
    eyeWhite.scale.set(1, 1.18, 0.55);
    faceGroup.add(eyeWhite);

    // Glossy pupil
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), pupilMat);
    pupil.position.set(x, 0.06, 0.035);
    pupil.scale.set(1, 1.15, 0.5);
    faceGroup.add(pupil);

    // Big catchlight shine
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), shineMat);
    shine.position.set(x - 0.022, 0.09, 0.068);
    faceGroup.add(shine);

    // Rosy 3D cheek
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), cheekMat);
    cheek.position.set(x * 1.45, -0.04, -0.02);
    cheek.scale.set(1.2, 0.75, 0.45);
    faceGroup.add(cheek);
  });

  // 3D Happy Smile Arc
  const smileGeom = new THREE.TorusGeometry(0.085, 0.022, 10, 20, Math.PI);
  const smileMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.3 });
  const smile = new THREE.Mesh(smileGeom, smileMat);
  smile.rotation.x = Math.PI;
  smile.position.set(0, -0.03, 0.02);
  faceGroup.add(smile);

  parent.add(faceGroup);
}

// Build Hat Mesh Group for any character
function buildHatGroup(hatType: HatType): { hatGroup: THREE.Group; propeller?: THREE.Mesh } {
  const hatGroup = new THREE.Group();
  let propeller: THREE.Mesh | undefined;

  if (hatType === 'propeller') {
    const capMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.4 });
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.49, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.42),
      capMat
    );
    cap.position.y = 0.06;
    hatGroup.add(cap);

    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.06, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
    );
    visor.position.set(0, 0.14, 0.38);
    visor.rotation.x = 0.15;
    hatGroup.add(visor);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.18, 10),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5, roughness: 0.3 })
    );
    stem.position.set(0, 0.56, 0);
    hatGroup.add(stem);

    propeller = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.03, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
    );
    propeller.position.set(0, 0.65, 0);
    hatGroup.add(propeller);
  } else if (hatType === 'crown') {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      metalness: 0.65,
      roughness: 0.25,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.22, 16), goldMat);
    base.position.y = 0.52;
    hatGroup.add(base);

    // Crown spikes + jewels
    const gemColors = [0xef4444, 0x38bdf8, 0x22c55e, 0xa855f7, 0xf43f5e, 0x3b82f6];
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 8), goldMat);
      spike.position.set(Math.cos(angle) * 0.26, 0.68, Math.sin(angle) * 0.26);
      hatGroup.add(spike);

      const gem = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 10, 10),
        new THREE.MeshStandardMaterial({ color: gemColors[i], roughness: 0.15 })
      );
      gem.position.set(Math.cos(angle) * 0.3, 0.52, Math.sin(angle) * 0.3);
      hatGroup.add(gem);
    }
  } else if (hatType === 'safari') {
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.65 });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.5 });

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.06, 24), strawMat);
    brim.position.y = 0.38;
    hatGroup.add(brim);

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
      strawMat
    );
    dome.position.y = 0.38;
    hatGroup.add(dome);

    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.08, 20), bandMat);
    ribbon.position.y = 0.43;
    hatGroup.add(ribbon);
  } else if (hatType === 'party') {
    const coneMat = new THREE.MeshStandardMaterial({
      map: createPolkaDotTexture('#a855f7', '#fde047'),
      roughness: 0.4,
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 16), coneMat);
    cone.position.y = 0.68;
    hatGroup.add(cone);

    const pompom = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.7 })
    );
    pompom.position.y = 0.96;
    hatGroup.add(pompom);
  }

  return { hatGroup, propeller };
}

export interface PlayableCharacterRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  head: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  ears: THREE.Object3D[];
  propeller?: THREE.Mesh;
  rebuildCharacter: (cfg: ExplorerConfig) => void;
}

// Toy-like 3D Sculpted Playable Character (supports Kid, Bear, Bunny, Robot)
export function createExplorerCharacter(initialConfig: ExplorerConfig): PlayableCharacterRig {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'ExplorerCharacter';

  const bodyGroup = new THREE.Group();
  rootGroup.add(bodyGroup);

  // Soft ground shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const gradient = sCtx.createRadialGradient(64, 64, 10, 64, 64, 58);
  gradient.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
  gradient.addColorStop(1, 'rgba(15, 23, 42, 0)');
  sCtx.fillStyle = gradient;
  sCtx.fillRect(0, 0, 128, 128);

  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 1.75),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.02;
  rootGroup.add(shadowPlane);

  const rig: PlayableCharacterRig = {
    group: rootGroup,
    bodyGroup,
    head: new THREE.Group(),
    leftLeg: new THREE.Group(),
    rightLeg: new THREE.Group(),
    leftArm: new THREE.Group(),
    rightArm: new THREE.Group(),
    ears: [],
    propeller: undefined,
    rebuildCharacter: () => {},
  };

  const buildMeshHierarchy = (cfg: ExplorerConfig) => {
    // Clear existing bodyGroup children
    while (bodyGroup.children.length > 0) {
      bodyGroup.remove(bodyGroup.children[0]);
    }
    rig.ears = [];
    rig.propeller = undefined;

    const charType: CharacterType = cfg.characterType || 'kid';
    const outfitMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(cfg.outfitColor || '#38bdf8'),
      roughness: 0.42,
      metalness: charType === 'robot' ? 0.35 : 0.08,
    });

    // Primary skin/fur material per species
    const primaryColors: Record<CharacterType, number> = {
      kid: 0xffdfc4,
      bear: 0xb45309,
      bunny: 0xfffbeb,
      robot: 0xe2e8f0,
    };

    const headMat = new THREE.MeshStandardMaterial({
      color: primaryColors[charType],
      roughness: charType === 'robot' ? 0.25 : 0.55,
      metalness: charType === 'robot' ? 0.4 : 0.05,
    });

    const accentMat = new THREE.MeshStandardMaterial({
      color: charType === 'bear' ? 0xfde68a : charType === 'bunny' ? 0xfda4af : 0xffffff,
      roughness: 0.45,
    });

    // 1. Plump Toy Torso
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 20), outfitMat);
    torso.position.y = 0.92;
    torso.scale.set(1.0, 1.15, 0.92);
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Cute belly badge / pocket
    const belly = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
    );
    belly.position.set(0, 0.9, 0.25);
    belly.scale.set(0.95, 0.95, 0.4);
    bodyGroup.add(belly);

    // Cute tail for Bear/Bunny or Backpack for Kid/Jetpack for Robot
    if (charType === 'bear' || charType === 'bunny') {
      const tail = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), headMat);
      tail.position.set(0, 0.72, -0.44);
      bodyGroup.add(tail);
    } else {
      const pack = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.48, 0.26),
        new THREE.MeshStandardMaterial({
          color: charType === 'robot' ? 0x94a3b8 : 0xf59e0b,
          roughness: 0.4,
        })
      );
      pack.position.set(0, 0.96, -0.4);
      pack.castShadow = true;
      bodyGroup.add(pack);
    }

    // 2. Expressive 3D Head
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.62, 0);

    const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 24), headMat);
    headSphere.scale.set(1.06, 0.98, 1.0);
    headSphere.castShadow = true;
    headGroup.add(headSphere);

    // Species-specific 3D facial details & ears
    if (charType === 'bear') {
      // Snout
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), accentMat);
      snout.position.set(0, -0.05, 0.42);
      snout.scale.set(1.25, 0.85, 0.7);
      headGroup.add(snout);

      const nose = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 })
      );
      nose.position.set(0, 0.01, 0.55);
      headGroup.add(nose);

      // Round Bear Ears
      [-0.38, 0.38].forEach((ex) => {
        const earGroup = new THREE.Group();
        earGroup.position.set(ex, 0.38, -0.02);
        const outerEar = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 14), headMat);
        outerEar.scale.set(1, 1, 0.6);
        earGroup.add(outerEar);
        const innerEar = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), accentMat);
        innerEar.position.set(0, 0, 0.06);
        innerEar.scale.set(1, 1, 0.5);
        earGroup.add(innerEar);
        headGroup.add(earGroup);
        rig.ears.push(earGroup);
      });

      add3DCuteFace(headGroup, 0.45, 0.04, 1.05);
    } else if (charType === 'bunny') {
      // Pink button nose
      const nose = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 })
      );
      nose.position.set(0, -0.01, 0.5);
      headGroup.add(nose);

      // Long Floppy Bunny Ears
      [-0.22, 0.22].forEach((ex, i) => {
        const earGroup = new THREE.Group();
        earGroup.position.set(ex, 0.42, -0.04);
        earGroup.rotation.z = i === 0 ? 0.15 : -0.15;

        const outerEar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.62, 14), headMat);
        outerEar.position.y = 0.28;
        outerEar.scale.set(1, 1, 0.55);
        outerEar.castShadow = true;
        earGroup.add(outerEar);

        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), headMat);
        tip.position.y = 0.58;
        tip.scale.set(1, 1, 0.55);
        earGroup.add(tip);

        const innerEar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.48, 12), accentMat);
        innerEar.position.set(0, 0.28, 0.04);
        innerEar.scale.set(1, 1, 0.4);
        earGroup.add(innerEar);

        headGroup.add(earGroup);
        rig.ears.push(earGroup);
      });

      add3DCuteFace(headGroup, 0.46, 0.02, 1.05);
    } else if (charType === 'robot') {
      // Cute dark screen visor
      const visorScreen = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.5 })
      );
      visorScreen.position.set(0, 0.02, 0.15);
      visorScreen.scale.set(1.02, 0.72, 0.9);
      headGroup.add(visorScreen);

      // Glowing cyan eyes
      const glowEyeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      [-0.16, 0.16].forEach((x) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), glowEyeMat);
        eye.position.set(x, 0.06, 0.48);
        eye.scale.set(1, 1.2, 0.4);
        headGroup.add(eye);
      });

      // Glowing smile
      const smile = new THREE.Mesh(
        new THREE.TorusGeometry(0.08, 0.02, 8, 16, Math.PI),
        glowEyeMat
      );
      smile.rotation.x = Math.PI;
      smile.position.set(0, -0.02, 0.49);
      headGroup.add(smile);

      // Side ear bolts
      [-0.52, 0.52].forEach((ex) => {
        const bolt = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.14, 12),
          outfitMat
        );
        bolt.rotation.z = Math.PI / 2;
        bolt.position.set(ex, 0.02, 0);
        headGroup.add(bolt);
      });
    } else {
      // Human Kid ('kid')
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 12), headMat);
      nose.position.set(0, 0.0, 0.5);
      headGroup.add(nose);

      // Cute side ears
      [-0.5, 0.5].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), headMat);
        ear.position.set(ex, 0.0, 0);
        headGroup.add(ear);
      });

      // Hair fringe tuft
      const hairMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 });
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), hairMat);
      tuft.position.set(0, 0.34, 0.36);
      tuft.scale.set(1.5, 0.65, 0.8);
      headGroup.add(tuft);

      add3DCuteFace(headGroup, 0.46, 0.02, 1.05);
    }

    // Attach Hat to Head
    const { hatGroup, propeller } = buildHatGroup(cfg.hatType || 'propeller');
    headGroup.add(hatGroup);
    rig.propeller = propeller;

    bodyGroup.add(headGroup);
    rig.head = headGroup;

    // 3. Legs & Rounded Toy Shoes
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
    const soleMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 });

    const createLeg = (isLeft: boolean) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(isLeft ? -0.22 : 0.22, 0.55, 0);

      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.45, 12), outfitMat);
      limb.position.y = -0.18;
      limb.castShadow = true;
      legGroup.add(limb);

      const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 14), shoeMat);
      shoe.position.set(0, -0.4, 0.06);
      shoe.scale.set(1.0, 0.72, 1.35);
      shoe.castShadow = true;
      legGroup.add(shoe);

      const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.05, 14), soleMat);
      sole.position.set(0, -0.49, 0.06);
      sole.scale.set(1.0, 1.0, 1.35);
      legGroup.add(sole);

      return legGroup;
    };

    rig.leftLeg = createLeg(true);
    rig.rightLeg = createLeg(false);
    bodyGroup.add(rig.leftLeg);
    bodyGroup.add(rig.rightLeg);

    // 4. Arms & Rounded Hands/Paws
    const createArm = (isLeft: boolean) => {
      const armGroup = new THREE.Group();
      armGroup.position.set(isLeft ? -0.48 : 0.48, 1.12, 0);

      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.42, 12), outfitMat);
      sleeve.position.y = -0.16;
      sleeve.rotation.z = isLeft ? 0.18 : -0.18;
      sleeve.castShadow = true;
      armGroup.add(sleeve);

      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), headMat);
      paw.position.set(isLeft ? -0.06 : 0.06, -0.38, 0);
      paw.castShadow = true;
      armGroup.add(paw);

      return armGroup;
    };

    rig.leftArm = createArm(true);
    rig.rightArm = createArm(false);
    bodyGroup.add(rig.leftArm);
    bodyGroup.add(rig.rightArm);
  };

  rig.rebuildCharacter = buildMeshHierarchy;
  buildMeshHierarchy(initialConfig);

  return rig;
}

// NPC Park Friends (Bear, Bunny, Robot) that wave and cheer!
export function createParkFriend(
  charType: CharacterType,
  outfitColor: string,
  hatType: HatType,
  name: string,
  x: number,
  z: number
): {
  rig: PlayableCharacterRig;
  cheer: () => void;
  update: (dt: number, elapsed: number, playerPos: THREE.Vector3) => void;
} {
  const rig = createExplorerCharacter({
    name,
    characterType: charType,
    outfitColor,
    hatType,
  });
  rig.group.position.set(x, 0, z);
  rig.group.userData = { isFriend: true, friendName: name, charType };

  const label = createFloatingLabelSprite(name, '#fffbeb', '#b45309');
  label.position.set(0, 2.75, 0);
  rig.group.add(label);

  let cheerTimer = 0;

  return {
    rig,
    cheer: () => {
      cheerTimer = 1.2;
    },
    update: (dt: number, elapsed: number, playerPos: THREE.Vector3) => {
      // Smoothly turn towards the player so the friend feels alive and attentive!
      const dx = playerPos.x - rig.group.position.x;
      const dz = playerPos.z - rig.group.position.z;
      const targetAngle = Math.atan2(dx, dz);
      const diff = Math.atan2(
        Math.sin(targetAngle - rig.group.rotation.y),
        Math.cos(targetAngle - rig.group.rotation.y)
      );
      rig.group.rotation.y += diff * Math.min(1, dt * 5);

      if (cheerTimer > 0) {
        cheerTimer -= dt;
        const jumpArc = Math.abs(Math.sin(cheerTimer * Math.PI * 3));
        rig.bodyGroup.position.y = jumpArc * 0.65;
        rig.leftArm.rotation.z = 2.4;
        rig.rightArm.rotation.z = -2.4;
      } else {
        // Gentle synchronized breathing & friendly arm wave
        rig.bodyGroup.position.y = Math.abs(Math.sin(elapsed * 2.2 + x)) * 0.06;
        rig.rightArm.rotation.z = -2.2 + Math.sin(elapsed * 5) * 0.35;
        rig.leftArm.rotation.z = 0;
      }

      if (rig.propeller) {
        rig.propeller.rotation.y += dt * 10;
      }
    },
  };
}

// Stylized Cartoon Tree with large clickable Apples
export function createCartoonTree(scale = 1.0, hasApples = false): THREE.Group {
  const tree = new THREE.Group();
  tree.name = 'CartoonTree';

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.8 });
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28 * scale, 0.45 * scale, 2.2 * scale, 12),
    trunkMat
  );
  trunk.position.y = 1.1 * scale;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  const foliageColors = [0x4ade80, 0x22c55e, 0x16a34a];
  const spheres = [
    { x: 0, y: 2.4, z: 0, r: 1.25 },
    { x: -0.45, y: 2.8, z: 0.3, r: 0.95 },
    { x: 0.4, y: 3.05, z: -0.2, r: 0.9 },
  ];

  spheres.forEach((s, i) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(s.r * scale, 16, 16),
      new THREE.MeshStandardMaterial({ color: foliageColors[i], roughness: 0.65 })
    );
    m.position.set(s.x * scale, s.y * scale, s.z * scale);
    m.castShadow = true;
    tree.add(m);
  });

  if (hasApples) {
    const appleMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25 });
    const applePositions = [
      [-0.65, 2.1, 0.85],
      [0.65, 2.3, 0.8],
      [0.0, 2.6, 1.15],
    ];
    applePositions.forEach(([ax, ay, az]) => {
      const apple = new THREE.Mesh(new THREE.SphereGeometry(0.24 * scale, 12, 12), appleMat);
      apple.position.set(ax * scale, ay * scale, az * scale);
      apple.castShadow = true;
      apple.userData = { isApple: true };
      tree.add(apple);
    });
  }

  return tree;
}

// Bouncy Giant Mushroom Trampoline
export function createMushroomTrampoline(color = '#ef4444', x = 0, z = 0) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.userData = { isMushroom: true };

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.75, 1.1, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.6 })
  );
  stem.position.y = 0.55;
  stem.castShadow = true;
  group.add(stem);

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.46),
    new THREE.MeshStandardMaterial({
      map: createPolkaDotTexture(color, '#ffffff'),
      roughness: 0.35,
    })
  );
  cap.position.y = 1.1;
  cap.rotation.x = Math.PI;
  cap.castShadow = true;
  cap.userData = { isMushroom: true };
  group.add(cap);

  let bounceTimer = 0;

  return {
    group,
    cap,
    bounce: () => {
      bounceTimer = 0.55;
    },
    update: (dt: number) => {
      if (bounceTimer > 0) {
        bounceTimer -= dt;
        const progress = 1 - bounceTimer / 0.55;
        const squish = Math.sin(progress * Math.PI * 4) * 0.26 * (bounceTimer / 0.55);
        cap.scale.set(1 + squish, 1 - squish, 1 + squish);
      } else {
        cap.scale.set(1, 1, 1);
      }
    },
  };
}

// Interactive Shape Pedestal with 3D Sculpted Face & Floating Label
export function createShapePedestal(
  shapeType: 'cube' | 'sphere' | 'cylinder' | 'pyramid' | 'star',
  colorHex: number,
  label: string,
  x = 0,
  z = 0
) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.userData = { isShapeStation: true, shapeType, colorHex, label };

  // Pedestal base
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.25, 0.35, 24),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
  );
  base.position.y = 0.18;
  base.receiveShadow = true;
  group.add(base);

  // Glowing halo ring
  const haloMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.75,
  });
  const halo = new THREE.Mesh(new THREE.RingGeometry(1.08, 1.35, 28), haloMat);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.37;
  group.add(halo);

  // Shape mesh (Large & easy for 4-6yo to see and click)
  let geom: THREE.BufferGeometry;
  let faceZ = 0.58;
  if (shapeType === 'cube') {
    geom = new THREE.BoxGeometry(1.15, 1.15, 1.15);
    faceZ = 0.59;
  } else if (shapeType === 'sphere') {
    geom = new THREE.SphereGeometry(0.75, 24, 24);
    faceZ = 0.73;
  } else if (shapeType === 'cylinder') {
    geom = new THREE.CylinderGeometry(0.65, 0.65, 1.15, 24);
    faceZ = 0.65;
  } else if (shapeType === 'pyramid') {
    geom = new THREE.ConeGeometry(0.85, 1.25, 4);
    geom.rotateY(Math.PI / 4);
    faceZ = 0.42;
  } else {
    geom = createStarGeometry(0.45, 0.9, 5, 0.42);
    faceZ = 0.25;
  }

  const shapeMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.3,
    metalness: 0.12,
  });

  const shapeMesh = new THREE.Mesh(geom, shapeMat);
  shapeMesh.position.y = 1.25;
  shapeMesh.castShadow = true;
  shapeMesh.userData = { isShapeTarget: true, shapeType, colorHex, label };

  // Add cute 3D eyes directly to the shape!
  add3DCuteFace(shapeMesh, faceZ, 0.05, 1.15);
  group.add(shapeMesh);

  // Floating text badge above shape
  const badge = createFloatingLabelSprite(label, '#ffffff', '#0f172a');
  badge.position.set(0, 2.45, 0);
  group.add(badge);

  return { group, shapeMesh, halo, badge };
}

export function createRainbowMesh(): THREE.Group {
  const rainbow = new THREE.Group();
  const colors = [0xef4444, 0xf97316, 0xeab308, 0x22c55e, 0x06b6d4, 0x8b5cf6];
  const baseRadius = 26;
  const tubeWidth = 0.65;

  colors.forEach((col, i) => {
    const r = baseRadius + i * tubeWidth;
    const geom = new THREE.TorusGeometry(r, tubeWidth * 0.48, 12, 48, Math.PI);
    const mat = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.85,
    });
    const arch = new THREE.Mesh(geom, mat);
    rainbow.add(arch);
  });

  rainbow.position.set(0, -2, -28);
  return rainbow;
}

export function createPlaygroundSlide(x: number, z: number): THREE.Group {
  const slideGroup = new THREE.Group();
  slideGroup.position.set(x, 0, z);
  slideGroup.userData = { isSlide: true };

  const woodMat = new THREE.MeshStandardMaterial({
    map: createWoodTexture(),
    roughness: 0.6,
  });
  const plasticMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    roughness: 0.25,
    metalness: 0.2,
  });

  const postGeom = new THREE.CylinderGeometry(0.11, 0.11, 2.8, 10);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(postGeom, woodMat);
    post.position.set(px * 0.7, 1.4, pz * 0.7);
    post.castShadow = true;
    slideGroup.add(post);
  });

  const platform = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.16, 1.6), woodMat);
  platform.position.y = 2.0;
  platform.receiveShadow = true;
  slideGroup.add(platform);

  const chute = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.7, 4.0, 16, 1, true, 0, Math.PI),
    plasticMat
  );
  chute.rotation.z = Math.PI / 2;
  chute.rotation.y = -0.55;
  chute.position.set(1.6, 1.0, 0);
  chute.castShadow = true;
  chute.userData = { isSlide: true };
  slideGroup.add(chute);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(1.45, 0.95, 4),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
  );
  roof.position.y = 3.2;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  slideGroup.add(roof);

  return slideGroup;
}

export function create3DAnimalMascot(animalType: AnimalMascotType): {
  mascotGroup: THREE.Group;
  leftFlap?: THREE.Object3D;
  rightFlap?: THREE.Object3D;
} {
  const mascotGroup = new THREE.Group();
  let leftFlap: THREE.Object3D | undefined;
  let rightFlap: THREE.Object3D | undefined;

  if (animalType === 'bee') {
    // 3D Cute Striped Bee with flapping translucent wings
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.82,
      roughness: 0.15,
    });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), bodyMat);
    body.scale.set(1.0, 0.92, 1.15);
    body.castShadow = true;
    mascotGroup.add(body);

    [-0.12, 0.14].forEach((zPos) => {
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.055, 10, 24), stripeMat);
      stripe.position.z = zPos;
      mascotGroup.add(stripe);
    });

    // Antennae
    [-0.14, 0.14].forEach((xPos) => {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 8), stripeMat);
      ant.position.set(xPos, 0.44, 0.15);
      ant.rotation.z = xPos > 0 ? -0.3 : 0.3;
      mascotGroup.add(ant);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), stripeMat);
      tip.position.set(xPos * 1.35, 0.54, 0.15);
      mascotGroup.add(tip);
    });

    const lWing = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), wingMat);
    lWing.scale.set(1.2, 0.18, 0.65);
    lWing.position.set(-0.42, 0.28, -0.05);
    mascotGroup.add(lWing);
    leftFlap = lWing;

    const rWing = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), wingMat);
    rWing.scale.set(1.2, 0.18, 0.65);
    rWing.position.set(0.42, 0.28, -0.05);
    mascotGroup.add(rWing);
    rightFlap = rWing;

    add3DCuteFace(mascotGroup, 0.48, 0.02, 0.85);
  } else if (animalType === 'elephant') {
    // 3D Cute Elephant with big flapping ears and curling trunk
    const eleMat = new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.35 });
    const innerEarMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.45 });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 20, 20), eleMat);
    head.castShadow = true;
    mascotGroup.add(head);

    // Big flapping ears
    const lEarGroup = new THREE.Group();
    lEarGroup.position.set(-0.38, 0.05, -0.05);
    const lEar = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), eleMat);
    lEar.scale.set(0.95, 1.15, 0.25);
    lEar.position.x = -0.15;
    const lInner = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), innerEarMat);
    lInner.scale.set(0.9, 1.05, 0.28);
    lInner.position.set(-0.15, 0, 0.03);
    lEarGroup.add(lEar, lInner);
    mascotGroup.add(lEarGroup);
    leftFlap = lEarGroup;

    const rEarGroup = new THREE.Group();
    rEarGroup.position.set(0.38, 0.05, -0.05);
    const rEar = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), eleMat);
    rEar.scale.set(0.95, 1.15, 0.25);
    rEar.position.x = 0.15;
    const rInner = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), innerEarMat);
    rInner.scale.set(0.9, 1.05, 0.28);
    rInner.position.set(0.15, 0, 0.03);
    rEarGroup.add(rEar, rInner);
    mascotGroup.add(rEarGroup);
    rightFlap = rEarGroup;

    // Cute curved trunk
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.38, 12), eleMat);
    trunk.position.set(0, -0.08, 0.46);
    trunk.rotation.x = 0.65;
    mascotGroup.add(trunk);

    add3DCuteFace(mascotGroup, 0.43, 0.08, 0.85);
  } else if (animalType === 'iguana') {
    // 3D Emerald Iguana with orange dorsal crest spikes & wagging tail
    const igMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35 });
    const crestMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), igMat);
    body.scale.set(0.95, 0.95, 1.12);
    body.castShadow = true;
    mascotGroup.add(body);

    // Dorsal crest spikes
    for (let s = 0; s < 4; s++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 8), crestMat);
      spike.position.set(0, 0.42 - s * 0.05, 0.05 - s * 0.15);
      spike.rotation.x = -0.35;
      mascotGroup.add(spike);
    }

    // Wagging tail
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 12), igMat);
    tail.position.set(0, -0.1, -0.52);
    tail.rotation.x = -Math.PI / 2.3;
    mascotGroup.add(tail);
    leftFlap = tail;

    add3DCuteFace(mascotGroup, 0.46, 0.04, 0.88);
  } else if (animalType === 'unicorn') {
    // 3D Magical Unicorn with golden horn & rainbow mane
    const uniMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
    const hornMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      metalness: 0.6,
      roughness: 0.2,
    });
    const earMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.4 });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), uniMat);
    head.castShadow = true;
    mascotGroup.add(head);

    // Golden spiral horn
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 14), hornMat);
    horn.position.set(0, 0.54, 0.16);
    horn.rotation.x = 0.22;
    mascotGroup.add(horn);

    // Rainbow mane puffs
    const maneColors = [0xf43f5e, 0xfacc15, 0x38bdf8, 0xa855f7];
    maneColors.forEach((col, idx) => {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 12, 12),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
      );
      puff.position.set(0, 0.4 - idx * 0.14, -0.22 - idx * 0.05);
      mascotGroup.add(puff);
    });

    // Cute ears
    [-0.25, 0.25].forEach((xPos, i) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 10), earMat);
      ear.position.set(xPos, 0.4, 0);
      ear.rotation.z = xPos > 0 ? -0.25 : 0.25;
      mascotGroup.add(ear);
      if (i === 0) leftFlap = ear;
      else rightFlap = ear;
    });

    add3DCuteFace(mascotGroup, 0.42, 0.02, 0.85);
  } else if (animalType === 'monkey') {
    // 3D Cute Monkey with big tan ears
    const brownMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.45 });
    const tanMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.45 });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), brownMat);
    head.castShadow = true;
    mascotGroup.add(head);

    [-0.42, 0.42].forEach((xPos, i) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 14), tanMat);
      ear.scale.set(0.9, 1, 0.45);
      ear.position.set(xPos, 0.05, 0);
      mascotGroup.add(ear);
      if (i === 0) leftFlap = ear;
      else rightFlap = ear;
    });

    add3DCuteFace(mascotGroup, 0.42, 0.02, 0.85);
  } else if (animalType === 'duck') {
    // 3D Yellow Duckling with orange bill & flapping wings
    const duckMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
    const billMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), duckMat);
    body.castShadow = true;
    mascotGroup.add(body);

    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.22), billMat);
    bill.position.set(0, -0.04, 0.44);
    mascotGroup.add(bill);

    [-0.42, 0.42].forEach((xPos, i) => {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), duckMat);
      wing.scale.set(0.45, 0.9, 0.7);
      wing.position.set(xPos, 0, 0);
      mascotGroup.add(wing);
      if (i === 0) leftFlap = wing;
      else rightFlap = wing;
    });

    add3DCuteFace(mascotGroup, 0.41, 0.08, 0.82);
  } else if (animalType === 'frog') {
    // 3D Green Frog with raised eye domes
    const frogMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.35 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), frogMat);
    head.scale.set(1.12, 0.88, 1.0);
    head.castShadow = true;
    mascotGroup.add(head);

    [-0.2, 0.2].forEach((xPos) => {
      const bump = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), frogMat);
      bump.position.set(xPos, 0.32, 0.12);
      mascotGroup.add(bump);
    });

    add3DCuteFace(mascotGroup, 0.42, 0.08, 0.9);
  } else if (animalType === 'lion') {
    // 3D Golden Lion with fluffy orange mane ring
    const lionMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4 });
    const maneMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.55 });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 20, 20), lionMat);
    head.castShadow = true;
    mascotGroup.add(head);

    for (let m = 0; m < 10; m++) {
      const a = (m / 10) * Math.PI * 2;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), maneMat);
      puff.position.set(Math.cos(a) * 0.38, Math.sin(a) * 0.38, -0.06);
      mascotGroup.add(puff);
    }

    add3DCuteFace(mascotGroup, 0.41, 0.02, 0.85);
  } else if (animalType === 'tiger') {
    // 3D Orange Tiger with black stripes
    const tigMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.38 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), tigMat);
    head.castShadow = true;
    mascotGroup.add(head);

    [-0.26, 0.26].forEach((xPos, i) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), tigMat);
      ear.position.set(xPos, 0.36, 0);
      mascotGroup.add(ear);
      if (i === 0) leftFlap = ear;
      else rightFlap = ear;
    });

    [-0.12, 0.12].forEach((yPos) => {
      const st = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.035, 8, 20), stripeMat);
      st.position.y = yPos;
      st.rotation.x = Math.PI / 2;
      mascotGroup.add(st);
    });

    add3DCuteFace(mascotGroup, 0.42, 0.02, 0.85);
  } else if (animalType === 'bunny') {
    // 3D Cute Bunny with long upright ears
    const bunMat = new THREE.MeshStandardMaterial({ color: 0xfdf2f8, roughness: 0.35 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.4 });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.41, 20, 20), bunMat);
    head.castShadow = true;
    mascotGroup.add(head);

    [-0.18, 0.18].forEach((xPos, i) => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.34, 8, 12), pinkMat);
      ear.position.set(xPos, 0.5, 0);
      ear.rotation.z = xPos > 0 ? -0.15 : 0.15;
      mascotGroup.add(ear);
      if (i === 0) leftFlap = ear;
      else rightFlap = ear;
    });

    add3DCuteFace(mascotGroup, 0.41, 0.02, 0.85);
  } else if (animalType === 'cow') {
    // 3D Spotted Cow with golden horns & pink snout
    const cowMat = new THREE.MeshStandardMaterial({
      map: createPolkaDotTexture('#ffffff', '#1e293b'),
      roughness: 0.4,
    });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.3 });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), cowMat);
    head.castShadow = true;
    mascotGroup.add(head);

    [-0.24, 0.24].forEach((xPos) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 10), hornMat);
      horn.position.set(xPos, 0.42, 0.05);
      horn.rotation.z = xPos > 0 ? -0.3 : 0.3;
      mascotGroup.add(horn);
    });

    add3DCuteFace(mascotGroup, 0.42, 0.04, 0.85);
  } else if (animalType === 'dolphin' || animalType === 'seal') {
    // 3D Aqua Dolphin / Seal with flapping side fins
    const seaMat = new THREE.MeshStandardMaterial({
      color: animalType === 'dolphin' ? 0x38bdf8 : 0x2dd4bf,
      roughness: 0.25,
    });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), seaMat);
    body.castShadow = true;
    mascotGroup.add(body);

    if (animalType === 'dolphin') {
      const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 10), seaMat);
      dorsal.position.set(0, 0.46, -0.05);
      dorsal.rotation.x = -0.35;
      mascotGroup.add(dorsal);
    }

    [-0.42, 0.42].forEach((xPos, i) => {
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 10), seaMat);
      fin.position.set(xPos, -0.05, 0);
      fin.rotation.z = xPos > 0 ? -1.1 : 1.1;
      mascotGroup.add(fin);
      if (i === 0) leftFlap = fin;
      else rightFlap = fin;
    });

    add3DCuteFace(mascotGroup, 0.42, 0.03, 0.85);
  } else {
    // Bear / Cat default with cute ears
    const bearMat = new THREE.MeshStandardMaterial({
      color: animalType === 'cat' ? 0xa855f7 : 0xd97706,
      roughness: 0.4,
    });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), bearMat);
    head.castShadow = true;
    mascotGroup.add(head);

    [-0.28, 0.28].forEach((xPos, i) => {
      const ear = new THREE.Mesh(
        animalType === 'cat'
          ? new THREE.ConeGeometry(0.14, 0.26, 10)
          : new THREE.SphereGeometry(0.16, 14, 14),
        bearMat
      );
      ear.position.set(xPos, 0.36, 0);
      mascotGroup.add(ear);
      if (i === 0) leftFlap = ear;
      else rightFlap = ear;
    });

    add3DCuteFace(mascotGroup, 0.42, 0.02, 0.85);
  }

  return { mascotGroup, leftFlap, rightFlap };
}

export function createLetterAnimalPedestal(
  char: string,
  animalType: AnimalMascotType,
  colorHex: number,
  label: string,
  x: number,
  z: number
) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.userData = { isLetter: true, char };

  // 1. White Pedestal Base + Glowing Ring
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.0, 1.2, 0.35, 24),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
  );
  base.position.y = 0.18;
  base.receiveShadow = true;
  group.add(base);

  const halo = new THREE.Mesh(
    new THREE.RingGeometry(1.05, 1.32, 28),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.37;
  group.add(halo);

  // 2. Upright 3D Letter Medallion (Using CircleGeometry for front/back so letters are 100% UPRIGHT!)
  const lCan = document.createElement('canvas');
  lCan.width = 256;
  lCan.height = 256;
  const lctx = lCan.getContext('2d')!;
  const hexStr = '#' + colorHex.toString(16).padStart(6, '0');

  lctx.fillStyle = hexStr;
  lctx.beginPath();
  lctx.arc(128, 128, 118, 0, Math.PI * 2);
  lctx.fill();
  lctx.lineWidth = 14;
  lctx.strokeStyle = '#ffffff';
  lctx.stroke();

  lctx.fillStyle = '#ffffff';
  lctx.font = '900 148px Nunito, Fredoka, sans-serif';
  lctx.textAlign = 'center';
  lctx.textBaseline = 'middle';
  lctx.fillText(char, 128, 134);

  const lTex = new THREE.CanvasTexture(lCan);
  lTex.colorSpace = THREE.SRGBColorSpace;

  const coinGroup = new THREE.Group();
  coinGroup.position.set(0, 1.05, 0.18);
  coinGroup.userData = { isLetter: true, char };

  const rimMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.3,
    metalness: 0.12,
  });
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.24, 28), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.castShadow = true;
  rim.userData = { isLetter: true, char };
  coinGroup.add(rim);

  const faceMat = new THREE.MeshBasicMaterial({ map: lTex });
  const frontFace = new THREE.Mesh(new THREE.CircleGeometry(0.67, 28), faceMat);
  frontFace.position.z = 0.125;
  frontFace.userData = { isLetter: true, char };
  coinGroup.add(frontFace);

  const backFace = new THREE.Mesh(new THREE.CircleGeometry(0.67, 28), faceMat);
  backFace.position.z = -0.125;
  backFace.rotation.y = Math.PI;
  backFace.userData = { isLetter: true, char };
  coinGroup.add(backFace);

  group.add(coinGroup);

  // 3. Cute 3D Animated Animal Mascot perched happily above the letter!
  const { mascotGroup, leftFlap, rightFlap } = create3DAnimalMascot(animalType);
  mascotGroup.position.set(0, 2.02, 0);
  mascotGroup.userData = { isLetter: true, char };
  mascotGroup.traverse((child) => {
    child.userData = { ...child.userData, isLetter: true, char };
  });
  group.add(mascotGroup);

  // 4. Floating Label Badge above the Animal Mascot
  const badge = createFloatingLabelSprite(label, '#ffffff', '#0f172a');
  badge.position.set(0, 2.98, 0);
  group.add(badge);

  return {
    group,
    coinGroup,
    rimMat,
    mascotGroup,
    leftFlap,
    rightFlap,
    badge,
  };
}

