export class Weapons {
  constructor(T, scene, camera, effects, audio) {
    this.T=T; this.scene=scene; this.camera=camera; this.effects=effects; this.audio=audio;
    this.mag=17; this.reserve=68; this.cooldown=0; this.reloading=false; this.reloadTimer=0;
    this.recoil=0; this.group=new T.Group(); camera.add(this.group);
    this.group.position.set(.36,-.32,-.65);
    const metal=new T.MeshStandardMaterial({color:0x252a2d,metalness:.72,roughness:.29});
    const polymer=new T.MeshStandardMaterial({color:0x171c1f,roughness:.67});
    const slide=new T.Mesh(new T.BoxGeometry(.17,.16,.48),metal); slide.position.set(0,.045,0); this.group.add(slide);
    const grip=new T.Mesh(new T.BoxGeometry(.135,.28,.18),polymer); grip.position.set(0,-.15,.16); grip.rotation.x=-.18; this.group.add(grip);
    const barrel=new T.Mesh(new T.CylinderGeometry(.035,.035,.27,8),metal); barrel.rotation.x=Math.PI/2; barrel.position.set(0,.035,-.3); this.group.add(barrel);
    const sight=new T.Mesh(new T.BoxGeometry(.045,.04,.07),polymer); sight.position.set(0,.13,-.12); this.group.add(sight);
    const mag=new T.Mesh(new T.BoxGeometry(.09,.16,.1),polymer); mag.position.set(0,-.29,.15); this.group.add(mag);
    this.group.traverse(o=>{if(o.isMesh){o.castShadow=true;}});
  }

  shoot(origin, direction) {
    if(this.cooldown>0||this.reloading||this.mag<=0) return false;
    this.mag--; this.cooldown=.18; this.recoil=.11; this.audio.play("shot");
    const T=this.T;
    const ray=new T.Raycaster(origin,direction,0,75);
    const hit=ray.intersectObjects(this.scene.children,true).find(h=>h.object.userData.shootable);
    const end=hit?hit.point:origin.clone().addScaledVector(direction,55);
    const geo=new T.BufferGeometry().setFromPoints([origin.clone(),end]);
    const line=new T.Line(geo,new T.LineBasicMaterial({color:0xffd38d,transparent:true,opacity:.8}));
    this.scene.add(line);
    setTimeout(()=>{this.scene.remove(line);geo.dispose();},65);
    const flashPos=origin.clone().addScaledVector(direction,.55);
    this.effects.muzzle(flashPos);
    return hit?.object.userData.owner || null;
  }

  reload() {
    if(this.reloading||this.mag===17||this.reserve<=0) return false;
    this.reloading=true; this.reloadTimer=1.15; this.audio.play("reload"); return true;
  }

  update(dt) {
    this.cooldown=Math.max(0,this.cooldown-dt);
    this.recoil=Math.max(0,this.recoil-dt*.6);
    this.group.position.z=-.65+this.recoil;
    this.group.rotation.x=-this.recoil*1.8;
    if(this.reloading){
      this.reloadTimer-=dt;
      this.group.rotation.x=-.45*Math.sin((1.15-this.reloadTimer)/1.15*Math.PI);
      if(this.reloadTimer<=0){
        const n=Math.min(17-this.mag,this.reserve); this.mag+=n; this.reserve-=n; this.reloading=false;
        this.group.rotation.x=0;
      }
    }
  }

  reset(){this.mag=17;this.reserve=68;this.cooldown=0;this.reloading=false;this.reloadTimer=0;}
}
