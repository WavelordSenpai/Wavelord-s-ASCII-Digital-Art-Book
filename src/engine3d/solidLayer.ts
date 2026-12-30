import * as THREE from 'three';

export interface SolidPart {
  mesh: THREE.Mesh;
  birth: number;
  baseY: number;
  baseScaleY: number;
  popUp: boolean;
}

// Helper to build crisp, low-cost solid color silhouette underlays (70-92% opacity)
// placed slightly recessed beneath the 100% dense ASCII glyph layer so nothing ever looks hollow!
export class SolidBuilder {
  public group = new THREE.Group();
  public parts: SolidPart[] = [];

  private addMesh(
    geo: THREE.BufferGeometry,
    color: number,
    opacity: number,
    x: number,
    y: number,
    z: number,
    birth = 0,
    popUp = true,
    rx = 0,
    ry = 0,
    rz = 0,
    emissive = 0x000000,
    emissiveIntensity = 0
  ): THREE.Mesh {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: opacity < 0.99,
      opacity,
      depthWrite: true,
      side: THREE.DoubleSide,
    });
    if (emissive !== 0 && emissiveIntensity > 0) {
      const c = new THREE.Color(color).lerp(new THREE.Color(emissive), Math.min(1, emissiveIntensity));
      mat.color.copy(c);
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    this.group.add(mesh);
    this.parts.push({ mesh, birth, baseY: y, baseScaleY: 1, popUp });
    return mesh;
  }

  public addBox(
    w: number,
    h: number,
    d: number,
    color: number,
    x: number,
    y: number,
    z: number,
    opacity = 0.85,
    birth = 0,
    popUp = true,
    rx = 0,
    ry = 0,
    rz = 0
  ): THREE.Mesh {
    return this.addMesh(new THREE.BoxGeometry(w, h, d), color, opacity, x, y, z, birth, popUp, rx, ry, rz);
  }

  public addCylinder(
    rTop: number,
    rBot: number,
    h: number,
    segs: number,
    color: number,
    x: number,
    y: number,
    z: number,
    opacity = 0.88,
    birth = 0,
    popUp = true,
    openEnded = false
  ): THREE.Mesh {
    return this.addMesh(
      new THREE.CylinderGeometry(rTop, rBot, h, segs, 1, openEnded),
      color,
      opacity,
      x,
      y,
      z,
      birth,
      popUp
    );
  }

  public addCone(
    r: number,
    h: number,
    segs: number,
    color: number,
    x: number,
    y: number,
    z: number,
    opacity = 0.88,
    birth = 0,
    popUp = true
  ): THREE.Mesh {
    return this.addMesh(new THREE.ConeGeometry(r, h, segs), color, opacity, x, y, z, birth, popUp);
  }

  public addSphere(
    r: number,
    wSegs: number,
    hSegs: number,
    color: number,
    x: number,
    y: number,
    z: number,
    opacity = 0.85,
    birth = 0,
    popUp = false
  ): THREE.Mesh {
    return this.addMesh(new THREE.SphereGeometry(r, wSegs, hSegs), color, opacity, x, y, z, birth, popUp);
  }

  public addDisc(
    rx: number,
    rz: number,
    color: number,
    x: number,
    y: number,
    z: number,
    opacity = 0.86,
    birth = 0
  ): THREE.Mesh {
    const geo = new THREE.CircleGeometry(1, 36);
    geo.rotateX(-Math.PI / 2);
    geo.scale(rx, 1, rz);
    return this.addMesh(geo, color, opacity, x, y, z, birth, false);
  }

  // Heavy paper-fold support triangle tabs anchoring pop-up dioramas to the book page!
  public addPaperFoldTab(x: number, y: number, z: number, size = 0.55, color = 0x262d66, birth = 0.6, rotY = 0): void {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(size, 0);
    shape.lineTo(0, size * 0.85);
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape);
    this.addMesh(geo, color, 0.88, x, y, z, birth, true, 0, rotY, 0);
  }

  // Heavy dark contact shadow ellipse directly beneath book or hero character
  public addContactShadow(tex: THREE.CanvasTexture, x: number, y: number, z: number, w: number, d: number, opacity = 0.78): void {
    const geo = new THREE.PlaneGeometry(w, d);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    this.group.add(mesh);
  }

  // Standard solid closed indigo-leather book underlay (dark recessed backing beneath woven ASCII letters)
  public addClosedBookSolid(shadowTex: THREE.CanvasTexture): void {
    this.addContactShadow(shadowTex, 0.1, -0.45, 0.15, 7.6, 8.8, 0.88);
    // Outer indigo leather board
    this.addBox(4.36, 0.5, 5.54, 0x090b24, 0, 0, 0, 0.96, 0, false);
    // Spine roll aligned along Z axis
    const spine = this.addCylinder(0.26, 0.26, 5.54, 14, 0x0f1238, -2.22, 0, 0, 0.96, 0, false);
    spine.rotation.x = Math.PI / 2;
    // Wax seal crimson disc
    this.addDisc(0.39, 0.39, 0x8f1920, 0.14, 0.32, 2.0, 0.95, 0.2);
  }

  // Standard solid open book base underlay (heavy shadow + dark recessed boards so letters shine!)
  public addOpenBookSolid(shadowTex: THREE.CanvasTexture, birth = 0): void {
    this.addContactShadow(shadowTex, 0, -0.52, 0, 9.8, 7.4, 0.88);
    // Left & right recessed leather cover boards
    this.addBox(3.4, 0.14, 4.46, 0x090c26, -1.78, -0.34, 0, 0.95, birth, false);
    this.addBox(3.4, 0.14, 4.46, 0x090c26, 1.78, -0.34, 0, 0.95, birth, false);
    // Center spine hinge
    this.addBox(0.28, 0.18, 4.48, 0x131740, 0, -0.33, 0, 0.96, birth, false);
    // Recessed dark parchment backing blocks
    this.addBox(3.26, 0.22, 4.24, 0x261e12, -1.74, -0.14, 0, 0.92, birth + 0.1, false);
    this.addBox(3.26, 0.22, 4.24, 0x261e12, 1.74, -0.14, 0, 0.92, birth + 0.1, false);
  }

  public dispose(): void {
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }
}
