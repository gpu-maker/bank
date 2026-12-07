export class Player {
  constructor(T, scene, collision) {
    this.T=T; this.scene=scene; this.collision=collision;
    this.position=new T.Vector3(0,0,19);
    this.velocity=new T.Vector3(); this.health=100; this.grounded=true;
    this.group=new T.Group(); scene.add(this.group);
    const skin=new T.MeshStandardMaterial({color:0xb98161,roughness:.9});
    const coat=new T.MeshStandardMaterial({color:0x202a31,roughness:.9});
    const shirt=new T.MeshStandardMaterial({color:0x717871,roughness:1});
    const pants=new T.MeshStandardMaterial({color:0x30353a,roughness:1});
    const shoe=new T.MeshStandardMaterial({color:0x15191b,roughness:.8});
    const add=(geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;this.group.add(m);return m;};
    this.torso=add(new T.CapsuleGeometry(.34,.58,3,6),coat,0,1.18,0);
    add(new T.BoxGeometry(.38,.45,.2),shirt,0,1.2,-.27);
    this.head=add(new T.IcosahedronGeometry(.27,1),skin,0,1.95,0);
    add(new T.BoxGeometry(.4,.11,.33),coat,0,2.18,0);
    this.leftArm=add(new T.CapsuleGeometry(.105,.55,3,5),coat,-.43,1.3,-.03);
    this.rightArm=add(new T.CapsuleGeometry(.105,.55,3,5),coat,.43,1.3,-.03);
    this.leftLeg=add(new T.CapsuleGeometry(.13,.52,3,5),pants,-.17,.48,0);
    this.rightLeg=add(new T.CapsuleGeometry(.13,.52,3,5),pants,.17,.48,0);
    add(new T.BoxGeometry(.27,.12,.42),shoe,-.17,.12,-.04);
    add(new T.BoxGeometry(.27,.12,.42),shoe,.17,.12,-.04);
    this.t=0; this.group.position.copy(this.position);
  }

  update(dt,input,camera,blocked=false) {
    const forward=camera.forward(), right=camera.right();
    const move=new this.T.Vector3();
    if(input.forward) move.add(forward);
    if(input.back) move.sub(forward);
    if(input.right) move.add(right);
    if(input.left) move.sub(right);
    if(move.lengthSq()>0) move.normalize();
    const max=input.sprint?8.1:4.8;
    const target=move.multiplyScalar(max);
    const response=1-Math.exp(-(input.forward||input.back||input.left||input.right?14:18)*dt);
    this.velocity.x+=(target.x-this.velocity.x)*response;
    this.velocity.z+=(target.z-this.velocity.z)*response;
    this.velocity.y-=17*dt;
    if(input.jump&&this.grounded){this.velocity.y=7.2;this.grounded=false;}
    const next=this.collision.move(this.position,this.velocity.x*dt,this.velocity.z*dt,.38,1.9);
    this.position.x=next.x;this.position.z=next.z;
    this.position.y+=this.velocity.y*dt;
    if(this.position.y<0){this.position.y=0;this.velocity.y=0;this.grounded=true;}
    this.group.position.copy(this.position);
    const moving=Math.hypot(this.velocity.x,this.velocity.z);
    if(moving>.18){
      this.group.rotation.y=Math.atan2(-this.velocity.x,-this.velocity.z);
      this.t+=dt*(input.sprint?13:8);
      const swing=Math.sin(this.t)*Math.min(.55,moving*.11);
      this.leftLeg.rotation.x=swing;this.rightLeg.rotation.x=-swing;
      this.leftArm.rotation.x=-swing*.6;this.rightArm.rotation.x=swing*.6;
    }else{
      this.leftLeg.rotation.x*=.8;this.rightLeg.rotation.x*=.8;
      this.leftArm.rotation.x*=.8;this.rightArm.rotation.x*=.8;
    }
  }

  damage(amount){this.health=Math.max(0,this.health-amount);}
  reset(){this.position.set(0,0,19);this.velocity.set(0,0,0);this.health=100;this.group.position.copy(this.position);}
}
