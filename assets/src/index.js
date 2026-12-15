
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const $ = (id) => document.getElementById(id);
const toastEl = $('toast');
let toastTimer;
function toast(message){toastEl.textContent=message;toastEl.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove('show'),1900)}

const materials={
  alloy:new THREE.MeshStandardMaterial({color:0x9db7c1,metalness:.82,roughness:.27}),
  alloyLight:new THREE.MeshStandardMaterial({color:0xd2e0e3,metalness:.78,roughness:.23}),
  darkMetal:new THREE.MeshStandardMaterial({color:0x101f2a,metalness:.7,roughness:.32}),
  navy:new THREE.MeshStandardMaterial({color:0x112e42,metalness:.56,roughness:.3}),
  blue:new THREE.MeshStandardMaterial({color:0x0d6c89,metalness:.58,roughness:.27}),
  cyan:new THREE.MeshStandardMaterial({color:0x1dbbc9,metalness:.43,roughness:.23,emissive:0x06404b,emissiveIntensity:.5}),
  glass:new THREE.MeshPhysicalMaterial({color:0x35d7e6,metalness:.18,roughness:.08,transmission:.15,clearcoat:1,emissive:0x0c6275,emissiveIntensity:.7}),
  lens:new THREE.MeshPhysicalMaterial({color:0x062c46,metalness:.3,roughness:.06,clearcoat:1,clearcoatRoughness:.02}),
  rubber:new THREE.MeshStandardMaterial({color:0x07121a,metalness:.22,roughness:.62}),
  rubber2:new THREE.MeshStandardMaterial({color:0x182a34,metalness:.38,roughness:.46}),
  gold:new THREE.MeshStandardMaterial({color:0xe7b35a,metalness:.62,roughness:.29}),
  pcb:new THREE.MeshStandardMaterial({color:0x126847,metalness:.36,roughness:.42}),
  chip:new THREE.MeshStandardMaterial({color:0x111821,metalness:.35,roughness:.28}),
  battery:new THREE.MeshStandardMaterial({color:0x167b9f,metalness:.56,roughness:.28}),
  white:new THREE.MeshStandardMaterial({color:0xe4f2f0,metalness:.42,roughness:.27})
};
const sceneBG=0x061a28;
function makeScene(host,hero=false){
  const scene=new THREE.Scene();scene.background=new THREE.Color(sceneBG);scene.fog=new THREE.FogExp2(0x062233,.035);
  const camera=new THREE.PerspectiveCamera(hero?38:39,1,.1,100);camera.position.set(hero?5.7:5.4,hero?3.5:3.4,hero?6.9:6.7);camera.lookAt(0,0,0);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.06;controls.minDistance=3.5;controls.maxDistance=12;controls.maxPolarAngle=Math.PI*.83;controls.target.set(0,.04,0);controls.autoRotate=hero;controls.autoRotateSpeed=.45;
  scene.add(new THREE.HemisphereLight(0x9deaff,0x06131e,1.65));
  const key=new THREE.DirectionalLight(0xe9fbff,2.5);key.position.set(4,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
  const fill=new THREE.DirectionalLight(0x28bdce,1.2);fill.position.set(-5,2,-3);scene.add(fill);
  const rim=new THREE.PointLight(0x27cce0,18,12);rim.position.set(-3,2.4,3.8);scene.add(rim);
  const floor=new THREE.GridHelper(14,35,0x1c6980,0x124154);floor.position.y=-1.3;floor.material.transparent=true;floor.material.opacity=.28;scene.add(floor);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:0x061a26,roughness:.9,metalness:.15}));ground.rotation.x=-Math.PI/2;ground.position.y=-1.34;ground.receiveShadow=true;scene.add(ground);
  // Suspended particles give depth without distracting from the hardware.
  const positions=[];for(let i=0;i<180;i++){positions.push((Math.random()-.5)*12,(Math.random()-.5)*7,(Math.random()-.5)*12)}
  const particleGeo=new THREE.BufferGeometry();particleGeo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));const particles=new THREE.Points(particleGeo,new THREE.PointsMaterial({color:0x71d8e4,size:.018,transparent:true,opacity:.38}));scene.add(particles);
  // Low-contrast circular net-pen structure hints at AquaGuard's fish-farm environment.
  const cage=new THREE.Group();const netMat=new THREE.LineBasicMaterial({color:0x3c9cac,transparent:true,opacity:.18});
  for(const yy of [-1.35,-.55,.25,1.05]){const ring=new THREE.Mesh(new THREE.TorusGeometry(2.45,.012,5,96),new THREE.MeshBasicMaterial({color:0x3b9caf,transparent:true,opacity:.16}));ring.rotation.x=Math.PI/2;ring.position.set(0,yy,3.45);cage.add(ring);}
  for(let i=0;i<28;i++){const a=i*Math.PI*2/28;const xx=Math.cos(a)*2.45,zz=3.45+Math.sin(a)*2.45;const line=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,2.5,5),new THREE.MeshBasicMaterial({color:0x3b9caf,transparent:true,opacity:.19}));line.position.set(xx,-.12,zz);cage.add(line);}
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const buoy=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),new THREE.MeshStandardMaterial({color:0x168596,emissive:0x063b48,emissiveIntensity:.5,roughness:.4}));buoy.position.set(Math.cos(a)*2.45,1.1,-3.45+Math.sin(a)*2.45);cage.add(buoy);}
  scene.add(cage);
  const root=new THREE.Group();scene.add(root);
  const parts=Array.from({length:6},()=>new THREE.Group());parts.forEach(g=>root.add(g));
  buildAquaGuard(parts);
  const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  let selected=0,explode=0,cutaway=false,lightLevel=1,driveMix=[0,0,0,0,0,0];
  const outline=new THREE.Box3Helper(new THREE.Box3(),0x40e6ef);outline.material.transparent=true;outline.material.opacity=.65;scene.add(outline);
  const lightMeshes=[];parts[2].traverse(o=>{if(o.isPointLight||o.userData.lamp)lightMeshes.push(o)});
  const rotorGroups=[];parts[1].traverse(o=>{if(o.userData.rotor)rotorGroups.push(o)});
  const transparentPanels=[];parts[0].traverse(o=>{if(o.userData.cutawayPanel)transparentPanels.push(o)});
  function selectPart(i,showToast=false){selected=i;document.querySelectorAll('.part-btn').forEach(b=>b.classList.toggle('active',Number(b.dataset.part)===i));const bounds=new THREE.Box3().setFromObject(parts[i]);outline.box.copy(bounds);outline.visible=true;const data=partData[i];if(!hero){$('partIndex').textContent=String(i+1).padStart(2,'0')+' / 06';$('partKicker').textContent=data.kicker;$('partTitle').textContent=data.title;$('partDescription').textContent=data.description;$('partMeta').textContent=data.meta;}if(showToast)toast(data.short+' selected')}
  function setExplode(on){explode=on?1:0;const offsets=[[0,0,0],[0,.24,0],[0,0,1.03],[0,-.58,0],[0,.72,0],[0,-.56,-.75]];parts.forEach((g,i)=>{g.position.set(offsets[i][0]*explode,offsets[i][1]*explode,offsets[i][2]*explode)});}
  function setCutaway(on){cutaway=on;transparentPanels.forEach(m=>{m.material.transparent=true;m.material.opacity=on?.12:.36;m.material.depthWrite=!on});}
  function reset(){camera.position.set(hero?5.7:5.4,hero?3.5:3.4,hero?6.9:6.7);controls.target.set(0,.04,0);controls.update();setExplode(false);setCutaway(false);selectPart(0);}
  // Click selection without interfering with drag-to-orbit.
  const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let down=null;
  renderer.domElement.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});
  renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>5){down=null;return}down=null;const r=renderer.domElement.getBoundingClientRect();mouse.x=((e.clientX-r.left)/r.width)*2-1;mouse.y=-((e.clientY-r.top)/r.height)*2+1;ray.setFromCamera(mouse,camera);const meshes=[];parts.forEach((g,i)=>g.traverse(o=>{if(o.isMesh)meshes.push({mesh:o,index:i})}));const hits=ray.intersectObjects(meshes.map(x=>x.mesh),false);if(hits.length){const idx=meshes.find(x=>x.mesh===hits[0].object)?.index;if(idx!==undefined)selectPart(idx,true)}});
  function animate(){requestAnimationFrame(animate);controls.update();rotorGroups.forEach((g,i)=>{const power=driveMix[i]||0;if(power>0)g.rotation.z+=(i%2?1:-1)*(.025+power*.68)});particles.rotation.y+=.00018;renderer.render(scene,camera)}animate();
  return {scene,camera,controls,parts,root,selectPart,reset,setDriveMix(values){driveMix=values.slice(0,6).map(v=>THREE.MathUtils.clamp(v,0,1))},setExplode,setCutaway,setAutoRotate(v){controls.autoRotate=v},setLights(on){lightMeshes.forEach(l=>l.visible=on);lightLevel=on?1:0},get selected(){return selected}};
}

function cylZ(parent,radius,length,material,z=0){const m=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,32,1,false),material);m.rotation.x=Math.PI/2;m.position.z=z;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cylinder(parent,radius,length,material,pos=[0,0,0],rotation=[0,0,0]){const m=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,28),material);m.position.set(...pos);m.rotation.set(...rotation);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function box(parent,size,pos,material,opts={}){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;if(opts.rotation)m.rotation.set(...opts.rotation);if(opts.name)m.name=opts.name;parent.add(m);return m}
function rod(parent,a,b,r,material,radial=12){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=new THREE.Vector3().subVectors(B,A);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),radial),material);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function sphere(parent,r,material,pos,scale=[1,1,1]){const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),material);m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;parent.add(m);return m}
function makeTube(parent,points,r,material){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,48,r,10,false),material);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function makeRotorBlade(parent,angle,material){const shape=new THREE.Shape();shape.moveTo(.055,-.035);shape.quadraticCurveTo(.13,.005,.25,.12);shape.quadraticCurveTo(.31,.18,.28,.22);shape.quadraticCurveTo(.17,.16,.09,.075);shape.quadraticCurveTo(.045,.02,.055,-.035);const geo=new THREE.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.007,bevelThickness:.006});const mesh=new THREE.Mesh(geo,material);mesh.rotation.z=angle;mesh.castShadow=true;parent.add(mesh);return mesh}
function createThruster(parent,pos,axis,index){
  const g=new THREE.Group();g.position.set(...pos);g.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(...axis).normalize());parent.add(g);
  const ductMat=materials.rubber2;
  const duct=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.34,40,1,true),ductMat);duct.rotation.x=Math.PI/2;duct.castShadow=true;g.add(duct);
  for(const z of [-.18,.18]){const ring=new THREE.Mesh(new THREE.TorusGeometry(.335,.045,10,40),materials.alloy);ring.position.z=z;g.add(ring);const inner=new THREE.Mesh(new THREE.TorusGeometry(.287,.016,8,40),materials.cyan);inner.position.z=z;g.add(inner)}
  const innerBarrel=cylZ(g,.20,.36,materials.darkMetal,0);
  const rotor=new THREE.Group();rotor.position.z=.045;rotor.userData.rotor=true;g.add(rotor);
  for(let i=0;i<5;i++)makeRotorBlade(rotor,i*Math.PI*2/5,materials.alloyLight);
  const hub=cylZ(rotor,.105,.15,materials.blue,.05);sphere(rotor,.08,materials.alloyLight,[0,0,.14],[1,1,.55]);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;const screw=sphere(g,.018,materials.gold,[Math.cos(a)*.302,Math.sin(a)*.302,.195],[1,1,.65]);}
  // Motor can, electrical cap and two support lugs.
  cylZ(g,.19,.38,materials.darkMetal,-.36);cylZ(g,.145,.08,materials.blue,-.58);cylZ(g,.09,.09,materials.alloy,-.64);
  for(const y of [-1,1])rod(g,[0,y*.29,-.38],[0,y*.44,-.38],.035,materials.alloy,10);
  g.userData.kind=index<4?'horizontal':'vertical';return g;
}
function buildAquaGuard(parts){
 const frame=parts[0],thrusters=parts[1],camera=parts[2],sensors=parts[3],control=parts[4],power=parts[5];
 const L=3.55,W=2.35,H=1.52,x=W/2,y=H/2,z=L/2;
 // Main tubular cage: upper/lower perimeter rails, verticals, mid rails and corner reinforcements.
 for(const yy of [-y,y]){
   for(const xx of [-x,x])rod(frame,[xx,yy,-z],[xx,yy,z],.052,materials.alloyLight,14);
   for(const zz of [-z,z])rod(frame,[-x,yy,zz],[x,yy,zz],.052,materials.alloyLight,14);
 }
 for(const xx of [-x,x])for(const zz of [-z,z]){
   rod(frame,[xx,-y,zz],[xx,y,zz],.052,materials.alloyLight,14);
   sphere(frame,.095,materials.darkMetal,[xx,y,zz]);sphere(frame,.085,materials.darkMetal,[xx,-y,zz]);
   // ringed corner clamps
   for(const yy of [-.48,.48]){const clamp=cylinder(frame,.074,.09,materials.blue,[xx,yy,zz],[Math.PI/2,0,0]);}
 }
 // Additional upper shoulder rails and diagonal crash braces.
 for(const side of [-1,1]){
   rod(frame,[side*1.17,.27,-1.28],[side*1.17,.27,1.28],.034,materials.alloy,10);
   rod(frame,[side*1.13,.62,-1.35],[side*.93,.25,-.95],.032,materials.alloy,10);
   rod(frame,[side*1.13,.62,1.35],[side*.93,.25,.95],.032,materials.alloy,10);
   rod(frame,[side*1.12,-.62,-1.32],[side*.95,-.24,-.92],.032,materials.alloy,10);
   rod(frame,[side*1.12,-.62,1.32],[side*.95,-.24,.92],.032,materials.alloy,10);
 }
 // Mid-frame cross members and payload mounting rails.
 for(const zz of [-.78,.0,.78]){rod(frame,[-1.12,-.58,zz],[1.12,-.58,zz],.033,materials.alloy,10);rod(frame,[-1.12,.58,zz],[1.12,.58,zz],.033,materials.alloy,10)}
 // Central pressure-resistant equipment enclosure.
 // Upper and lower equipment-bay plates leave the side inspection windows open.
 box(frame,[1.58,.12,2.18],[0,.39,-.02],materials.navy);
 box(frame,[1.58,.11,2.18],[0,-.39,-.02],materials.darkMetal);
 // End bulkheads and longitudinal side rails define the pressure-housing envelope.
 for(const zz of [-1,1])box(frame,[1.52,.60,.10],[0,.0,zz*1.07],materials.navy);
 for(const side of [-1,1]){
   rod(frame,[side*.81,-.28,-.99],[side*.81,-.28,.99],.045,materials.alloy,12);
   rod(frame,[side*.81,.28,-.99],[side*.81,.28,.99],.045,materials.alloy,12);
   rod(frame,[side*.81,-.28,-.99],[side*.81,.28,-.99],.045,materials.alloy,12);
   rod(frame,[side*.81,-.28,.99],[side*.81,.28,.99],.045,materials.alloy,12);
 }
 box(frame,[1.48,.075,2.08],[0,.46,-.02],materials.blue);
 box(frame,[1.56,.055,2.12],[0,-.46,-.02],materials.darkMetal);
 // Front and rear armor shoulders.
 for(const zz of [-1,1]){
   box(frame,[1.5,.42,.10],[0,.05,zz*1.13],materials.darkMetal);
   for(const xx of [-.77,.77])sphere(frame,.055,materials.alloy,[xx,.05,zz*1.17]);
 }
 // Side viewing panels expose interior arrangement; they can be switched to cutaway mode.
 for(const side of [-1,1]){
   const pane=new THREE.Mesh(new THREE.BoxGeometry(.018,.46,1.78),new THREE.MeshPhysicalMaterial({color:0x16718a,transparent:true,opacity:.22,roughness:.13,metalness:.18,side:THREE.DoubleSide,clearcoat:1}));pane.position.set(side*.795,.0,-.05);pane.userData.cutawayPanel=true;frame.add(pane);
   // Slim perimeter retainers keep the inspection window mechanically framed.
   for(const yy of [-.25,.25])rod(frame,[side*.83,yy,-.98],[side*.83,yy,.88],.026,materials.alloyLight,10);
   for(const zz of [-.98,.88])rod(frame,[side*.83,-.25,zz],[side*.83,.25,zz],.026,materials.alloyLight,10);
 }
 // Mounting feet and tie-down points.
 for(const xx of [-.7,.7])for(const zz of [-1.22,1.22]){cylinder(frame,.075,.1,materials.gold,[xx,-.69,zz],[0,0,0]);}
 // Top carry handle built as a smooth tubular loop.
 makeTube(frame,[[-.49,.78,.18],[-.49,1.05,.18],[-.42,1.24,.18],[-.27,1.28,.18],[.27,1.28,.18],[.42,1.24,.18],[.49,1.05,.18],[.49,.78,.18]],.047,materials.alloyLight);
 for(const xx of [-.49,.49]){cylinder(frame,.074,.12,materials.darkMetal,[xx,.78,.18]);rod(frame,[xx,.50,.18],[xx,.78,.18],.042,materials.alloyLight,12);}
 // Top deck badge plate and wave symbol.
 box(frame,[.82,.035,.42],[0,.86,-.88],materials.darkMetal);
 box(frame,[.72,.018,.32],[0,.883,-.88],materials.blue);
 for(let i=0;i<3;i++)makeTube(frame,[[ -.22,.899,-1.08+i*.08],[-.08,.899,-1.11+i*.08],[.06,.899,-1.03+i*.08],[.22,.899,-1.07+i*.08]],.012,materials.cyan);
 // Side cable glands and connector banks.
 for(const side of [-1,1]){
   for(let i=0;i<3;i++){cylinder(frame,.07,.09,materials.darkMetal,[side*.91,.31,-.55+i*.48],[0,0,Math.PI/2]);cylinder(frame,.035,.10,materials.gold,[side*.96,.31,-.55+i*.48],[0,0,Math.PI/2]);}
 }
 // Thruster array: 4 horizontal vectored units + 2 vertical units = six in the proposal.
 const positions=[[ -.83,.12,-1.28,[-.7,0,-.7]],[.83,.12,-1.28,[.7,0,-.7]],[-.83,.12,1.28,[-.7,0,.7]],[.83,.12,1.28,[.7,0,.7]]];
 positions.forEach((p,i)=>{createThruster(thrusters,[p[0],p[1],p[2]],p[3],i);rod(thrusters,[p[0]*.84,.24,p[2]*.82],[p[0],.12,p[2]],.04,materials.alloy,10)});
 createThruster(thrusters,[-.48,-.72,-.28],[0,1,0],4);createThruster(thrusters,[.48,-.72,-.28],[0,1,0],5);
 for(const xx of [-.48,.48]){rod(thrusters,[xx,-.53,-.28],[xx,-.57,-.28],.055,materials.alloyLight,12);rod(thrusters,[xx,-.53,-.48],[xx,-.72,-.48],.035,materials.alloy,10);}
 // Thruster harness wires.
 for(const xx of [-1,1])makeTube(thrusters,[[xx*.88,.25,-1.15],[xx*1.0,.42,-.78],[xx*.97,.4,-.3],[xx*.9,.3,.2]],.018,materials.rubber);
 // Front-facing camera housing with central lens and paired LED lamps.
 box(camera,[1.12,.62,.22],[0,.04,1.49],materials.darkMetal);
 box(camera,[.98,.5,.08],[0,.04,1.62],materials.blue);
 box(camera,[.62,.42,.05],[0,.04,1.675],materials.darkMetal);
 // lens rings, lens core, glass window, and retaining screws.
 const lensRings=[.25,.20,.145];lensRings.forEach((r,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,.025,12,44),i===0?materials.alloy:materials.cyan);m.position.set(0,.04,1.72+i*.012);camera.add(m)});
 cylZ(camera,.15,.12,materials.rubber,1.72);sphere(camera,.128,materials.lens,[0,.04,1.79],[1,1,.32]);sphere(camera,.055,materials.glass,[0,.04,1.825],[1,1,.2]);
 // Side lamps in cylindrical metal bezels.
 const lampLights=[];
 for(const xx of [-.39,.39]){
   const bezel=cylinder(camera,.19,.14,materials.alloy,[xx,.06,1.68],[Math.PI/2,0,0]);
   const lensLight=cylinder(camera,.145,.06,materials.white,[xx,.06,1.77],[Math.PI/2,0,0]);lensLight.userData.lamp=true;
   const glow=sphere(camera,.12,materials.glass,[xx,.06,1.81],[1,1,.34]);glow.userData.lamp=true;
   const light=new THREE.PointLight(0x72f4ff,2.8,3.6);light.position.set(xx,.07,1.95);light.userData.lamp=true;camera.add(light);lampLights.push(light);
   for(let i=0;i<6;i++){const a=i*Math.PI/3;sphere(camera,.016,materials.gold,[xx+Math.cos(a)*.16,.06+Math.sin(a)*.16,1.75],[1,1,.6]);}
 }
 // Front bumper rails wrap around the imaging pod.
 makeTube(camera,[[-.74,-.39,1.48],[-.78,-.35,1.63],[-.72,.38,1.63],[-.57,.44,1.59],[.57,.44,1.59],[.72,.38,1.63],[.78,-.35,1.63],[.74,-.39,1.48]],.045,materials.alloyLight);
 for(const xx of [-.72,.72])rod(camera,[xx,-.38,1.42],[xx,-.58,1.23],.04,materials.alloyLight,10);
 // Underbody payload rail and four hanging water-quality probes.
 box(sensors,[1.15,.09,.54],[0,-.71,.44],materials.darkMetal);
 for(const xx of [-.42,-.14,.14,.42]){
   rod(sensors,[xx,-.68,.46],[xx,-.9,.46],.034,materials.alloy,12);
   cylinder(sensors,.095,.18,materials.darkMetal,[xx,-.99,.46]);
   cylinder(sensors,.078,.35,materials.white,[xx,-1.24,.46]);
   cylinder(sensors,.084,.07,materials.blue,[xx,-1.45,.46]);
   cylinder(sensors,.055,.06,materials.gold,[xx,-1.51,.46]);
   // Probe ring and small side collar.
   const ring=new THREE.Mesh(new THREE.TorusGeometry(.082,.012,8,24),materials.cyan);ring.rotation.x=Math.PI/2;ring.position.set(xx,-1.16,.46);sensors.add(ring);
 }
 // Extra sensor module cable and mounting brackets.
 makeTube(sensors,[[-.52,-.72,.45],[-.65,-.77,.2],[-.62,-.85,-.1],[-.46,-.88,-.32]],.02,materials.rubber);
 makeTube(sensors,[[.52,-.72,.45],[.65,-.77,.2],[.62,-.85,-.1],[.46,-.88,-.32]],.02,materials.rubber);
 // Control and processing module: cylindrical sealed pod on a raised mounting collar.
 cylinder(control,.245,.28,materials.darkMetal,[0,.625,-.74]);cylinder(control,.31,.25,materials.darkMetal,[0,.92,-.74]);cylinder(control,.275,.12,materials.blue,[0,1.105,-.74]);cylinder(control,.235,.06,materials.alloy,[0,1.19,-.74]);
 cylinder(control,.18,.05,materials.rubber,[0,1.245,-.74]);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;sphere(control,.018,materials.gold,[Math.cos(a)*.25,1.17,-.74+Math.sin(a)*.25],[1,.5,1]);}
 // Circuit board assembly visible behind the translucent side panel.
 box(control,[1.0,.07,.78],[0,.10,-.18],materials.pcb);
 box(control,[.34,.08,.28],[-.25,.17,-.17],materials.chip);
 box(control,[.22,.08,.2],[.22,.17,-.4],materials.chip);
 box(control,[.2,.06,.16],[.25,.17,.03],materials.darkMetal);
 for(let i=0;i<8;i++){const xx=-.42+i*.12;box(control,[.035,.025,.12],[xx,.155,.18],materials.gold);}
 for(let i=0;i<4;i++){const zz=-.48+i*.18;box(control,[.1,.025,.035],[.46,.155,zz],materials.alloyLight);}
 // Processor heat sink fins and cable plugs.
 box(control,[.32,.13,.3],[0,.25,-.16],materials.alloy);
 for(let i=0;i<5;i++)box(control,[.035,.045,.26],[-.12+i*.06,.335,-.16],materials.darkMetal);
 for(const xx of [-.42,.42]){cylinder(control,.045,.14,materials.gold,[xx,.11,.27],[Math.PI/2,0,0]);}
 // Wire looms linking board, power pack, and frame penetrators.
 makeTube(control,[[-.45,.48,-.45],[-.57,.24,-.57],[-.62,.1,-.82],[-.8,.1,-.9]],.026,materials.rubber);
 makeTube(control,[[.45,.48,-.45],[.57,.24,-.57],[.62,.1,-.82],[.8,.1,-.9]],.026,materials.rubber);
 makeTube(control,[[0,.48,.2],[0,.32,.47],[.22,.17,.72],[.42,.1,.92]],.019,materials.gold);
 // Battery compartment with six visible cell forms.
 box(power,[1.32,.48,.78],[0,-.35,-.58],materials.darkMetal);
 box(power,[1.18,.38,.68],[0,-.34,-.58],materials.navy);
 for(let i=0;i<6;i++){
   const xx=-.47+i*.188;
   cylinder(power,.105,.48,materials.battery,[xx,-.34,-.58],[Math.PI/2,0,0]);
   cylinder(power,.078,.045,materials.alloyLight,[xx,-.34,-.83],[Math.PI/2,0,0]);
   sphere(power,.036,materials.gold,[xx,-.34,-.865],[1,1,.45]);
 }
 box(power,[.44,.12,.3],[0,-.06,-.58],materials.blue);
 for(const xx of [-.56,.56]){cylinder(power,.045,.14,materials.gold,[xx,-.33,-.58],[0,0,Math.PI/2]);}
 // Battery data and power cables.
 makeTube(power,[[-.5,-.13,-.62],[-.62,.02,-.72],[-.68,.23,-.75],[-.55,.42,-.5]],.027,materials.rubber);
 makeTube(power,[[.5,-.13,-.62],[.62,.02,-.72],[.68,.23,-.75],[.55,.42,-.5]],.027,materials.rubber);
 makeTube(power,[[.0,-.10,-.15],[.0,-.03,.15],[.0,.15,.32]],.018,materials.cyan);
 // Small serial label plaque.
 box(frame,[.44,.02,.19],[0,-.50,1.12],materials.darkMetal);
}

const partData=[
 {kicker:'STRUCTURE / FRAME',title:'Protective frame & pressure housing',short:'Frame and hull',description:'A tubular protective cage surrounds the equipment bay. The central pressure-resistant housing supports the onboard electronics, while cross-members and mounting rails carry the propulsion and sensor assemblies.',meta:'DESIGN MATERIAL · MARINE-GRADE ALUMINIUM ALLOY 5083'},
 {kicker:'PROPULSION / MANOEUVRING',title:'Six ducted thrusters',short:'Thruster system',description:'The proposed configuration shows four vectored horizontal thrusters for planar movement and two vertical thrusters for depth control. Each unit is represented with a duct, propeller, central hub, motor can, mounting lugs, and electrical routing.',meta:'CONCEPT ARRANGEMENT · 4 HORIZONTAL + 2 VERTICAL'},
 {kicker:'IMAGING / ILLUMINATION',title:'Forward camera & LED lights',short:'Camera and LED module',description:'A forward-facing camera sits inside a protected rectangular housing. Two circular LED lamps flank the central lens, with a surrounding bumper structure intended to protect the front assembly during inspection.',meta:'FRONT ASSEMBLY · CAMERA + TWIN LED LAMPS'},
 {kicker:'WATER QUALITY / PAYLOAD',title:'Four-parameter sensor array',short:'Sensor array',description:'Four individual probe bodies hang from an underside mounting rail. They represent temperature, pH, dissolved oxygen, and turbidity sensing, arranged to contact the surrounding water during a monitoring pass.',meta:'MEASUREMENTS · TEMP / pH / DISSOLVED O₂ / TURBIDITY'},
 {kicker:'ELECTRONICS / CONTROL',title:'Control & processing unit',short:'Control electronics',description:'The upper sealed module and internal board assembly represent the vehicle control layer. In a finished system, this subsystem would coordinate propulsion commands, camera acquisition, sensor sampling, data handling, and communications.',meta:'ELECTRONICS CONCEPT · PROCESSING BOARD + INTERFACES'},
 {kicker:'ENERGY / POWER',title:'Onboard battery pack',short:'Battery pack',description:'A protected battery compartment is placed inside the frame. The detailed model reveals six illustrative cell forms, end caps, a distribution plate, and cable routes to the control and propulsion assemblies.',meta:'POWER CONCEPT · ENCLOSED RECHARGEABLE PACK'}
];

let mainApp,heroApp,lampsOn=true;
try{
  heroApp=makeScene($('heroCanvas'),true);
  mainApp=makeScene($('mainCanvas'),false);
}catch(error){console.error(error);$('mainCanvas').innerHTML='<div style="padding:30px;color:#fff;font:12px monospace">3D viewer could not start. Please open this site with an internet connection so its Three.js module can load.</div>';}
if(mainApp){
  mainApp.selectPart(0);
  document.querySelectorAll('.part-btn').forEach(btn=>btn.addEventListener('click',()=>mainApp.selectPart(Number(btn.dataset.part),true)));
  document.querySelectorAll('[data-jump-part]').forEach(link=>link.addEventListener('click',()=>{const i=Number(link.dataset.jumpPart);mainApp.selectPart(i,true)}));
  $('resetView').addEventListener('click',()=>{mainApp.reset();$('explodeView').classList.remove('selected');$('cutawayView').classList.remove('selected');toast('Camera and assembly reset')});
  $('explodeView').addEventListener('click',()=>{const on=!$('explodeView').classList.contains('selected');mainApp.setExplode(on);$('explodeView').classList.toggle('selected',on);toast(on?'Assembly separated for inspection':'Assembly returned to normal')});
  $('cutawayView').addEventListener('click',()=>{const on=!$('cutawayView').classList.contains('selected');mainApp.setCutaway(on);$('cutawayView').classList.toggle('selected',on);toast(on?'Cutaway panels opened':'Cutaway panels restored')});
  $('autoRotate').addEventListener('click',()=>{const on=!$('autoRotate').classList.contains('selected');mainApp.setAutoRotate(on);$('autoRotate').classList.toggle('selected',on);$('autoRotate').textContent='◎ AUTO ROTATE: '+(on?'ON':'OFF')});
  $('lightToggle').addEventListener('click',()=>{lampsOn=!lampsOn;pilot.lights=lampsOn;mainApp.setLights(lampsOn);$('lightToggle').classList.toggle('selected',!lampsOn);$('lightToggle').textContent='☼ LIGHTS: '+(lampsOn?'ON':'OFF');$('pilotLights').textContent='☼ LIGHTS: '+(lampsOn?'ON':'OFF');$('pilotLights').classList.toggle('active',lampsOn);});
}

// Interactive local ROV pilot simulation. This moves only the 3D model in this webpage.
const pilot={armed:false,lights:true,camera:true,throttle:55,battery:96,depth:12,held:new Set(),toggled:new Set(),keys:new Set(),last:performance.now(),lastPaint:0};
const pilotRoot=mainApp?.root;
const driveButtons=[...document.querySelectorAll('[data-drive]')];
function setPilotStatus(text,state='neutral'){$('pilotStateText').textContent=text;$('armedDot').className='status-dot'+(state==='armed'?' green':state==='warn'?' amber':'');}
function syncPilotHeld(){pilot.held.clear();pilot.toggled.forEach(d=>pilot.held.add(d));pilot.keys.forEach(d=>pilot.held.add(d));driveButtons.forEach(b=>{const on=pilot.held.has(b.dataset.drive);b.classList.toggle('is-held',on);b.setAttribute('aria-pressed',String(pilot.toggled.has(b.dataset.drive)));});}
function clearHeld(){pilot.toggled.clear();pilot.keys.clear();syncPilotHeld();}
function stopPilot(disarm=false){clearHeld();if(disarm){pilot.armed=false;$('armButton').textContent='⚡ ARM THRUSTERS';$('armButton').classList.remove('active');setPilotStatus('PROPULSION DISARMED · SAFE STATE');}if(mainApp)mainApp.setDriveMix([0,0,0,0,0,0]);}
function activatePilot(){if(pilot.armed)return;pilot.armed=true;$('armButton').textContent='✓ THRUSTERS ARMED';$('armButton').classList.add('active');setPilotStatus('PROPULSION ARMED · READY FOR INPUT','armed');}
function armPilot(){if(pilot.armed){stopPilot(true);toast('Propulsion disarmed');return;}activatePilot();toast('Thrusters armed');}
$('armButton').addEventListener('click',armPilot);
$('emergencyStop').addEventListener('click',()=>{stopPilot(true);toast('Emergency stop · propulsion disabled')});
$('stopPad').addEventListener('click',()=>{clearHeld();toast('Movement stopped')});
$('zeroPosition').addEventListener('click',()=>{if(pilotRoot){pilotRoot.position.set(0,0,0);pilotRoot.rotation.set(0,0,0);}pilot.depth=12;clearHeld();updatePilotReadouts();toast('Local position and heading zeroed')});
$('throttleRange').addEventListener('input',e=>{pilot.throttle=Number(e.target.value);$('throttleLabel').textContent=pilot.throttle+'%';});
// On-screen movement controls toggle on each tap/click; tap the same direction again or STOP to release.
driveButtons.forEach(btn=>{btn.setAttribute('aria-pressed','false');btn.addEventListener('click',e=>{e.preventDefault();activatePilot();const dir=btn.dataset.drive;if(pilot.toggled.has(dir))pilot.toggled.delete(dir);else pilot.toggled.add(dir);syncPilotHeld();setPilotStatus(pilot.toggled.has(dir)?'MANUAL INPUT · '+dir.toUpperCase():'INPUT RELEASED',pilot.armed?'armed':'neutral');});});
const keyDrive={KeyW:'forward',ArrowUp:'forward',KeyS:'reverse',ArrowDown:'reverse',KeyA:'strafeLeft',KeyD:'strafeRight',ArrowLeft:'yawLeft',ArrowRight:'yawRight',KeyQ:'yawLeft',KeyE:'yawRight',KeyR:'ascend',KeyF:'descend',KeyT:'pitchUp',KeyG:'pitchDown',KeyZ:'rollLeft',KeyX:'rollRight'};
window.addEventListener('keydown',e=>{if(e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable=true]'))return;if(e.code==='Space'&&!e.repeat){e.preventDefault();clearHeld();return;}const dir=keyDrive[e.code];if(dir){e.preventDefault();activatePilot();pilot.keys.add(dir);syncPilotHeld();}});
window.addEventListener('keyup',e=>{const dir=keyDrive[e.code];if(dir){pilot.keys.delete(dir);syncPilotHeld();}});
window.addEventListener('blur',clearHeld);
function updatePilotReadouts(){if(!pilotRoot)return;const heading=((pilotRoot.rotation.y*180/Math.PI)%360+360)%360;$('depthReadout').innerHTML=pilot.depth.toFixed(1)+' <small>m</small>';$('headingReadout').innerHTML=String(Math.round(heading)).padStart(3,'0')+' <small>°</small>';$('altitudeReadout').innerHTML=pilotRoot.position.y.toFixed(1)+' <small>m</small>';$('batteryReadout').innerHTML=Math.round(pilot.battery)+' <small>%</small>';$('pitchReadout').innerHTML=(pilotRoot.rotation.x*180/Math.PI).toFixed(1)+' <small>°</small>';$('rollReadout').innerHTML=(pilotRoot.rotation.z*180/Math.PI).toFixed(1)+' <small>°</small>';$('cameraHeading').textContent='HDG '+String(Math.round(heading)).padStart(3,'0')+'°';}
function pilotFrame(now){requestAnimationFrame(pilotFrame);const dt=Math.min(.05,(now-pilot.last)/1000||0);pilot.last=now;if(!pilotRoot)return;let f=(pilot.held.has('forward')?1:0)-(pilot.held.has('reverse')?1:0);let side=(pilot.held.has('strafeRight')?1:0)-(pilot.held.has('strafeLeft')?1:0);let vertical=(pilot.held.has('ascend')?1:0)-(pilot.held.has('descend')?1:0);let yaw=(pilot.held.has('yawRight')?1:0)-(pilot.held.has('yawLeft')?1:0);let pitch=(pilot.held.has('pitchUp')?1:0)-(pilot.held.has('pitchDown')?1:0);let roll=(pilot.held.has('rollRight')?1:0)-(pilot.held.has('rollLeft')?1:0);if(pilot.armed){const speed=(pilot.throttle/100)*1.15;const h=pilotRoot.rotation.y;pilotRoot.position.x+=(Math.sin(h)*f+Math.cos(h)*side)*speed*dt;pilotRoot.position.z+=(Math.cos(h)*f-Math.sin(h)*side)*speed*dt;pilotRoot.position.y+=vertical*speed*.7*dt;pilotRoot.rotation.y+=yaw*1.05*dt;pilotRoot.rotation.x=THREE.MathUtils.clamp(pilotRoot.rotation.x+pitch*.72*dt,-.48,.48);pilotRoot.rotation.z=THREE.MathUtils.clamp(pilotRoot.rotation.z+roll*.72*dt,-.48,.48);pilotRoot.position.x=THREE.MathUtils.clamp(pilotRoot.position.x,-2.45,2.45);pilotRoot.position.z=THREE.MathUtils.clamp(pilotRoot.position.z,-2.25,2.15);pilotRoot.position.y=THREE.MathUtils.clamp(pilotRoot.position.y,-1.25,1.25);pilot.depth=THREE.MathUtils.clamp(12-pilotRoot.position.y*2.4,9,15);const hPower=Math.min(1,Math.abs(f)+Math.abs(side)+Math.abs(yaw));const vPower=Math.min(1,Math.abs(vertical)+Math.abs(pitch)+Math.abs(roll));const mix=[hPower*(1-yaw*.25),hPower*(1+yaw*.25),hPower*(1+yaw*.25),hPower*(1-yaw*.25),vPower*(1+pitch*.22+roll*.22),vPower*(1-pitch*.22-roll*.22)].map(v=>Math.max(0,Math.min(1,v)));mainApp.setDriveMix(mix);mix.forEach((v,i)=>{const lamp=$('thrusterLight'+i);lamp.parentElement.classList.toggle('active',v>.05);$('thrusterOutput'+i).textContent=Math.round(v*pilot.throttle)+'%';});if(f||side||vertical||yaw||pitch||roll)pilot.battery=Math.max(0,pilot.battery-dt*(pilot.throttle/100)*.012);}else{mainApp.setDriveMix([0,0,0,0,0,0]);for(let i=0;i<6;i++){$('thrusterLight'+i).parentElement.classList.remove('active');$('thrusterOutput'+i).textContent='0%';}}if(now-pilot.lastPaint>110){updatePilotReadouts();pilot.lastPaint=now;}}
requestAnimationFrame(pilotFrame);
$('pilotLights').addEventListener('click',()=>{pilot.lights=!pilot.lights;lampsOn=pilot.lights;mainApp?.setLights(pilot.lights);$('pilotLights').textContent='☼ LIGHTS: '+(pilot.lights?'ON':'OFF');$('pilotLights').classList.toggle('active',pilot.lights);$('lightToggle').textContent='☼ LIGHTS: '+(pilot.lights?'ON':'OFF');$('lightToggle').classList.toggle('selected',!pilot.lights);toast(pilot.lights?'Front LEDs switched on':'Front LEDs switched off')});
$('cameraToggle').addEventListener('click',()=>{pilot.camera=!pilot.camera;$('cameraPreview').classList.toggle('hidden-feed',!pilot.camera);$('cameraToggle').textContent='▣ CAMERA: '+(pilot.camera?'ON':'OFF');$('cameraStateText').textContent=pilot.camera?'FRONT CAMERA / SIMULATED FEED ACTIVE':'CAMERA FEED DISABLED';$('cameraDot').className='status-dot'+(pilot.camera?' green':'');toast(pilot.camera?'Simulated camera feed enabled':'Camera feed disabled')});
let sampleCount=0;$('sampleButton').addEventListener('click',()=>{sampleCount++;showSensor(selectedSensor);$('sampleStatus').textContent='SAMPLE #'+String(sampleCount).padStart(2,'0')+' · T '+sensorValues.temp.toFixed(1)+' °C · pH '+sensorValues.ph.toFixed(2)+' · DO '+sensorValues.do.toFixed(1)+' mg/L · TURB '+sensorValues.turb.toFixed(1)+' NTU';$('sampleButton').textContent='✓ SAMPLE CAPTURED';setTimeout(()=>$('sampleButton').textContent='⌁ TAKE WATER SAMPLE',1600);toast('Demo sample #'+sampleCount+' stored in this page session')});

// Selectable sensor instruments: each button opens a dedicated readout and live demo trend.
const sensorConfig={
 temp:{title:'Water temperature',kicker:'CHANNEL 01 / THERMAL',unit:'°C',min:15,max:30,description:'Temperature channel representing the water-temperature probe mounted on the underside sensor rail. The final sensor hardware and calibration method are not yet specified.'},
 ph:{title:'pH level',kicker:'CHANNEL 02 / ACIDITY',unit:'pH',min:6,max:9,description:'pH channel representing the dedicated pH probe. A real implementation would require a selected probe, calibration procedure, temperature compensation where applicable, and validation.'},
 do:{title:'Dissolved oxygen',kicker:'CHANNEL 03 / OXYGEN',unit:'mg/L',min:0,max:12,description:'Dissolved-oxygen channel representing the DO probe. The live-looking trace is synthetic and does not represent a real aquaculture measurement.'},
 turb:{title:'Water turbidity',kicker:'CHANNEL 04 / CLARITY',unit:'NTU',min:0,max:15,description:'Turbidity channel representing the optical water-clarity probe. Actual readings would depend on sensor type, calibration, fouling, and water conditions.'}
};
const sensorValues={temp:22.4,ph:7.80,do:7.1,turb:4.2};
const sensorHistory={temp:[],ph:[],do:[],turb:[]};
let selectedSensor='temp',sensorTick=0;
Object.keys(sensorHistory).forEach(k=>{for(let i=0;i<18;i++)sensorHistory[k].push(sensorValues[k]);});
function sensorPercent(k){const c=sensorConfig[k];return Math.max(0,Math.min(100,(sensorValues[k]-c.min)/(c.max-c.min)*100));}
function updateSensorDetail(){const k=selectedSensor,c=sensorConfig[k],v=sensorValues[k],pct=sensorPercent(k),hist=sensorHistory[k];$('sensorKicker').textContent=c.kicker;$('sensorTitle').textContent=c.title;$('sensorMainValue').textContent=k==='ph'?v.toFixed(2):v.toFixed(1);$('sensorMainUnit').textContent=c.unit;$('sensorPercent').textContent=Math.round(pct)+'% SCALE';$('sensorBandFill').style.width=pct+'%';$('sensorLow').textContent=c.min+' '+c.unit;$('sensorHigh').textContent=c.max+' '+c.unit;$('sensorDescription').textContent=c.description;$('sensorStatus').textContent='ILLUSTRATIVE DISPLAY BAND';$('sensorTrendState').textContent='SYNTHETIC / DEMO';const points=hist.slice(-24).map((val,i)=>{const x=i*520/23;const y=112-(val-c.min)/(c.max-c.min)*92;return [x,y]});const p=points.map(a=>a.map(n=>n.toFixed(1)).join(',')).join(' ');$('sensorTrendLine').setAttribute('points',p);$('sensorTrendFill').setAttribute('d','M'+points[0][0].toFixed(1)+',132 L'+p.replaceAll(' ',',')+' L'+points[points.length-1][0].toFixed(1)+',132 Z');const last=points[points.length-1];$('sensorTrendDot').setAttribute('cx',last[0]);$('sensorTrendDot').setAttribute('cy',last[1]);}
function showSensor(k){if(!sensorConfig[k])return;selectedSensor=k;document.querySelectorAll('.sensor-channel').forEach(b=>b.classList.toggle('active',b.dataset.sensor===k));updateSensorDetail();}
document.querySelectorAll('.sensor-channel').forEach(b=>b.addEventListener('click',()=>showSensor(b.dataset.sensor)));
document.querySelectorAll('[data-quick-sensor]').forEach(b=>b.addEventListener('click',()=>{showSensor(b.dataset.quickSensor);document.querySelectorAll('[data-quick-sensor]').forEach(x=>x.classList.toggle('active',x===b));$('telemetry').scrollIntoView({behavior:'smooth',block:'start'});}));
function updateSensorStream(){sensorTick+=.24;sensorValues.temp=22.4+Math.sin(sensorTick)*.32;sensorValues.ph=7.80+Math.sin(sensorTick*.62)*.07;sensorValues.do=7.1+Math.cos(sensorTick*.73)*.22;sensorValues.turb=4.2+Math.sin(sensorTick*.48)*.5;
 $('tempValue').innerHTML=sensorValues.temp.toFixed(1)+'<em> °C</em>';$('phValue').textContent=sensorValues.ph.toFixed(2);$('doValue').innerHTML=sensorValues.do.toFixed(1)+'<em> mg/L</em>';$('turbValue').innerHTML=sensorValues.turb.toFixed(1)+'<em> NTU</em>';$('quickTemp').textContent=sensorValues.temp.toFixed(1)+' °C';$('quickPh').textContent=sensorValues.ph.toFixed(2);$('quickDo').textContent=sensorValues.do.toFixed(1)+' mg/L';$('quickTurb').textContent=sensorValues.turb.toFixed(1)+' NTU';
 $('tempMeter').style.setProperty('--w',sensorPercent('temp')+'%');$('phMeter').style.setProperty('--w',sensorPercent('ph')+'%');$('doMeter').style.setProperty('--w',sensorPercent('do')+'%');$('turbMeter').style.setProperty('--w',sensorPercent('turb')+'%');
 Object.keys(sensorHistory).forEach(k=>{sensorHistory[k].push(sensorValues[k]);if(sensorHistory[k].length>24)sensorHistory[k].shift();});updateSensorDetail();}
showSensor('temp');updateSensorStream();setInterval(updateSensorStream,1400);

// Mission simulator: illustrative status progression, not a real vehicle controller.
const missionMessages=[
 'DEPLOY — vehicle enters the water; simulated system checks complete.',
 'APPROACH — vehicle moves toward the selected fish-cage inspection zone.',
 'SAMPLE — temperature, pH, dissolved oxygen, and turbidity channels are polled (demo only).',
 'INSPECT — forward camera and LED module perform a visual survey sequence.',
 'REPORT — sample summary and inspection status are prepared for review.'
];
let missionStep=-1,missionInterval=null,missionStart=0;
function setMission(n){missionStep=n;for(let i=0;i<5;i++)$('missionStep'+i).classList.toggle('done',i<=n);$('missionState').textContent=n>=4?'COMPLETE':n<0?'STANDBY':'IN PROGRESS';}
function addLog(message){const d=document.createElement('div');d.className='log-entry';const stamp=missionStart?String(Math.floor((Date.now()-missionStart)/1000)).padStart(2,'0')+'s':'NOTE';const s=document.createElement('span');s.textContent=stamp;d.appendChild(s);d.appendChild(document.createTextNode(message));$('missionLog').prepend(d);while($('missionLog').children.length>7)$('missionLog').lastElementChild.remove();}
$('startMission').addEventListener('click',()=>{if(missionInterval)return;missionStart=Date.now();setMission(-1);$('missionLog').innerHTML='';addLog('SIMULATION STARTED — mission sequence initialized.');$('startMission').textContent='◌ SIMULATION RUNNING';$('startMission').disabled=true;let n=0;missionInterval=setInterval(()=>{setMission(n);addLog(missionMessages[n]);n++;if(n>=5){clearInterval(missionInterval);missionInterval=null;$('startMission').disabled=false;$('startMission').textContent='↻ RUN AGAIN';addLog('SEQUENCE COMPLETE — no real-world measurements collected.')}},1300)});
$('resetMission').addEventListener('click',()=>{if(missionInterval)clearInterval(missionInterval);missionInterval=null;setMission(-1);$('startMission').disabled=false;$('startMission').textContent='▶  START SIMULATION';$('missionLog').innerHTML='<div class="log-entry"><span>00:00</span> SYSTEM READY — awaiting simulation start.</div><div class="log-entry"><span>NOTE</span> All mission events are illustrative software states.</div>';toast('Mission simulation reset')});

