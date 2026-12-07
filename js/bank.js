export function buildBank(T, scene, collisions) {
  const group = new T.Group();
  scene.add(group);
  const stone = new T.MeshStandardMaterial({ color: 0xc8bd9e, roughness: .83 });
  const trim = new T.MeshStandardMaterial({ color: 0x806845, metalness: .25, roughness: .5 });
  const floor = new T.MeshStandardMaterial({ color: 0x77776d, roughness: .85 });
  const glass = new T.MeshStandardMaterial({ color: 0x83b5bd, metalness: .3, roughness: .18, transparent: true, opacity: .48 });
  const dark = new T.MeshStandardMaterial({ color: 0x313b3d, roughness: .7 });
  const cashMat = new T.MeshStandardMaterial({ color: 0x669875, roughness: .9 });
  const box = (x,y,z,w,h,d,mat,solid=false) => {
    const m = new T.Mesh(new T.BoxGeometry(w,h,d),mat);
    m.position.set(x,y+h/2,z); m.castShadow=true; m.receiveShadow=true; group.add(m);
    if (solid) collisions.addBox(x,z,w,d,y,y+h);
    return m;
  };

  // Exterior facade and interior floor
  box(0,-.15,0,30,.3,22,floor);
  box(0,0,-11,30,7,.8,stone,true);
  box(-15,0,0,.8,7,22,stone,true);
  box(15,0,0,.8,7,22,stone,true);
  box(-4,0,11,.8,7,.8,stone,true);
  box(4,0,11,.8,7,.8,stone,true);
  box(0,6.7,0,30,.6,22,trim,true);
  box(0,0,8.8,7,5.8,.16,glass);
  box(-9,0,11.5,2.1,1.1,.25,trim);
  box(9,0,11.5,2.1,1.1,.25,trim);

  // Signage, columns, sconces
  box(0,5.2,-11.48,12,.85,.22,dark);
  box(0,5.22,-11.63,8,.12,.04,trim);
  for (const x of [-13,-8,8,13]) box(x,0,-11.45,.42,6.6,.5,trim);
  for (const x of [-12,12]) {
    const light = new T.PointLight(0xffd18c, 1.2, 13, 2);
    light.position.set(x,4.8,-9); group.add(light);
  }

  // Lobby partitions, teller counters and terminals.
  box(-5,0,-3,16,1.45,.8,trim,true);
  for (let x=-11; x<=1; x+=4) {
    box(x,1.45,-3,.12,.65,1.05,glass);
    box(x,1.45,-2.45,.38,.08,.18,trim);
  }
  for (const x of [-10,-6,-2]) {
    box(x,1.45,-4.45,.8,.66,.58,dark);
    box(x,2.11,-4.45,.66,.05,.43,trim);
  }

  // Office partitions to the east with door gaps.
  box(8,0,-3,.35,3.3,11,stone,true);
  box(11,0,2,8,3.3,.35,stone,true);
  box(11,0,-8,8,3.3,.35,stone,true);
  for (const x of [8,14]) {
    box(x,0,-7,1.5,1,.1,dark);
    box(x,1,-7,1.5,.09,.12,trim);
    box(x,1.09,-7,.06,1.8,.06,trim);
  }
  // Desks and chairs
  for (const [x,z] of [[10,-5],[14,-5],[10,0],[14,0]]) {
    box(x,0,z,2.2,.82,1.1,trim);
    box(x,0,z+1.1,.45,.85,.45,dark);
    box(x,1.02,z,.65,.08,.43,dark);
    box(x,0,z+1.8,.65,.8,.65,dark);
  }

  // Vault enclosure and heavy round-ish door.
  box(-10,0,5,10,3.5,.5,dark,true);
  box(-15,0,8, .5,3.5,6,dark,true);
  box(-5,0,8,.5,3.5,6,dark,true);
  box(-10,3.3,8,10,.4,6,dark,true);
  const door = new T.Mesh(new T.CylinderGeometry(1.55,1.55,.42,12),trim);
  door.rotation.x=Math.PI/2; door.position.set(-10,1.75,5.15); door.castShadow=true; group.add(door);
  const hub = new T.Mesh(new T.CylinderGeometry(.25,.25,.48,8),dark);
  hub.rotation.x=Math.PI/2; hub.position.set(-10,1.75,4.88); group.add(hub);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    const pin=new T.Mesh(new T.CylinderGeometry(.08,.08,.18,6),trim);
    pin.rotation.x=Math.PI/2; pin.position.set(-10+Math.cos(a)*1.25,1.75+Math.sin(a)*1.25,4.9); group.add(pin);
  }

  // Stacks and bundles inside vault.
  for (let x=-13.6; x<=-6.4; x+=1.1) for (let z=6.4; z<=9.4; z+=1.3) {
    const stack = new T.Mesh(new T.BoxGeometry(.68,.42,.78),cashMat);
    stack.position.set(x,.24,z); stack.castShadow=true; group.add(stack);
    const band = new T.Mesh(new T.BoxGeometry(.7,.09,.12),trim);
    band.position.set(x,.25,z); group.add(band);
  }

  // Collision boundaries around vault aperture leave an entrance.
  collisions.addBox(-10,5,10,.5,0,3.5);
  collisions.addBox(-15,8,.5,6,0,3.5);
  collisions.addBox(-5,8,.5,6,0,3.5);

  // Entrance approach steps.
  box(0,0,12,10,.22,2,trim);
  box(0,.22,13.2,8,.22,1.2,stone);
  return {
    group,
    vaultPosition: new T.Vector3(-10,0,7.4),
    entrancePosition: new T.Vector3(0,0,13.2),
    vaultDoor: door
  };
}
