import * as THREE from "three";

export interface CakeTextureSet {
  spongeMap: THREE.CanvasTexture;
  spongeBump: THREE.CanvasTexture;
  creamMap: THREE.CanvasTexture;
  creamBump: THREE.CanvasTexture;
  strawberryMap: THREE.CanvasTexture;
  strawberryBump: THREE.CanvasTexture;
  cutFaceMap: THREE.CanvasTexture;
}

// Deterministic pseudo-random helper for consistent textures
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createCakeTextures(): CakeTextureSet {
  const rand = mulberry32(202612);

  // 1. Moist Chocolate Sponge Crumb (Color + Bump)
  const spongeCanvas = document.createElement("canvas");
  spongeCanvas.width = 512;
  spongeCanvas.height = 512;
  const sCtx = spongeCanvas.getContext("2d")!;
  sCtx.fillStyle = "#4A271D";
  sCtx.fillRect(0, 0, 512, 512);

  const spongeBumpCanvas = document.createElement("canvas");
  spongeBumpCanvas.width = 512;
  spongeBumpCanvas.height = 512;
  const sbCtx = spongeBumpCanvas.getContext("2d")!;
  sbCtx.fillStyle = "#909090";
  sbCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 0.8 + rand() * 3.2;
    const isPore = rand() > 0.38;

    sCtx.beginPath();
    sCtx.arc(x, y, r, 0, Math.PI * 2);
    sCtx.fillStyle = isPore
      ? rand() > 0.5
        ? "#2B140E"
        : "#371B13"
      : "#63372A";
    sCtx.fill();

    sbCtx.beginPath();
    sbCtx.arc(x, y, r, 0, Math.PI * 2);
    sbCtx.fillStyle = isPore ? "#222222" : "#D4D4D4";
    sbCtx.fill();
  }

  const spongeMap = new THREE.CanvasTexture(spongeCanvas);
  spongeMap.wrapS = spongeMap.wrapT = THREE.RepeatWrapping;
  spongeMap.repeat.set(3, 1);
  spongeMap.colorSpace = THREE.SRGBColorSpace;

  const spongeBump = new THREE.CanvasTexture(spongeBumpCanvas);
  spongeBump.wrapS = spongeBump.wrapT = THREE.RepeatWrapping;
  spongeBump.repeat.set(3, 1);

  // 2. Silky Hand-Spread Buttercream (Color + Swirl Bump)
  const creamCanvas = document.createElement("canvas");
  creamCanvas.width = 512;
  creamCanvas.height = 512;
  const cCtx = creamCanvas.getContext("2d")!;
  const grad = cCtx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#FFF9F0");
  grad.addColorStop(0.5, "#FFF3E2");
  grad.addColorStop(1, "#FCECD8");
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, 512, 512);

  const creamBumpCanvas = document.createElement("canvas");
  creamBumpCanvas.width = 512;
  creamBumpCanvas.height = 512;
  const cbCtx = creamBumpCanvas.getContext("2d")!;
  cbCtx.fillStyle = "#808080";
  cbCtx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 6) {
    const shade = 115 + Math.sin(y * 0.14) * 35 + (rand() - 0.5) * 18;
    cbCtx.strokeStyle = `rgb(${shade},${shade},${shade})`;
    cbCtx.lineWidth = 3 + rand() * 2;
    cbCtx.beginPath();
    cbCtx.moveTo(0, y);
    cbCtx.bezierCurveTo(
      170,
      y + (rand() - 0.5) * 6,
      340,
      y + (rand() - 0.5) * 6,
      512,
      y
    );
    cbCtx.stroke();

    cCtx.strokeStyle =
      rand() > 0.5 ? "rgba(255,255,255,0.22)" : "rgba(232,208,180,0.16)";
    cCtx.lineWidth = 2;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(512, y);
    cCtx.stroke();
  }

  const creamMap = new THREE.CanvasTexture(creamCanvas);
  creamMap.wrapS = creamMap.wrapT = THREE.RepeatWrapping;
  creamMap.colorSpace = THREE.SRGBColorSpace;

  const creamBump = new THREE.CanvasTexture(creamBumpCanvas);
  creamBump.wrapS = creamBump.wrapT = THREE.RepeatWrapping;

  // 3. Fresh Strawberry Skin with Golden Seeds (Color + Dimple Bump)
  const berryCanvas = document.createElement("canvas");
  berryCanvas.width = 256;
  berryCanvas.height = 256;
  const bCtx = berryCanvas.getContext("2d")!;
  const bGrad = bCtx.createLinearGradient(0, 0, 0, 256);
  bGrad.addColorStop(0, "#D92638");
  bGrad.addColorStop(0.65, "#B81426");
  bGrad.addColorStop(1, "#8A0B1B");
  bCtx.fillStyle = bGrad;
  bCtx.fillRect(0, 0, 256, 256);

  const berryBumpCanvas = document.createElement("canvas");
  berryBumpCanvas.width = 256;
  berryBumpCanvas.height = 256;
  const bbCtx = berryBumpCanvas.getContext("2d")!;
  bbCtx.fillStyle = "#9A9A9A";
  bbCtx.fillRect(0, 0, 256, 256);

  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < 16; col++) {
      const x = (col + (row % 2) * 0.5) * 16;
      const y = row * 16 + 8;
      // Dimple
      bbCtx.beginPath();
      bbCtx.arc(x, y, 4.2, 0, Math.PI * 2);
      bbCtx.fillStyle = "#404040";
      bbCtx.fill();
      // Golden achene seed
      bCtx.beginPath();
      bCtx.ellipse(x, y, 1.5, 2.4, 0, 0, Math.PI * 2);
      bCtx.fillStyle = "#E8C36A";
      bCtx.fill();
      bbCtx.beginPath();
      bbCtx.ellipse(x, y, 1.6, 2.5, 0, 0, Math.PI * 2);
      bbCtx.fillStyle = "#FFFFFF";
      bbCtx.fill();
    }
  }

  const strawberryMap = new THREE.CanvasTexture(berryCanvas);
  strawberryMap.wrapS = strawberryMap.wrapT = THREE.RepeatWrapping;
  strawberryMap.colorSpace = THREE.SRGBColorSpace;

  const strawberryBump = new THREE.CanvasTexture(berryBumpCanvas);
  strawberryBump.wrapS = strawberryBump.wrapT = THREE.RepeatWrapping;

  // 4. Layered Cake Cross-Section Texture (for realistic slice reveal!)
  const cutCanvas = document.createElement("canvas");
  cutCanvas.width = 512;
  cutCanvas.height = 512;
  const cutCtx = cutCanvas.getContext("2d")!;

  const drawLayerBands = () => {
    // 5 internal bands from top (0) to bottom (512):
    // 0-32: Dark Chocolate Ganache
    cutCtx.fillStyle = "#1E0F0A";
    cutCtx.fillRect(0, 0, 512, 34);
    // 34-155: Upper Chocolate Sponge
    cutCtx.fillStyle = "#4B281E";
    cutCtx.fillRect(0, 34, 512, 125);
    // 159-205: Ruby Strawberry Compote
    cutCtx.fillStyle = "#B91D3A";
    cutCtx.fillRect(0, 159, 512, 46);
    // 205-320: Middle Chocolate Sponge
    cutCtx.fillStyle = "#46241B";
    cutCtx.fillRect(0, 205, 512, 118);
    // 323-380: Thick Vanilla Whipped Cream
    cutCtx.fillStyle = "#FFF7EA";
    cutCtx.fillRect(0, 323, 512, 58);
    // 381-512: Bottom Chocolate Sponge
    cutCtx.fillStyle = "#4D2A1F";
    cutCtx.fillRect(0, 381, 512, 131);

    // Add realistic sponge pores & strawberry chunks inside cut face
    for (let i = 0; i < 4200; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 0.8 + rand() * 2.8;
      if ((y > 36 && y < 156) || (y > 207 && y < 320) || y > 384) {
        cutCtx.beginPath();
        cutCtx.arc(x, y, r, 0, Math.PI * 2);
        cutCtx.fillStyle = rand() > 0.45 ? "#2B140E" : "#64382A";
        cutCtx.fill();
      } else if (y >= 161 && y <= 202 && rand() > 0.85) {
        cutCtx.beginPath();
        cutCtx.arc(x, y, 2 + rand() * 4, 0, Math.PI * 2);
        cutCtx.fillStyle = rand() > 0.5 ? "#880F25" : "#E24962";
        cutCtx.fill();
      } else if (y >= 325 && y <= 378 && rand() > 0.82) {
        cutCtx.beginPath();
        cutCtx.arc(x, y, 1.5 + rand() * 2.5, 0, Math.PI * 2);
        cutCtx.fillStyle = "#F7E6CD";
        cutCtx.fill();
      }
    }
  };
  drawLayerBands();

  const cutFaceMap = new THREE.CanvasTexture(cutCanvas);
  cutFaceMap.colorSpace = THREE.SRGBColorSpace;

  return {
    spongeMap,
    spongeBump,
    creamMap,
    creamBump,
    strawberryMap,
    strawberryBump,
    cutFaceMap,
  };
}
