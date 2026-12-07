export function buildCity(T, scene, collisions) {
  const mats = {
    road: new T.MeshStandardMaterial({ color: 0x252f35, roughness: 1 }),
    sidewalk: new T.MeshStandardMaterial({ color: 0x8d9290, roughness: 1 }),
    concrete: new T.MeshStandardMaterial({ color: 0xbbb8aa, roughness: 1 }),
    dark: new T.MeshStandardMaterial({ color: 0x25353b, roughness: .8 }),
    glass: new T.MeshStandardMaterial({ color: 0x47717d, metalness: .32, roughness: .24 }),
    gold: new T.MeshStandardMaterial({ color: 0xd2ad6c, metalness: .35, roughness: .45 }),
    green: new T.MeshStandardMaterial({ color: 0x456c53, roughness: 1 }),
    trunk: new T.MeshStandardMaterial({ color: 0x544739, roughness: 1 })
  };
  const addBox = (x, y, z, w, h, d, material, solid = false) => {
    const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = h > .2;
    mesh.receiveShadow = true;
    scene.add(mesh);
    if (solid) collisions.addBox(x, z, w, d, y, y + h);
    return mesh;
  };

  addBox(0, -.2, 0, 180, .4, 180, mats.road);
  // Road markings and sidewalks
  for (let z = -80; z <= 80; z += 14) addBox(0, .012, z, 180, .025, .12, new T.MeshStandardMaterial({ color: 0xcbbd8a }));
  for (let x of [-17, 17]) {
    addBox(x, .02, 0, 4, .12, 180, mats.sidewalk);
    addBox(x + (x < 0 ? -2 : 2), .03, 0, 3, .16, 180, mats.sidewalk);
  }

  // A compact central block; bank is assembled by bank.js.
  const building = (x, z, w, d, floors, base, accent) => {
    const h = floors * 3.2;
    const wall = new T.MeshStandardMaterial({ color: base, roughness: .9 });
    addBox(x, 0, z, w, h, d, wall, true);
    addBox(x, h, z, w + .5, .4, d + .5, new T.MeshStandardMaterial({ color: accent, roughness: .8 }));
    for (let y = 1.5; y < h - .4; y += 2.7) {
      for (let wx = -w / 2 + 1.1; wx < w / 2 - .5; wx += 2.4) {
        const window = new T.Mesh(new T.BoxGeometry(1.15, 1.25, .07), mats.glass);
        window.position.set(x + wx, y, z - d / 2 - .04);
        scene.add(window);
        const frame = new T.Mesh(new T.BoxGeometry(1.3, .12, .09), mats.gold);
        frame.position.set(x + wx, y + .68, z - d / 2 - .08);
        scene.add(frame);
      }
    }
  };

  building(-34, -5, 22, 30, 4, 0x59605d, 0x343c3d);
  building(37, -9, 26, 29, 5, 0x807364, 0x414547);
  building(-37, 43, 24, 25, 3, 0x6c7776, 0x445355);
  building(39, 42, 26, 24, 4, 0x6a6259, 0x3b4041);
  building(-70, -32, 19, 25, 3, 0x65625a, 0x3a4142);
  building(70, 38, 18, 27, 3, 0x606b68, 0x3d4646);

  // Alley bins, trees, lamps, benches and parking markings.
  for (const [x, z] of [[-18,-28],[-18,-22],[18,27],[18,33],[-58,10],[57,-20]]) {
    addBox(x, 0, z, 1.1, 1.15, .9, mats.dark, true);
    addBox(x, 1.15, z, 1.1, .08, .9, mats.gold);
  }
  for (const [x,z] of [[-23,-11],[-23,6],[-23,54],[23,-52],[23,13],[23,54],[-58,-58],[58,-56]]) {
    addBox(x, 0, z, .28, 5, .28, mats.dark);
    const lamp = new T.Mesh(new T.SphereGeometry(.25, 6, 4), new T.MeshBasicMaterial({ color: 0xffd28d }));
    lamp.position.set(x, 5, z); scene.add(lamp);
    const light = new T.PointLight(0xffca83, .8, 9, 2); light.position.copy(lamp.position); scene.add(light);
  }

  for (const [x,z] of [[-9,-27],[10,-29],[-57,23],[57,5],[-61,52],[62,-48]]) {
    addBox(x, 0, z, .35, 2.4, .35, mats.trunk);
    const crown = new T.Mesh(new T.IcosahedronGeometry(1.55, 0), mats.green);
    crown.position.set(x, 3.1, z); crown.scale.set(1,1.25,1);
    crown.castShadow = true; scene.add(crown);
  }

  // Parked cars are cosmetic; drivable cars are built by vehicles.js.
  return { addBox, materials: mats };
}
