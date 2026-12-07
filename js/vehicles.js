export class Vehicles {
  constructor(T,scene,collisions) {
    this.T=T;this.scene=scene;this.collisions=collisions;this.list=[];
    this.playerVehicle=null;
    this.createCar(-8,19,false);
    this.createCar(25,-8,true);
  }

  createCar(x,z,police=false) {
    const T=this.T, group=new T.Group();group.position.set(x,.35,z);this.scene.add(group);
    const bodyMat=new T.MeshStandardMaterial({color:police?0xd9dedc:0x5c5960,metalness:.25,roughness:.4});
    const dark=new T.MeshStandardMaterial({color:0x1e292d,roughness:.4});
    const glass=new T.MeshStandardMaterial({color:0x63828a,metalness:.25,roughness:.2});
    const body=new T.Mesh(new T.BoxGeometry(2.2,.67,4.2),bodyMat);body.position.y=.35;body.castShadow=true;group.add(body);
    const cabin=new T.Mesh(new T.BoxGeometry(1.65,.8,2.25),glass);cabin.position.set(0,1.02,-.12);cabin.castShadow=true;group.add(cabin);
    for(const xw of [-1,1])for(const zw of [-1.35,1.35]){
      const wheel=new T.Mesh(new T.CylinderGeometry(.39,.39,.23,8),dark);
      wheel.rotation.z=Math.PI/2;wheel.position.set(xw,0,zw);wheel.castShadow=true;group.add(wheel);
    }
    const headMat=new T.MeshBasicMaterial({color:0xffe2a4});
    for(const xx of [-.72,.72]){
      const lamp=new T.Mesh(new T.BoxGeometry(.34,.15,.06),headMat);lamp.position.set(xx,.48,-2.12);group.add(lamp);
    }
    let lights=[];
    if(police){
      for(const [xx,color] of [[-.45,0x347dff],[.45,0xff3a42]]){
        const l=new T.Mesh(new T.BoxGeometry(.5,.12,.22),new T.MeshBasicMaterial({color}));l.position.set(xx,1.47,-.12);group.add(l);
        const light=new T.PointLight(color,0,10,2);light.position.set(xx,1.4,-.1);group.add(light);lights.push(light);
      }
    }
    const car={group,police,lights,speed:0,yaw:0,health:100,occupied:false,x,z};
    this.list.push(car);
    return car;
  }

  nearest(position,max=3.4) {
    let result=null,dist=max;
    for(const c of this.list){
      if(c.police||c.occupied)continue;
      const d=c.group.position.distanceTo(position);
      if(d<dist){dist=d;result=c;}
    }
    return result;
  }

  enter(car,player){
    this.playerVehicle=car;car.occupied=true;
    player.position.copy(car.group.position);return true;
  }
  exit(player){
    if(!this.playerVehicle)return;
    const c=this.playerVehicle;
    const right=new this.T.Vector3(Math.cos(c.yaw),0,-Math.sin(c.yaw));
    player.position.copy(c.group.position).addScaledVector(right,2.3);
    c.occupied=false;this.playerVehicle=null;
  }

  update(dt,input,player,policeTarget) {
    const T=this.T;
    if(this.playerVehicle){
      const c=this.playerVehicle;
      const accelerating=input.forward?1:input.back?-.6:0;
      c.speed+=accelerating*12*dt;
      if(!accelerating)c.speed*=Math.exp(-1.8*dt);
      c.speed=Math.max(-5,Math.min(19,c.speed));
      c.yaw+=(input.right?1:0)-(input.left?1:0);
      c.group.rotation.y=c.yaw;
      const dir=new T.Vector3(-Math.sin(c.yaw),0,-Math.cos(c.yaw));
      const candidate=c.group.position.clone().addScaledVector(dir,c.speed*dt);
      if(!this.collisions.isBlocked(candidate.x,candidate.z,1.25)){c.group.position.copy(candidate);}
      else c.speed=0;
      player.position.copy(c.group.position);
      player.position.y=0;
    }
    for(const c of this.list){
      if(c.police){
        const phase=performance.now()*.004;
        c.lights.forEach((l,i)=>l.intensity=(Math.sin(phase+i*Math.PI)>0?2.8:.15));
        if(policeTarget && policeTarget.distanceTo(c.group.position)<42){
          const target=policeTarget.clone().sub(c.group.position);target.y=0;
          if(target.length()>3){
            const wantedYaw=Math.atan2(-target.x,-target.z);
            let difference=((wantedYaw-c.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;
            c.yaw+=Math.max(-1.5*dt,Math.min(1.5*dt,difference));
            c.group.rotation.y=c.yaw;
            c.speed+=(8-c.speed)*dt*.8;
            const dir=new T.Vector3(-Math.sin(c.yaw),0,-Math.cos(c.yaw));
            const candidate=c.group.position.clone().addScaledVector(dir,c.speed*dt);
            if(!this.collisions.isBlocked(candidate.x,candidate.z,1.3))c.group.position.copy(candidate);
            else c.speed=0;
          }
        }
      }
    }
  }

  reset(){
    this.playerVehicle=null;
    for(const c of this.list){
      c.occupied=false;c.speed=0;
      if(!c.police)c.group.position.set(c.x,.35,c.z);
    }
  }
}
