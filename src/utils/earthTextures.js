import { useEffect, useState } from 'react';
import * as THREE from 'three';

// Deterministic 3D value noise for seamless equirectangular procedural Earth fallback
function hash3(x, y, z) {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise3(x, y, z) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;

  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;

  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3(x, y, z, octaves = 5) {
  let value = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    value += amp * noise3(x * freq, y * freq, z * freq);
    freq *= 2.04;
    amp *= 0.5;
  }
  return value;
}

function configureTexture(tex, isColor = false) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a realistic seamless planetary texture suite (albedo, bump, roughness, clouds, night)
 * when external high-res NASA/Blue Marble files are not yet placed in /public/textures/.
 */
function generateProceduralEarthTextures(isMobile = false) {
  const width = isMobile ? 1024 : 2048;
  const height = isMobile ? 512 : 1024;

  const albedoCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  const cloudCanvas = document.createElement('canvas');
  const nightCanvas = document.createElement('canvas');

  [albedoCanvas, bumpCanvas, roughCanvas, cloudCanvas, nightCanvas].forEach((c) => {
    c.width = width;
    c.height = height;
  });

  const aCtx = albedoCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  const cCtx = cloudCanvas.getContext('2d');
  const nCtx = nightCanvas.getContext('2d');

  const aImg = aCtx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);
  const rImg = rCtx.createImageData(width, height);
  const cImg = cCtx.createImageData(width, height);
  const nImg = nCtx.createImageData(width, height);

  const aData = aImg.data;
  const bData = bImg.data;
  const rData = rImg.data;
  const cData = cImg.data;
  const nData = nImg.data;

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    const theta = v * Math.PI;
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);
    const lat = Math.abs(cosTheta); // 0 equator -> 1 poles

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const phi = u * Math.PI * 2;
      const sx = -Math.cos(phi) * sinTheta;
      const sy = cosTheta;
      const sz = Math.sin(phi) * sinTheta;

      // Continental elevation
      const warp = fbm3(sx * 1.4 + 3.1, sy * 1.4 - 1.7, sz * 1.4 + 2.2, 3) * 0.45;
      const continent = fbm3(sx * 2.1 + warp, sy * 2.1 - warp, sz * 2.1 + warp, 5);
      const detail = fbm3(sx * 9.5, sy * 9.5, sz * 9.5, 4);
      const moisture = fbm3(sx * 3.2 - 4.1, sy * 3.2 + 2.6, sz * 3.2 - 1.3, 4);

      const seaLevel = 0.515;
      const elevation = continent * 0.82 + detail * 0.18;
      const idx = (y * width + x) * 4;

      let r = 0;
      let g = 0;
      let b = 0;
      let bump = 0;
      let rough = 200;
      let nightR = 0;
      let nightG = 0;
      let nightB = 0;

      // Polar ice caps
      const iceThreshold = 0.87 - detail * 0.08;

      if (lat > iceThreshold) {
        r = 216;
        g = 226;
        b = 236;
        bump = 135;
        rough = 195;
      } else if (elevation < seaLevel) {
        // Bathymetric ocean gradient (deep navy -> shelf turquoise-blue)
        const depth = Math.min(1, (seaLevel - elevation) / 0.24);
        const shelf = Math.pow(1 - depth, 3.2);
        r = Math.round(6 + shelf * 18);
        g = Math.round(20 + shelf * 46);
        b = Math.round(48 + shelf * 68);
        bump = 10;
        rough = 72; // Specular ocean glint
      } else {
        // Continents: coastal vegetation, boreal forest, arid desert, alpine mountain rock
        const h = Math.min(1, (elevation - seaLevel) / 0.34);
        const aridity = Math.max(0, 1 - Math.abs(lat - 0.36) * 3.1) * (1 - moisture * 1.15);

        // Forest / temperate baseline
        let lr = 28 + detail * 24;
        let lg = 56 + detail * 30;
        let lb = 28 + detail * 14;

        // Blend desert biomes
        const desertMix = Math.max(0, Math.min(1, aridity * 1.6));
        lr = lr * (1 - desertMix) + 148 * desertMix;
        lg = lg * (1 - desertMix) + 124 * desertMix;
        lb = lb * (1 - desertMix) + 86 * desertMix;

        // Blend highland rock & snow peaks
        if (h > 0.55) {
          const m = Math.min(1, (h - 0.55) / 0.35);
          lr = lr * (1 - m) + 110 * m;
          lg = lg * (1 - m) + 106 * m;
          lb = lb * (1 - m) + 102 * m;
        }
        if (h > 0.82) {
          const s = Math.min(1, (h - 0.82) / 0.16);
          lr = lr * (1 - s) + 215 * s;
          lg = lg * (1 - s) + 220 * s;
          lb = lb * (1 - s) + 228 * s;
        }

        r = Math.round(lr);
        g = Math.round(lg);
        b = Math.round(lb);
        bump = Math.round(70 + h * 185);
        rough = Math.round(215 + detail * 30);

        // Coastal / temperate warm city lights cluster
        if (h < 0.28 && lat < 0.68 && detail > 0.67 && moisture > 0.42) {
          const city = Math.pow((detail - 0.67) / 0.33, 2.2);
          nightR = Math.round(255 * city);
          nightG = Math.round(196 * city);
          nightB = Math.round(112 * city);
        }
      }

      aData[idx] = r;
      aData[idx + 1] = g;
      aData[idx + 2] = b;
      aData[idx + 3] = 255;

      bData[idx] = bump;
      bData[idx + 1] = bump;
      bData[idx + 2] = bump;
      bData[idx + 3] = 255;

      rData[idx] = rough;
      rData[idx + 1] = rough;
      rData[idx + 2] = rough;
      rData[idx + 3] = 255;

      nData[idx] = nightR;
      nData[idx + 1] = nightG;
      nData[idx + 2] = nightB;
      nData[idx + 3] = 255;

      // Swirling planetary cloud deck
      const swirl = fbm3(sx * 2.4 + 5.0, sy * 3.1, sz * 2.4 - 3.0, 3) * 0.65;
      const cloudNoise = fbm3(
        sx * 3.6 + swirl,
        sy * 4.8 - swirl * 0.4,
        sz * 3.6 + swirl,
        5
      );
      const cloudAlpha = Math.max(0, Math.min(1, (cloudNoise - 0.51) * 2.65));
      const cVal = Math.round(cloudAlpha * 255);
      cData[idx] = 236;
      cData[idx + 1] = 243;
      cData[idx + 2] = 252;
      cData[idx + 3] = cVal;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  cCtx.putImageData(cImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);

  return {
    albedo: configureTexture(new THREE.CanvasTexture(albedoCanvas), true),
    bump: configureTexture(new THREE.CanvasTexture(bumpCanvas), false),
    roughness: configureTexture(new THREE.CanvasTexture(roughCanvas), false),
    clouds: configureTexture(new THREE.CanvasTexture(cloudCanvas), true),
    night: configureTexture(new THREE.CanvasTexture(nightCanvas), true),
  };
}

function loadOptionalTexture(loader, url, isColor) {
  return new Promise((resolve) => {
    loader.load(
      url,
      (tex) => resolve(configureTexture(tex, isColor)),
      undefined,
      () => resolve(null)
    );
  });
}

/**
 * Loads local high-res textures from /public/textures/ if provided:
 *   - /textures/earth_albedo.jpg
 *   - /textures/earth_bump.jpg
 *   - /textures/earth_roughness.jpg
 *   - /textures/earth_clouds.png
 *   - /textures/earth_night.jpg
 * Seamlessly falls back to high-res procedural planetary maps for any missing file.
 */
export function useEarthTextures(isMobile, onReady) {
  const [textures, setTextures] = useState(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();

    async function init() {
      const [albedo, bump, roughness, clouds, night] = await Promise.all([
        loadOptionalTexture(loader, '/textures/earth_albedo.jpg', true),
        loadOptionalTexture(loader, '/textures/earth_bump.jpg', false),
        loadOptionalTexture(loader, '/textures/earth_roughness.jpg', false),
        loadOptionalTexture(loader, '/textures/earth_clouds.png', true),
        loadOptionalTexture(loader, '/textures/earth_night.jpg', true),
      ]);

      if (!active) return;

      const needsFallback = !albedo || !bump || !roughness || !clouds || !night;
      const fallback = needsFallback ? generateProceduralEarthTextures(isMobile) : null;

      const bundle = {
        albedo: albedo || fallback.albedo,
        bump: bump || fallback.bump,
        roughness: roughness || fallback.roughness,
        clouds: clouds || fallback.clouds,
        night: night || fallback.night,
      };

      // Dispose any unused fallback textures if partial local textures were supplied
      if (fallback) {
        if (albedo) fallback.albedo.dispose();
        if (bump) fallback.bump.dispose();
        if (roughness) fallback.roughness.dispose();
        if (clouds) fallback.clouds.dispose();
        if (night) fallback.night.dispose();
      }

      setTextures(bundle);
      if (onReady) onReady();
    }

    init();

    return () => {
      active = false;
    };
  }, [isMobile, onReady]);

  useEffect(() => {
    return () => {
      if (!textures) return;
      Object.values(textures).forEach((t) => t?.dispose());
    };
  }, [textures]);

  return textures;
}