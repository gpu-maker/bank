export class ThirdPersonCamera {
  constructor(T, camera, canvas, collisions, sensitivity=0.0022) {
    this.T=T; this.camera=camera; this.canvas=canvas; this.collisions=collisions;
    this.sensitivity=sensitivity; this.yaw=0; this.pitch=.18; this.distance=5.2;
    this.target=new T.Vector3(); this.desired=new T.Vector3(); this.aiming=false;
    this.onMouseMove=e=>{
      if(document.pointerLockElement!==canvas) return;
      this.yaw-=e.movementX*this.sensitivity;
      this.pitch=Math.max(-.13,Math.min(.72,this.pitch+e.movementY*this.sensitivity));
    };
    document.addEventListener("mousemove",this.onMouseMove);
  }

  update(target, dt, aiming=false) {
    this.aiming=aiming;
    const T=this.T;
    const yaw=this.yaw;
    const offset=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw));
    const dist=aiming?3.2:this.distance;
    const shoulder=aiming?.65:.7;
    const focus=target.clone().add(new T.Vector3(0,aiming?1.45:1.45,0));
    this.desired.copy(focus).addScaledVector(offset,dist);
    this.desired.x+=Math.cos(yaw)*shoulder;
    this.desired.y+=Math.sin(this.pitch)*dist;
    this.desired.z+=Math.sin(yaw)*shoulder;
    const delta=this.desired.clone().sub(focus);
    const length=delta.length();
    const steps=12;
    for(let i=1;i<=steps;i++){
      const p=focus.clone().addScaledVector(delta,i/steps);
      if(this.collisions.isBlocked(p.x,p.z,.22)){this.desired.copy(focus).addScaledVector(delta,(i-1)/steps);break;}
    }
    const alpha=1-Math.exp(-8*dt);
    this.camera.position.lerp(this.desired,alpha);
    this.camera.lookAt(focus);
  }

  forward() { return new this.T.Vector3(-Math.sin(this.yaw),0,-Math.cos(this.yaw)); }
  right() { return new this.T.Vector3(Math.cos(this.yaw),0,-Math.sin(this.yaw)); }
}
