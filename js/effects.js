export class Effects {
  constructor(THREE, scene) {
    this.THREE = THREE;
    this.scene = scene;
    this.items = [];
    this.pool = [];
    this.flash = new THREE.PointLight(0xffb15a, 0, 8, 2);
    scene.add(this.flash);
  }

  burst(position, color = 0xffd18a, count = 8, speed = 5) {
    const T = this.THREE;
    for (let i = 0; i < count; i++) {
      const mesh = this.pool.pop() || new T.Mesh(
        new T.OctahedronGeometry(.055, 0),
        new T.MeshBasicMaterial({ color, transparent: true })
      );
      mesh.material.color.setHex(color);
      mesh.material.opacity = 1;
      mesh.visible = true;
      mesh.position.copy(position);
      const dir = new T.Vector3(Math.random() - .5, Math.random() * .8, Math.random() - .5).normalize();
      this.scene.add(mesh);
      this.items.push({ mesh, velocity: dir.multiplyScalar(speed * (.3 + Math.random())), life: .35 + Math.random() * .4 });
    }
  }

  muzzle(position) {
    this.flash.position.copy(position);
    this.flash.intensity = 6;
    this.flashTimer = .055;
    this.burst(position, 0xffb544, 4, 2.8);
  }

  update(dt) {
    this.flash.intensity = Math.max(0, this.flash.intensity - dt * 120);
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.life -= dt;
      p.mesh.position.addScaledVector(p.velocity, dt);
      p.velocity.y -= 5 * dt;
      p.mesh.material.opacity = Math.max(0, p.life * 2);
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.visible = false;
        this.pool.push(p.mesh);
        this.items.splice(i, 1);
      }
    }
  }

  clear() {
    for (const p of this.items) this.scene.remove(p.mesh);
    this.items.length = 0;
  }
}
