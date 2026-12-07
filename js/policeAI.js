export class PoliceAI {
  constructor(T,scene,collisions,vehicles,wanted) {
    this.T=T;this.scene=scene;this.collisions=collisions;this.vehicles=vehicles;this.wanted=wanted;
    this.units=[];this.spawnTimer=0;
  }

  spawn(position) {
    const T=this.T, group=new T.Group();
    const navy=new T.MeshStandardMaterial({color:0x243952,roughness:.85});
    const blue=new T.MeshStandardMaterial({color:0x527ca0,roughness:.8});
    const skin=new T.MeshStandardMaterial({color:0xb68162,roughness:.9});
    const black=new T.MeshStandardMaterial({color:0x15191d,roughness:.8});
    const add=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;group.add(o);return o;};
    add(new T.CapsuleGeometry(.31,.55,3,6),navy,0,1.05,0);
    add(new T.IcosahedronGeometry(.24,1),skin,0,1.83,0);
    add(new T.BoxGeometry(.47,.12,.4),navy,0,2.05,0);
    add(new T.BoxGeometry(.36,.32,.15),blue,0,1.23,-.22);
    add(new T.CapsuleGeometry(.11,.52,3,5),navy,-.4,1.14,0);
    add(new T.CapsuleGeometry(.11,.52,3,5),navy,.4,1.14,0);
    add(new T.CapsuleGeometry(.13,.5,3,5),black,-.16,.42,0);
    add(new T.CapsuleGeometry(.13,.5,3,5),black,.16,.42,0);
    group.position.copy(position);this.scene.add(group);
    const unit={group,position:position.clone(),state:"patrol",health:100,target:null,attack:0,patrol:new T.Vector3(position.x+Math.random()*9-4,0,position.z+Math.random()*9-4),remember:0};
    this.units.push(unit);return unit;
  }

  update(dt,player,playerVisible) {
    const level=this.wanted.level;
    this.spawnTimer-=dt;
    const max=level===0?0:level===1?1:level===2?2:level===3?4:level===4?5:7;
    if(level>=3&&this.units.length<max&&this.spawnTimer<=0){
      this.spawnTimer=5.5;
      const angle=Math.random()*Math.PI*2;
      this.spawn(player.position.clone().add(new this.T.Vector3(Math.cos(angle)*17,0,Math.sin(angle)*17)));
    }

    for(const u of this.units){
      const delta=player.position.clone().sub(u.position);delta.y=0;
      const distance=delta.length();
      const canSee=distance<24 && !this.collisions.rayBlocked(u.position,player.position);
      if(canSee){u.state=level>=2?"pursue":"investigate";u.remember=3.5;u.target=player.position.clone();}
      else if(u.remember>0){u.remember-=dt;u.state="search";}

      let destination=u.state==="patrol"?u.patrol:u.target||player.position;
      if(u.state==="search"&&u.remember<=0){u.state="patrol";u.target=null;}
      if(u.state==="patrol"&&u.position.distanceTo(destination)<1.2){
        u.patrol.set(u.position.x+(Math.random()-.5)*14,0,u.position.z+(Math.random()-.5)*14);
        destination=u.patrol;
      }
      const to=destination.clone().sub(u.position);to.y=0;
      if(to.length()>1.15){
        to.normalize();
        const speed=u.state==="pursue"?4.5:u.state==="investigate"?3.2:1.25;
        const next=this.collisions.move(u.position,to.x*speed*dt,to.z*speed*dt,.36,1.8);
        u.position.x=next.x;u.position.z=next.z;
        u.group.rotation.y=Math.atan2(-to.x,-to.z);
        u.group.position.copy(u.position);
      }
      if(canSee&&distance<11&&level>=2){
        u.attack-=dt;
        if(u.attack<=0){u.attack=.85;player.damage(5);}
      }
    }
  }

  hit(unit,damage=55){
    if(!unit)return false;
    unit.health-=damage;
    if(unit.health<=0){
      this.scene.remove(unit.group);
      this.units=this.units.filter(u=>u!==unit);
      return true;
    }
    return false;
  }

  reset(){
    for(const u of this.units)this.scene.remove(u.group);
    this.units.length=0;this.spawnTimer=0;
  }
}
