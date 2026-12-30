import * as THREE from 'three';
import { GLYPH_IDX, rampGlyph } from './atlas';
import { ANIM_KIND, hash, PointBuilder } from './pointCloud';
import { createAsciiPointMaterial } from './shader';

const TAU = Math.PI * 2;

interface WingRig {
  group: THREE.Group;
  points: THREE.Points;
  solids: THREE.Mesh[];
}

export class AnimatedBookRig {
  public readonly root = new THREE.Group();
  private readonly bookPivot = new THREE.Group();
  private readonly leftPivot = new THREE.Group();
  private readonly rightGroup = new THREE.Group();
  private readonly pagesGroup = new THREE.Group();
  private readonly pageLeaves: THREE.Group[] = [];
  private readonly sealHalo: THREE.Sprite;
  private readonly shadowMesh: THREE.Mesh;
  private readonly mat: THREE.ShaderMaterial;
  private readonly solidMats: THREE.MeshBasicMaterial[] = [];
  private readonly disposables: Array<{ dispose: () => void }> = [];

  constructor(
    atlasTex: THREE.CanvasTexture,
    haloTex: THREE.CanvasTexture,
    shadowTex: THREE.CanvasTexture
  ) {
    this.mat = createAsciiPointMaterial(atlasTex);
    this.mat.uniforms.uBuildTime.value = 10.0; // Always built immediately when book rig animates
    this.mat.uniforms.uOpacity.value = 0.0;

    this.root.add(this.bookPivot);

    // Soft grounded shadow under moving/closing book
    const sGeo = new THREE.PlaneGeometry(9.2, 7.0);
    sGeo.rotateX(-Math.PI / 2);
    const sMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    });
    this.shadowMesh = new THREE.Mesh(sGeo, sMat);
    this.shadowMesh.position.set(0, -0.48, 0);
    this.root.add(this.shadowMesh);
    this.disposables.push(sGeo, sMat);

    // Spine center hinge axis at (0, -0.18, 0)
    this.leftPivot.position.set(0, -0.18, 0);
    this.rightGroup.position.set(0, -0.18, 0);
    this.pagesGroup.position.set(0, 0.04, 0);
    this.bookPivot.add(this.rightGroup);
    this.bookPivot.add(this.leftPivot);
    this.bookPivot.add(this.pagesGroup);

    const rightWing = this.buildHalfWing(1, false);
    this.rightGroup.add(rightWing.group);

    // Left wing carries top-face left parchment AND underside indigo leather front cover + 波 crest!
    const leftWing = this.buildHalfWing(-1, true);
    this.leftPivot.add(leftWing.group);

    // Spine gold binding bar
    const spinePb = new PointBuilder();
    for (let iz = 0; iz <= 22; iz++) {
      const z = (iz / 22 - 0.5) * 4.72;
      spinePb.addHex(0, -0.12, z, 0xffcb66, 0.175, GLYPH_IDX.BAR, 0, ANIM_KIND.STATIC, 0, 0, 1, 1.12);
    }
    const spineGeo = spinePb.toGeometry();
    const spinePts = new THREE.Points(spineGeo, this.mat);
    spinePts.frustumCulled = false;
    this.bookPivot.add(spinePts);
    this.disposables.push(spineGeo);

    // 5 real curling parchment page leaves pivoted around the spine
    for (let k = 0; k < 5; k++) {
      const leaf = this.buildPageLeaf(k);
      this.pageLeaves.push(leaf);
      this.pagesGroup.add(leaf);
    }

    // Gold seal click halo (attached to underside of left cover at crest/seal position so it swings shut on top!)
    const hMat = new THREE.SpriteMaterial({
      map: haloTex,
      color: 0xffd269,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.sealHalo = new THREE.Sprite(hMat);
    // Underside of left cover: x = -1.78, y = -0.34 (relative to hinge at y=-0.18), z = +1.72
    this.sealHalo.position.set(-1.78, -0.32, 1.72);
    this.sealHalo.scale.set(2.4, 2.4, 1);
    this.leftPivot.add(this.sealHalo);
    this.disposables.push(hMat);

    this.root.visible = false;
  }

  private createSolidMat(color: number, opacity = 0.96): THREE.MeshBasicMaterial {
    const m = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: true,
      side: THREE.DoubleSide,
    });
    this.solidMats.push(m);
    this.disposables.push(m);
    return m;
  }

  private buildHalfWing(side: -1 | 1, includeOuterCover: boolean): WingRig {
    const group = new THREE.Group();
    const solids: THREE.Mesh[] = [];
    const pb = new PointBuilder();
    const halfW = 3.55;
    const depth = 4.65;

    // Dark indigo leather board (centered around x = side * 1.78, y = -0.16 rel to hinge)
    const boardGeo = new THREE.BoxGeometry(3.46, 0.14, 4.52);
    const boardMesh = new THREE.Mesh(boardGeo, this.createSolidMat(0x090c26, 0.97));
    boardMesh.position.set(side * 1.76, -0.14, 0);
    group.add(boardMesh);
    solids.push(boardMesh);
    this.disposables.push(boardGeo);

    // Recessed parchment paper block
    const paperGeo = new THREE.BoxGeometry(3.26, 0.2, 4.24);
    const paperMesh = new THREE.Mesh(paperGeo, this.createSolidMat(0x261e12, 0.94));
    paperMesh.position.set(side * 1.74, 0.03, 0);
    group.add(paperMesh);
    solids.push(paperMesh);
    this.disposables.push(paperGeo);

    // Top open parchment page ASCII letters (x goes from spine outward)
    for (let ix = 0; ix <= 22; ix++) {
      for (let iz = 0; iz <= 24; iz++) {
        const u = ix / 22;
        const v = iz / 24;
        const x = side * (0.08 + u * (halfW - 0.2));
        const z = (v - 0.5) * (depth - 0.28);
        const arch = Math.sin(u * Math.PI * 0.92) * 0.18;
        const y = 0.19 + arch;

        const written = hash(Math.floor(ix / 1.4) * 41 + iz * 13);
        const isText = v > 0.1 && v < 0.9 && u > 0.08 && u < 0.9 && iz % 2 === 0 && written > 0.24;
        const isBorder = Math.abs(u - 0.05) < 0.035 || Math.abs(u - 0.95) < 0.035 || Math.abs(v - 0.05) < 0.035 || Math.abs(v - 0.95) < 0.035;
        const shadow = 0.56 + 0.44 * Math.min(1, u * 3.5);
        const hex = isBorder ? 0xffcf6b : isText ? 0x806338 : 0xdbc184;
        const glyph = isBorder
          ? (ix + iz) % 3 === 0 ? GLYPH_IDX.AT : GLYPH_IDX.HASH
          : isText
          ? ((ix + iz) % 2 === 0 ? GLYPH_IDX.COLON : GLYPH_IDX.SEMI)
          : rampGlyph(0.45 + u * 0.25, ix + iz);
        pb.addHex(x, y, z, hex, isBorder ? 0.17 : 0.16, glyph, 0, ANIM_KIND.STATIC, 0, 0, 1, (isBorder ? 1.24 : isText ? 0.82 : 0.95) * shadow);
        pb.setLastNormal(side * 0.15, 0.98, 0.08);
      }
    }

    // Ornate indigo leather outer cover + embossed gold 波 medallion + crimson wax seal on UNDERSIDE (-y) of left cover!
    // When leftPivot rotates -Math.PI around Z, -y becomes +y on top facing camera!
    if (includeOuterCover) {
      const cy = -0.25;
      const cx = -1.76;
      const cz = 0;

      // Crimson seal disc on outer cover
      const sealDiscGeo = new THREE.CircleGeometry(0.38, 24);
      sealDiscGeo.rotateX(Math.PI / 2); // face -Y so rotating -PI faces +Y!
      const sealMesh = new THREE.Mesh(sealDiscGeo, this.createSolidMat(0x961c22, 0.96));
      sealMesh.position.set(cx, cy - 0.015, 1.72);
      group.add(sealMesh);
      solids.push(sealMesh);
      this.disposables.push(sealDiscGeo);

      const nx = 24;
      const nz = 28;
      for (let ix = 0; ix <= nx; ix++) {
        for (let iz = 0; iz <= nz; iz++) {
          const u = ix / nx;
          const v = iz / nz;
          const lx = -(0.12 + u * 3.24);
          const lz = (v - 0.5) * 4.34;
          const distEdge = Math.min(u, 1 - u, v, 1 - v);
          const isGoldTrim = (distEdge < 0.06 && distEdge > 0.022) || (distEdge < 0.105 && distEdge > 0.082);
          const glyph = isGoldTrim
            ? (ix + iz) % 2 === 0 ? GLYPH_IDX.AT : GLYPH_IDX.HASH
            : rampGlyph(0.45 + 0.35 * (1 - distEdge), ix * 5 + iz);
          pb.addHex(
            lx,
            cy,
            lz,
            isGoldTrim ? 0xffcb60 : 0x2c3896,
            isGoldTrim ? 0.175 : 0.165,
            glyph,
            0,
            ANIM_KIND.STATIC,
            0,
            0,
            1,
            isGoldTrim ? 1.28 : 0.72 + hash(ix * 19 + iz * 11) * 0.25
          );
          pb.setLastNormal(0, -1, 0.15);
        }
      }

      // Embossed gold rings + center medallion + giant 波 crest on cover!
      for (const ringR of [0.95, 1.26]) {
        for (let i = 0; i < 48; i++) {
          const a = (i / 48) * TAU;
          pb.addHex(
            cx + Math.cos(a) * ringR,
            cy - 0.03,
            cz - 0.18 + Math.sin(a) * ringR,
            0xffd982,
            0.155,
            i % 3 === 0 ? GLYPH_IDX.AT : GLYPH_IDX.STAR,
            0,
            ANIM_KIND.STATIC,
            0,
            0,
            1,
            1.28
          );
          pb.setLastNormal(0, -1, 0.2);
        }
      }
      pb.addHex(cx, cy - 0.09, cz - 0.18, 0xfff8dc, 1.55, GLYPH_IDX.NAMI, 0, ANIM_KIND.FLICKER, 0, 0.004, 0.28, 1.48);
      pb.setLastNormal(0, -1, 0.15);

      // Crimson seal + gold emblem on front clasp
      pb.addHex(cx, cy - 0.06, 1.72, 0xfff5eb, 0.5, GLYPH_IDX.NAMI, 0, ANIM_KIND.STATIC, 0, 0, 1, 1.38);
      pb.setLastNormal(0, -1, 0.15);
    }

    const ptsGeo = pb.toGeometry();
    const points = new THREE.Points(ptsGeo, this.mat);
    points.frustumCulled = false;
    group.add(points);
    this.disposables.push(ptsGeo);

    return { group, points, solids };
  }

  private buildPageLeaf(idx: number): THREE.Group {
    const leaf = new THREE.Group();
    const pb = new PointBuilder();
    const halfW = 3.12;
    const depth = 4.18;

    for (let ix = 1; ix <= 11; ix++) {
      const u = ix / 11;
      const x = u * halfW;
      // Subtle arch curl toward outer tip of page
      const curlY = Math.sin(u * Math.PI) * 0.16;
      for (let iz = 0; iz <= 13; iz++) {
        const v = iz / 13;
        const z = (v - 0.5) * depth;
        const isEdge = ix === 11 || iz === 0 || iz === 13;
        pb.addHex(
          x,
          curlY,
          z,
          isEdge ? 0xffd272 : 0xe4cf98,
          isEdge ? 0.16 : 0.15,
          isEdge ? GLYPH_IDX.HASH : (ix + iz + idx) % 2 === 0 ? GLYPH_IDX.SEMI : GLYPH_IDX.COLON,
          0,
          ANIM_KIND.STATIC,
          0,
          0,
          1,
          (isEdge ? 1.24 : 0.92) * (0.72 + 0.28 * u)
        );
        pb.setLastNormal(0, 1, 0.1);
      }
    }

    const geo = pb.toGeometry();
    const pts = new THREE.Points(geo, this.mat);
    pts.frustumCulled = false;
    leaf.add(pts);
    this.disposables.push(geo);
    return leaf;
  }

  /**
   * @param fold 0 = fully flat open, 1 = completely closed with cover on top
   * @param opacity master crossfade 0..1
   * @param liftLift optional vertical lift during close/open beat
   * @param spinY subtle presentation yaw angle when closed
   * @param sealClick 0..1 gold seal flash pulse when clasp clicks shut
   * @param elapsed global clock for gentle shimmer
   */
  public update(
    fold: number,
    opacity: number,
    liftY: number,
    spinY: number,
    sealClick: number,
    elapsed: number
  ): void {
    this.root.visible = opacity > 0.01;
    if (!this.root.visible) return;

    this.mat.uniforms.uTime.value = elapsed;
    this.mat.uniforms.uOpacity.value = opacity;
    this.mat.uniforms.uPointScale.value = 1.08;
    this.mat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);

    for (let i = 0; i < this.solidMats.length; i++) {
      this.solidMats[i].opacity = 0.95 * opacity;
    }

    // Center closed book cleanly at x = 0 when folded shut (half-book spans 0..3.55 -> shift -1.76)
    const centerShift = THREE.MathUtils.smoothstep(fold, 0.18, 1.0) * -1.76;
    this.bookPivot.position.set(centerShift, liftY, 0);
    this.bookPivot.rotation.set(0, spinY, 0);

    // Swing left cover over right cover cleanly from 0 to -PI
    this.leftPivot.rotation.z = -fold * Math.PI;

    // Fan and curl the 5 inner leaves smoothly inside the wedge between left cover & right board
    const leafCount = this.pageLeaves.length;
    const maxWedge = Math.PI * (1 - fold * 0.94);
    for (let k = 0; k < leafCount; k++) {
      const leaf = this.pageLeaves[k];
      const stagger = (k + 0.5) / leafCount;
      const flutter = Math.sin(elapsed * 2.2 + k * 0.9) * 0.03 * (1 - fold);
      leaf.rotation.z = THREE.MathUtils.clamp(maxWedge * stagger + flutter, 0.04, Math.PI - 0.08);
      leaf.visible = fold > 0.03 && fold < 0.97;
    }

    // Gold clasp & seal flash when book closes
    const sealMat = this.sealHalo.material as THREE.SpriteMaterial;
    sealMat.opacity = (0.35 * THREE.MathUtils.smoothstep(fold, 0.72, 1.0) + sealClick * 0.95) * opacity;
    this.sealHalo.scale.setScalar(2.1 + sealClick * 1.4);

    // Contact shadow follows book gently
    const sMat = this.shadowMesh.material as THREE.MeshBasicMaterial;
    sMat.opacity = 0.78 * opacity * Math.max(0.45, 1.0 - liftY * 0.45);
    this.shadowMesh.scale.set(1 - THREE.MathUtils.smoothstep(fold, 0.2, 1.0) * 0.36, 1, 1);
  }

  public dispose(): void {
    for (const d of this.disposables) {
      d.dispose();
    }
    this.mat.dispose();
  }
}
