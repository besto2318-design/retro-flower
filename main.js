
  const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0b0810, 0.02);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 4, 12);

const hemi = new THREE.HemisphereLight(0xffe8c8, 0x402844, 0.9);
scene.add(hemi);
const dir = new THREE.DirectionalLight(0xfff1c8, 0.6);
dir.position.set(5,10,5);
scene.add(dir);

const palette = [0xffd1dc,0xffb86b,0xff6f91,0x8de7ff,0x9bffb5,0xd6b3ff];

function makeFlower(){
  const g = new THREE.Group();
  const rand = (a,b)=> a + Math.random()*(b-a);

  const coreMat = new THREE.MeshStandardMaterial({color:0xffcc66, metalness:0.1, roughness:0.6});
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.18,16,16), coreMat);
  g.add(core);

  const petalCount = Math.floor(rand(5,12));
  const petalColor = palette[Math.floor(Math.random()*palette.length)];
  const petalMat = new THREE.MeshStandardMaterial({color:petalColor, roughness:0.5, metalness:0.0, side:THREE.DoubleSide});
  for(let i=0;i<petalCount;i++){
    const angle = (i/petalCount)*Math.PI*2;
    const petalGeo = new THREE.PlaneGeometry(0.6,1.6,8,8);
    for(let v=0;v<petalGeo.attributes.position.count;v++){
      const y = petalGeo.attributes.position.getY(v);
      const x = petalGeo.attributes.position.getX(v);
      petalGeo.attributes.position.setZ(v, Math.sin((y+0.8)*Math.PI)*0.12);
      petalGeo.attributes.position.setX(v, x* (1 + 0.12*Math.cos(y*2)));
    }
    petalGeo.computeVertexNormals();
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.position.set(Math.cos(angle)*0.45, 0, Math.sin(angle)*0.45);
    petal.rotation.y = -angle;
    petal.rotation.x = -0.6 + Math.random()*0.3;
    petal.scale.set(1+Math.random()*0.4,1+Math.random()*0.4,1);
    g.add(petal);
  }

  g.position.set((Math.random()-0.5)*12, Math.random()*1.5-0.5, (Math.random()-0.5)*8);
  g.scale.set(0.001,0.001,0.001);
  g.userData.targetScale = 0.8 + Math.random()*1.2;
  return g;
}

const flowers = [];
const root = new THREE.Group();
scene.add(root);

function spawn(n){
  for(let i=0;i<n;i++){
    const f = makeFlower();
    root.add(f);
    flowers.push(f);
  }
}

spawn(50);

const clock = new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const dt = clock.getDelta();

  flowers.forEach(f=>{
    f.scale.lerp(new THREE.Vector3(f.userData.targetScale,f.userData.targetScale,f.userData.targetScale), 0.06);
    f.rotation.y += 0.002 + Math.sin(clock.elapsedTime*0.5)*0.001;
    f.position.y += Math.sin(clock.elapsedTime*0.6 + f.position.x)*0.0006;
  });

  camera.position.x = Math.sin(clock.elapsedTime*0.1)*2.5;
  camera.lookAt(0,0,0);
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', ()=> {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});

document.getElementById('count').addEventListener('input', (e)=>{
  const target = parseInt(e.target.value,10);
  document.getElementById('countLabel').textContent = target;
  const diff = target - root.children.length;
  if(diff>0) spawn(diff);
  else if(diff<0){
    for(let i=0;i< -diff; i++){
      const rem = root.children.pop();
      const idx = flowers.indexOf(rem);
      if(idx>=0) flowers.splice(idx,1);
      rem.parent && rem.parent.remove(rem);
    }
  }
});

