import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import * as THREE from 'three';
import { initializeAnalytics, trackEvent } from './analytics';

type Artwork = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  year: string;
  image: string;
  credit: string;
};

const artworks: Artwork[] = [
  {
    id: 'together',
    title: 'The beginning',
    subtitle: 'A moment, held still',
    description: 'Some memories do not need a long story. They simply remind us where a beautiful chapter began.',
    year: 'A moment to remember',
    image: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1100&q=88',
    credit: 'Sample photograph via Unsplash',
  },
  {
    id: 'summer',
    title: 'A softer summer',
    subtitle: 'Warm light, slow days',
    description: 'An imaginary postcard from a summer that never really has to end.',
    year: 'Summer collection',
    image: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1100&q=88',
    credit: 'Sample photograph via Unsplash',
  },
  {
    id: 'journey',
    title: 'Somewhere far away',
    subtitle: 'The joy of getting lost',
    description: 'A reminder that the journey can become the memory we treasure most.',
    year: 'Travel collection',
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1100&q=88',
    credit: 'Sample photograph via Unsplash',
  },
  {
    id: 'mountains',
    title: 'The quiet between',
    subtitle: 'A place to breathe',
    description: 'The kind of quiet that makes everything else feel a little more meaningful.',
    year: 'Alpine collection',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1100&q=88',
    credit: 'Sample photograph via Unsplash',
  },
  {
    id: 'friends',
    title: 'All in one place',
    subtitle: 'The people who make it home',
    description: 'A celebration of shared laughter, familiar faces and the small moments that become everything.',
    year: 'People collection',
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1100&q=88',
    credit: 'Sample photograph via Unsplash',
  },
  {
    id: 'coast',
    title: 'The last light',
    subtitle: 'Until we meet again',
    description: 'A little reminder to pause, look around and keep the moments that matter.',
    year: 'Places collection',
    image: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=1100&q=88',
    credit: 'Sample photograph via Unsplash',
  },
  {
    id: 'slow-morning',
    title: 'A slow morning',
    subtitle: 'Nothing else to do',
    description: 'A quiet corner of the world, made memorable by the people and conversations around it.',
    year: 'Little moments collection',
    image: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1100&q=88',
    credit: 'Sample photograph via Unsplash',
  },
  {
    id: 'open-road',
    title: 'The open road',
    subtitle: 'Somewhere new',
    description: 'A reminder that every journey begins with the decision to take the first step.',
    year: 'Journeys collection',
    image: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1100&q=88',
    credit: 'Sample photograph via Unsplash',
  },
  {
    id: 'blue-hour',
    title: 'The blue hour',
    subtitle: 'Between day and night',
    description: 'The world slows down, the light changes, and an ordinary evening becomes a keepsake.',
    year: 'Places collection',
    image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1100&q=88',
    credit: 'Sample photograph via Unsplash',
  },
  {
    id: 'together-again',
    title: 'Together, again',
    subtitle: 'The best kind of familiar',
    description: 'The most meaningful places are often the ones where we find each other.',
    year: 'People collection',
    image: 'https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=1100&q=88',
    credit: 'Sample photograph via Unsplash',
  },
];

const wallWidth = 50;
const wallDepth = 18;
const roomHeight = 5.4;
const roomHalfWidth = 11;
const wingHalfWidth = 25;

type TouchVector = { x: number; y: number };

function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [hintVisible, setHintVisible] = useState(true);
  const [activeRoom, setActiveRoom] = useState('The moments we keep');
  const [loadedArtworkCount, setLoadedArtworkCount] = useState(0);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [joystickVisual, setJoystickVisual] = useState<TouchVector>({ x: 0, y: 0 });
  const activeRoomRef = useRef('The moments we keep');
  const joystickRef = useRef<TouchVector>({ x: 0, y: 0 });
  const enteredRef = useRef(entered);
  const selectedArtworkRef = useRef(selectedArtwork);
  enteredRef.current = entered;
  selectedArtworkRef.current = selectedArtwork;

  useEffect(() => {
    initializeAnalytics();
  }, []);

  useEffect(() => {
    if (selectedArtwork) trackEvent('artwork_open', { artwork: selectedArtwork.id, title: selectedArtwork.title });
  }, [selectedArtwork]);

  useEffect(() => {
    trackEvent('exhibition_room_view', { room: activeRoom });
  }, [activeRoom]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#171715');
    scene.fog = new THREE.Fog('#171715', 22, 44);

    const camera = new THREE.PerspectiveCamera(52, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 3.4, 9.4);

    const isCompactDevice = window.matchMedia('(max-width: 760px)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isCompactDevice,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isCompactDevice ? 1.35 : 1.8));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'gallery-canvas';
    mount.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xf3eadb, 0x292624, 1.8);
    scene.add(hemi);
    const galleryKeyLight = new THREE.DirectionalLight(0xffead0, 1.1);
    galleryKeyLight.position.set(-7, 10, 8);
    galleryKeyLight.castShadow = true;
    galleryKeyLight.shadow.mapSize.set(1024, 1024);
    galleryKeyLight.shadow.camera.left = -30;
    galleryKeyLight.shadow.camera.right = 30;
    galleryKeyLight.shadow.camera.top = 16;
    galleryKeyLight.shadow.camera.bottom = -16;
    galleryKeyLight.shadow.bias = -0.0003;
    scene.add(galleryKeyLight);
    const ambient = new THREE.AmbientLight(0xffffff, 0.42);
    scene.add(ambient);

    const warmLight = new THREE.PointLight(0xffd7a0, 28, 30, 1.7);
    warmLight.position.set(0, 4.4, 0.2);
    scene.add(warmLight);

    const makeBox = (name: string, size: [number, number, number], pos: [number, number, number], mat: THREE.Material, receiveShadow = true) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
      mesh.name = name;
      mesh.position.set(...pos);
      mesh.receiveShadow = receiveShadow;
      mesh.castShadow = true;
      scene.add(mesh);
      return mesh;
    };

    const floorMat = new THREE.MeshStandardMaterial({ color: '#3b3935', roughness: 0.34, metalness: 0.14 });
    const wallMat = new THREE.MeshStandardMaterial({ color: '#d7d0c5', roughness: 0.88, metalness: 0.02 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#8a775f', roughness: 0.42, metalness: 0.45 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#262522', roughness: 0.72 });

    makeBox('gallery floor', [wallWidth, 0.28, wallDepth], [0, -0.14, 0], floorMat);
    makeBox('gallery ceiling', [wallWidth, 0.24, wallDepth], [0, roomHeight, 0], new THREE.MeshStandardMaterial({ color: '#b9b0a3', roughness: 0.95 }));
    makeBox('back wall', [wallWidth, roomHeight, 0.34], [0, roomHeight / 2, -wallDepth / 2], wallMat);
    makeBox('left outer wall', [0.34, roomHeight, wallDepth], [-wingHalfWidth, roomHeight / 2, 0], wallMat);
    makeBox('right outer wall', [0.34, roomHeight, wallDepth], [wingHalfWidth, roomHeight / 2, 0], wallMat);

    // Two open thresholds connect the central salon to the side exhibitions.
    // Each partition is split into a front and rear wall section, leaving a generous doorway.
    makeBox('left partition rear', [0.34, roomHeight, 6.4], [-roomHalfWidth, roomHeight / 2, -5.8], wallMat);
    makeBox('left partition front', [0.34, roomHeight, 6.4], [-roomHalfWidth, roomHeight / 2, 5.8], wallMat);
    makeBox('right partition rear', [0.34, roomHeight, 6.4], [roomHalfWidth, roomHeight / 2, -5.8], wallMat);
    makeBox('right partition front', [0.34, roomHeight, 6.4], [roomHalfWidth, roomHeight / 2, 5.8], wallMat);
    makeBox('left doorway lintel', [0.34, 0.36, 5.2], [-roomHalfWidth, roomHeight - 0.18, 0], wallMat);
    makeBox('right doorway lintel', [0.34, 0.36, 5.2], [roomHalfWidth, roomHeight - 0.18, 0], wallMat);

    // A broad central entrance plus solid front walls around each side gallery.
    makeBox('entry left wall', [7.1, roomHeight, 0.34], [-7.45, roomHeight / 2, wallDepth / 2], wallMat);
    makeBox('entry right wall', [7.1, roomHeight, 0.34], [7.45, roomHeight / 2, wallDepth / 2], wallMat);
    makeBox('left wing front wall', [14, roomHeight, 0.34], [-18, roomHeight / 2, wallDepth / 2], wallMat);
    makeBox('right wing front wall', [14, roomHeight, 0.34], [18, roomHeight / 2, wallDepth / 2], wallMat);
    makeBox('entry lintel', [7.8, 0.42, 0.34], [0, roomHeight - 0.21, wallDepth / 2], wallMat);

    // Fine architectural trim and ceiling rails.
    makeBox('rear brass baseboard', [wallWidth, 0.12, 0.08], [0, 0.12, -wallDepth / 2 + 0.2], trimMat);
    makeBox('left brass baseboard', [0.08, 0.12, wallDepth], [-wallWidth / 2 + 0.2, 0.12, 0], trimMat);
    makeBox('right brass baseboard', [0.08, 0.12, wallDepth], [wallWidth / 2 - 0.2, 0.12, 0], trimMat);
    makeBox('ceiling rail left', [0.08, 0.08, wallDepth - 1], [-8.8, roomHeight - 0.24, 0], trimMat);
    makeBox('ceiling rail right', [0.08, 0.08, wallDepth - 1], [8.8, roomHeight - 0.24, 0], trimMat);
    makeBox('left exhibition rail', [0.08, 0.08, wallDepth - 1], [-18, roomHeight - 0.24, 0], trimMat);
    makeBox('right exhibition rail', [0.08, 0.08, wallDepth - 1], [18, roomHeight - 0.24, 0], trimMat);

    const addSpot = (x: number, z: number, targetX: number, targetZ: number) => {
      const spot = new THREE.SpotLight(0xffe1b8, 78, 16, Math.PI / 5.5, 0.45, 1.4);
      spot.position.set(x, roomHeight - 0.5, z);
      spot.target.position.set(targetX, 2.4, targetZ);
      spot.castShadow = false;
      scene.add(spot, spot.target);
    };
    [-6.5, -2.2, 2.2, 6.5].forEach((x) => addSpot(x, -4.5, x, -8.3));
    addSpot(-9.4, -4.5, -10, -5.6);
    addSpot(9.4, -4.5, 10, -5.6);
    addSpot(-18, -4.5, -18, -8.3);
    addSpot(18, -4.5, 18, -8.3);
    addSpot(-23, 0, -24, 0);
    addSpot(23, 0, 24, 0);

    const fallbackTexture = (label: string) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 384;
      const ctx = canvas.getContext('2d')!;
      const gradient = ctx.createLinearGradient(0, 0, 512, 384);
      gradient.addColorStop(0, '#80786c');
      gradient.addColorStop(1, '#c3a987');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 512, 384);
      ctx.fillStyle = 'rgba(255,255,255,.76)';
      ctx.font = '28px Georgia';
      ctx.textAlign = 'center';
      ctx.fillText(label, 256, 200);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    };

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    const artworkPlanes: THREE.Object3D[] = [];
    let completedArtworkLoads = 0;
    const markArtworkReady = () => {
      completedArtworkLoads += 1;
      setLoadedArtworkCount(completedArtworkLoads);
    };

    const makeCaptionTexture = (art: Artwork) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 96;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#f0e8dc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#37332e';
      ctx.font = '27px Georgia';
      ctx.textAlign = 'center';
      ctx.fillText(art.title, 256, 40);
      ctx.fillStyle = '#81776a';
      ctx.font = '15px Arial';
      ctx.fillText(art.subtitle.toUpperCase(), 256, 69);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const addArtwork = (art: Artwork, position: THREE.Vector3, rotationY: number, width = 2.55, height = 1.85) => {
      const group = new THREE.Group();
      group.position.copy(position);
      group.rotation.y = rotationY;
      const frame = new THREE.MeshStandardMaterial({ color: '#80694e', roughness: 0.31, metalness: 0.56 });
      const back = new THREE.Mesh(new THREE.BoxGeometry(width + 0.21, height + 0.21, 0.15), darkMat);
      back.position.z = -0.045;
      back.castShadow = true;
      group.add(back);
      const bar = 0.105;
      const top = new THREE.Mesh(new THREE.BoxGeometry(width + bar * 2, bar, 0.2), frame);
      const bottom = top.clone();
      const left = new THREE.Mesh(new THREE.BoxGeometry(bar, height, 0.2), frame);
      const right = left.clone();
      top.position.set(0, height / 2 + bar / 2, 0.015);
      bottom.position.set(0, -height / 2 - bar / 2, 0.015);
      left.position.set(-width / 2 - bar / 2, 0, 0.015);
      right.position.set(width / 2 + bar / 2, 0, 0.015);
      group.add(top, bottom, left, right);

      const mat = new THREE.MeshBasicMaterial({ map: fallbackTexture(art.title), side: THREE.DoubleSide });
      const picture = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
      picture.position.z = 0.075;
      picture.userData.artwork = art;
      group.add(picture);
      artworkPlanes.push(picture);

      loader.load(art.image, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
        mat.map = texture;
        mat.needsUpdate = true;
        markArtworkReady();
      }, undefined, () => {
        // Keep the elegant generated frame texture if an external sample image is unavailable.
        markArtworkReady();
      });

      const caption = new THREE.Mesh(
        new THREE.PlaneGeometry(width * 0.98, 0.36),
        new THREE.MeshBasicMaterial({ map: makeCaptionTexture(art), side: THREE.DoubleSide }),
      );
      caption.position.set(0, -height / 2 - 0.29, 0.085);
      group.add(caption);
      scene.add(group);
    };

    // Three connected exhibitions: the main salon, a travel wing and a people wing.
    addArtwork(artworks[0], new THREE.Vector3(-7.2, 2.7, -8.76), 0, 2.7, 1.9);
    addArtwork(artworks[1], new THREE.Vector3(-2.35, 2.7, -8.76), 0, 2.7, 1.9);
    addArtwork(artworks[2], new THREE.Vector3(2.35, 2.7, -8.76), 0, 2.7, 1.9);
    addArtwork(artworks[3], new THREE.Vector3(7.2, 2.7, -8.76), 0, 2.7, 1.9);
    addArtwork(artworks[4], new THREE.Vector3(-10.76, 2.65, -5.6), Math.PI / 2, 2.5, 1.85);
    addArtwork(artworks[5], new THREE.Vector3(10.76, 2.65, -5.6), -Math.PI / 2, 2.5, 1.85);

    // Artworks continue into both side galleries so the visitor has a reason to explore.
    addArtwork(artworks[6], new THREE.Vector3(-24.82, 2.65, -1.8), Math.PI / 2, 2.8, 2.0);
    addArtwork(artworks[7], new THREE.Vector3(24.82, 2.65, -1.8), -Math.PI / 2, 2.8, 2.0);
    addArtwork(artworks[8], new THREE.Vector3(-18, 2.7, -8.76), 0, 2.8, 2.0);
    addArtwork(artworks[9], new THREE.Vector3(18, 2.7, -8.76), 0, 2.8, 2.0);

    // Small room plaques help visitors understand the exhibition layout at each threshold.
    const makeRoomPlaque = (label: string, x: number, rotationY: number) => {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 128;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#292722';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#b89a72';
      ctx.lineWidth = 3;
      ctx.strokeRect(9, 9, canvas.width - 18, canvas.height - 18);
      ctx.fillStyle = '#e9dece';
      ctx.font = '600 30px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(label.toUpperCase(), 320, 78);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      const plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(2.7, 0.54),
        new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide }),
      );
      plaque.position.set(x, 4.55, 0);
      plaque.rotation.y = rotationY;
      scene.add(plaque);
    };
    makeRoomPlaque('Journeys & Places', -10.72, Math.PI / 2);
    makeRoomPlaque('Little Moments', 10.72, -Math.PI / 2);

    // Minimal bench and sculptural planters keep the room from feeling like an empty test scene.
    const benchWood = new THREE.MeshStandardMaterial({ color: '#534235', roughness: 0.48 });
    makeBox('bench seat', [3.2, 0.18, 0.62], [-5.7, 0.72, 1.2], benchWood);
    makeBox('bench support A', [0.14, 0.72, 0.5], [-6.9, 0.36, 1.2], darkMat);
    makeBox('bench support B', [0.14, 0.72, 0.5], [-4.5, 0.36, 1.2], darkMat);

    const addPlant = (x: number, z: number) => {
      const potMat = new THREE.MeshStandardMaterial({ color: '#8a7560', roughness: 0.8 });
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.62, 18), potMat);
      pot.position.set(x, 0.31, z);
      pot.castShadow = true;
      scene.add(pot);
      const stemMat = new THREE.MeshStandardMaterial({ color: '#495a42', roughness: 0.8 });
      for (let i = 0; i < 7; i++) {
        const angle = (i / 7) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.55, 4, 8), stemMat);
        leaf.position.set(x + Math.cos(angle) * 0.26, 1.12 + (i % 2) * 0.17, z + Math.sin(angle) * 0.26);
        leaf.rotation.z = Math.cos(angle) * 0.55;
        leaf.rotation.x = Math.sin(angle) * 0.45;
        scene.add(leaf);
      }
    };
    addPlant(-9.5, 7.1);
    addPlant(9.5, 7.1);
    addPlant(-20.5, 6.9);
    addPlant(20.5, 6.9);

    // A softly lit sculpture plinth in the centre, kept clear of the walking route.
    const plinthMat = new THREE.MeshStandardMaterial({ color: '#b8ad9d', roughness: 0.56 });
    makeBox('sculpture plinth', [1.15, 0.9, 1.15], [4.9, 0.45, 1.7], plinthMat);
    const sculpture = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.34, 0.105, 96, 12, 2, 3),
      new THREE.MeshStandardMaterial({ color: '#a88b67', metalness: 0.76, roughness: 0.23 }),
    );
    sculpture.position.set(4.9, 1.25, 1.7);
    sculpture.castShadow = true;
    scene.add(sculpture);

    // Procedural human avatar: deliberately simple for the first prototype; replaceable with a GLB later.
    const avatar = new THREE.Group();
    avatar.position.set(0, 0, 5.5);
    scene.add(avatar);
    const skin = new THREE.MeshStandardMaterial({ color: '#b98568', roughness: 0.84 });
    const outfit = new THREE.MeshStandardMaterial({ color: '#d5c9b6', roughness: 0.78 });
    const trousers = new THREE.MeshStandardMaterial({ color: '#343b40', roughness: 0.83 });
    const shoes = new THREE.MeshStandardMaterial({ color: '#242321', roughness: 0.72 });
    const hair = new THREE.MeshStandardMaterial({ color: '#302b28', roughness: 0.9 });
    const createAvatarPart = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D, pos: [number, number, number]) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(...pos);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };
    createAvatarPart(new THREE.CapsuleGeometry(0.34, 0.55, 5, 10), outfit, avatar, [0, 1.18, 0]);
    createAvatarPart(new THREE.SphereGeometry(0.235, 20, 16), skin, avatar, [0, 1.95, 0]);
    createAvatarPart(new THREE.SphereGeometry(0.24, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), hair, avatar, [0, 2.02, -0.018]);
    createAvatarPart(new THREE.BoxGeometry(0.16, 0.12, 0.14), skin, avatar, [0, 1.94, -0.22]);
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.39, 1.39, 0);
    avatar.add(leftArm);
    createAvatarPart(new THREE.CapsuleGeometry(0.105, 0.53, 4, 8), outfit, leftArm, [0, -0.31, 0]);
    const rightArm = new THREE.Group();
    rightArm.position.set(0.39, 1.39, 0);
    avatar.add(rightArm);
    createAvatarPart(new THREE.CapsuleGeometry(0.105, 0.53, 4, 8), outfit, rightArm, [0, -0.31, 0]);
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.16, 0.76, 0);
    avatar.add(leftLeg);
    createAvatarPart(new THREE.CapsuleGeometry(0.13, 0.59, 4, 8), trousers, leftLeg, [0, -0.32, 0]);
    createAvatarPart(new THREE.BoxGeometry(0.27, 0.12, 0.42), shoes, leftLeg, [0, -0.69, -0.07]);
    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.16, 0.76, 0);
    avatar.add(rightLeg);
    createAvatarPart(new THREE.CapsuleGeometry(0.13, 0.59, 4, 8), trousers, rightLeg, [0, -0.32, 0]);
    createAvatarPart(new THREE.BoxGeometry(0.27, 0.12, 0.42), shoes, rightLeg, [0, -0.69, -0.07]);

    const keys = new Set<string>();
    const keyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(key)) event.preventDefault();
      keys.add(key);
      if (key === 'escape') setSelectedArtwork(null);
      if (key === 'e' && !selectedArtworkRef.current && artworkPlanes.length) {
        const nearest = artworks
          .map((art, index) => ({ art, object: artworkPlanes[index] }))
          .map(({ art, object }) => ({ art, distance: object.getWorldPosition(new THREE.Vector3()).distanceTo(avatar.position) }))
          .sort((a, b) => a.distance - b.distance)[0];
        if (nearest && nearest.distance < 4.2) setSelectedArtwork(nearest.art);
      }
    };
    const keyUp = (event: KeyboardEvent) => keys.delete(event.key.toLowerCase());
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDown = false;
    let dragged = false;
    let lastX = 0;
    let lastY = 0;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let yaw = 0;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      pointerDown = true;
      dragged = false;
      lastX = pointerStartX = event.clientX;
      lastY = pointerStartY = event.clientY;
    };
    const onPointerMove = (event: globalThis.PointerEvent) => {
      if (!pointerDown) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      if (Math.abs(event.clientX - pointerStartX) + Math.abs(event.clientY - pointerStartY) > 5) dragged = true;
      if (dragged) {
        yaw -= dx * 0.0042;
        camera.position.y = THREE.MathUtils.clamp(camera.position.y - dy * 0.008, 2.3, 5.2);
      }
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const onPointerUp = (event: globalThis.PointerEvent) => {
      if (!pointerDown) return;
      pointerDown = false;
      if (!dragged && enteredRef.current) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hit = raycaster.intersectObjects(artworkPlanes, false)[0];
        if (hit?.object.userData.artwork) {
          setSelectedArtwork(hit.object.userData.artwork as Artwork);
          setHintVisible(false);
        }
      }
    };
    const onWheel = (event: WheelEvent) => {
      camera.position.y = THREE.MathUtils.clamp(camera.position.y + event.deltaY * 0.001, 2.4, 5.2);
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });

    const clock = new THREE.Clock();
    const direction = new THREE.Vector3();
    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();
    const desiredCamera = new THREE.Vector3();
    let animationFrame = 0;

    const animate = () => {
      animationFrame = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.045);
      sculpture.rotation.y += dt * 0.24;
      const joystick = joystickRef.current;
      const xInput = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0) + joystick.x;
      const yInput = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - joystick.y;
      const moving = enteredRef.current && !selectedArtworkRef.current && (Math.abs(xInput) > 0.05 || Math.abs(yInput) > 0.05);
      if (moving) {
        forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
        right.set(Math.cos(yaw), 0, -Math.sin(yaw));
        direction.copy(forward).multiplyScalar(yInput).addScaledVector(right, xInput).normalize();
        const speed = (keys.has('shift') ? 4.1 : 2.55) * dt;
        const nextX = THREE.MathUtils.clamp(avatar.position.x + direction.x * speed, -24.3, 24.3);
        const nextZ = THREE.MathUtils.clamp(avatar.position.z + direction.z * speed, -7.45, 8.1);
        const blockers = [
          { minX: -7.55, maxX: -3.85, minZ: 0.65, maxZ: 1.75 },
          { minX: 4.20, maxX: 5.60, minZ: 1.00, maxZ: 2.40 },
        ];
        const blocked = (x: number, z: number) => {
          const furnitureBlocked = blockers.some((box) =>
            x > box.minX - 0.34 && x < box.maxX + 0.34 && z > box.minZ - 0.34 && z < box.maxZ + 0.34,
          );
          const partitionBlocked = Math.abs(Math.abs(x) - roomHalfWidth) < 0.58 && Math.abs(z) > 2.42;
          return furnitureBlocked || partitionBlocked;
        };
        if (!blocked(nextX, avatar.position.z)) avatar.position.x = nextX;
        if (!blocked(avatar.position.x, nextZ)) avatar.position.z = nextZ;
        avatar.rotation.y = Math.atan2(direction.x, -direction.z);
      }
      const nextRoom = avatar.position.x < -roomHalfWidth - 0.5
        ? 'Journeys & places'
        : avatar.position.x > roomHalfWidth + 0.5
          ? 'Little moments'
          : 'The moments we keep';
      if (nextRoom !== activeRoomRef.current) {
        activeRoomRef.current = nextRoom;
        setActiveRoom(nextRoom);
      }
      const walkPhase = clock.elapsedTime * (keys.has('shift') ? 10 : 7.2);
      leftLeg.rotation.x = moving ? Math.sin(walkPhase) * 0.48 : THREE.MathUtils.damp(leftLeg.rotation.x, 0, 10, dt);
      rightLeg.rotation.x = moving ? -Math.sin(walkPhase) * 0.48 : THREE.MathUtils.damp(rightLeg.rotation.x, 0, 10, dt);
      leftArm.rotation.x = moving ? -Math.sin(walkPhase) * 0.28 : THREE.MathUtils.damp(leftArm.rotation.x, 0, 10, dt);
      rightArm.rotation.x = moving ? Math.sin(walkPhase) * 0.28 : THREE.MathUtils.damp(rightArm.rotation.x, 0, 10, dt);
      avatar.position.y = moving ? Math.abs(Math.sin(walkPhase * 2)) * 0.035 : 0;

      desiredCamera.set(
        THREE.MathUtils.clamp(avatar.position.x - Math.sin(yaw) * 4.35, -24.7, 24.7),
        camera.position.y,
        THREE.MathUtils.clamp(avatar.position.z + Math.cos(yaw) * 4.35, -8.0, 8.5),
      );
      camera.position.lerp(desiredCamera, 1 - Math.exp(-5.4 * dt));
      camera.lookAt(avatar.position.x, avatar.position.y + 1.4, avatar.position.z - 0.15);
      renderer.render(scene, camera);
    };
    animate();

    const resize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            const map = (material as THREE.MeshStandardMaterial).map;
            map?.dispose();
            material.dispose();
          });
        }
      });
      mount.removeChild(renderer.domElement);
    };
  }, []);

  const handleJoystick = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const radius = rect.width * 0.34;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = event.clientX - cx;
    const dy = event.clientY - cy;
    const distance = Math.max(1, Math.hypot(dx, dy));
    const scale = Math.min(1, radius / distance);
    const nextVector = { x: (dx * scale) / radius, y: (dy * scale) / radius };
    joystickRef.current = nextVector;
    setJoystickVisual(nextVector);
  };

  return (
    <main className="app-shell">
      <div className="scene-mount" ref={mountRef} aria-label="Interactive three-dimensional photo gallery" />

      {webglUnavailable && (
        <div className="webgl-warning" role="alert">
          <div className="eyebrow">A QUICK NOTE</div>
          <h2>This gallery needs WebGL.</h2>
          <p>Try a recent version of Chrome, Safari or Firefox with hardware acceleration enabled.</p>
        </div>
      )}

      <div className={`topbar ${entered ? 'topbar-visible' : ''}`}>
        <div className="brand-lockup">
          <span className="brand-mark">A</span>
          <div>
            <div className="brand-name">ATELIER <span>01</span></div>
            <div className="brand-caption">A PRIVATE COLLECTION</div>
          </div>
        </div>
        <div className="topbar-right">
          <span className="live-dot" />
          <span>THE MEMORY GALLERY</span>
        </div>
      </div>

      {!entered && (
        <section className="welcome-screen">
          <div className="welcome-kicker"><span /> AN IMMERSIVE PHOTO EXPERIENCE</div>
          <h1>Some moments<br /><em>deserve a place.</em></h1>
          <p>Step inside. Take your time. Let the memories find you.</p>
          <button className="enter-button" onClick={() => { trackEvent('gallery_enter'); setEntered(true); }}>
            <span>Enter the gallery</span><span className="button-arrow">↗</span>
          </button>
          <div className="asset-status">
            <div className="asset-progress"><span style={{ width: `${(loadedArtworkCount / artworks.length) * 100}%` }} /></div>
            <div>{loadedArtworkCount === artworks.length ? 'COLLECTION READY' : `PREPARING COLLECTION · ${loadedArtworkCount}/${artworks.length}`}</div>
          </div>
          <div className="welcome-footnote">BEST EXPERIENCED WITH HEADPHONES · DESKTOP OR MOBILE</div>
        </section>
      )}

      {entered && (
        <>
          <div className="gallery-heading">
            <div className="eyebrow">EXHIBITION · 001</div>
            <div className="room-title">{activeRoom}</div>
            <div className="room-subtitle">Move between the connected exhibitions.</div>
          </div>
          <div className="collection-counter"><span>03</span><i /> <span>CONNECTED ROOMS</span></div>
          {hintVisible && !selectedArtwork && (
            <div className="interaction-hint">
              <span className="hint-spark">✳</span>
              <div><strong>Take a closer look</strong><small>Click a photograph or walk near it and press E</small></div>
              <button aria-label="Dismiss hint" onClick={() => setHintVisible(false)}>×</button>
            </div>
          )}
          <div className="bottom-controls">
            <div className="control-pair"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>MOVE</span></div>
            <div className="control-separator" />
            <div className="control-pair"><span className="mouse-icon">⌖</span><span>DRAG TO LOOK</span></div>
            <div className="control-separator" />
            <div className="control-pair"><kbd>E</kbd><span>VIEW ART</span></div>
            <div className="control-separator" />
            <div className="control-pair"><kbd>SHIFT</kbd><span>WALK FASTER</span></div>
          </div>
          <div className="mobile-joystick" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); handleJoystick(e); }} onPointerMove={(e) => { if (e.buttons) handleJoystick(e); }} onPointerUp={() => { joystickRef.current = { x: 0, y: 0 }; setJoystickVisual({ x: 0, y: 0 }); }} onPointerCancel={() => { joystickRef.current = { x: 0, y: 0 }; setJoystickVisual({ x: 0, y: 0 }); }}>
            <div className="joystick-ring"><div className="joystick-knob" style={{ transform: `translate(${joystickVisual.x * 25}px, ${joystickVisual.y * 25}px)` }} /></div>
          </div>
          <button className="exit-button" onClick={() => { setEntered(false); setSelectedArtwork(null); }} aria-label="Return to entrance">EXIT <span>↗</span></button>
        </>
      )}

      {selectedArtwork && (
        <div className="artwork-overlay" role="dialog" aria-modal="true" aria-label={selectedArtwork.title} onClick={() => setSelectedArtwork(null)}>
          <div className="artwork-card" onClick={(e) => e.stopPropagation()}>
            <button className="close-artwork" onClick={() => setSelectedArtwork(null)} aria-label="Close artwork">×</button>
            <div className="artwork-image-wrap">
              <img
                src={selectedArtwork.image}
                alt={selectedArtwork.title}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = `${import.meta.env.BASE_URL}artwork-fallback.svg`;
                }}
              />
            </div>
            <div className="artwork-details">
              <div className="eyebrow">{selectedArtwork.year}</div>
              <h2>{selectedArtwork.title}</h2>
              <div className="artwork-subtitle">{selectedArtwork.subtitle}</div>
              <p>{selectedArtwork.description}</p>
              <div className="artwork-credit">{selectedArtwork.credit}</div>
            </div>
          </div>
        </div>
      )}

      <div className="corner-note">DESIGNED TO BE EXPLORED <span>✳</span></div>
    </main>
  );
}

export default App;