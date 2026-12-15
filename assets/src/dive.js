
import * as THREE from 'three';
const $=id=>document.getElementById(id);
const toast=(msg)=>{ $('missionState').textContent=msg.toUpperCase().slice(0,24); };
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


// ---------------- UNDERWATER ENVIRONMENT ----------------
const viewport=$('viewportWrap'),canvas=$('diveCanvas');
const clamp=THREE.MathUtils.clamp;
// World constants. Scene units are "demo metres": the displayed depth/speed use them directly.
const SURFACE_Y=6.2, DEPTH_SCALE=12/SURFACE_Y, SEABED_Y=-8.6;
const WORLD={xMin:-62,xMax:62,zMin:-48,zMax:92};
// Deterministic pseudo-random + value noise so the seabed is identical on every load.
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rand=mulberry32(20260611),rr=(a,b)=>a+(b-a)*rand();
function hash2(ix,iz){let h=(Math.imul(ix,374761393)+Math.imul(iz,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295}
function vnoise(x,z){const ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);const a=hash2(ix,iz),b=hash2(ix+1,iz),c=hash2(ix,iz+1),d=hash2(ix+1,iz+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,z){return vnoise(x,z)*.5+vnoise(x*2.03+11.7,z*2.03-3.1)*.3+vnoise(x*4.11-5.3,z*4.11+8.9)*.2}
const smooth=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// Seabed height: gentle swells, flat around the launch point and the net pen, rising margins at the edge of the world.
function terrainH(x,z){
  let h=(fbm(x*.04,z*.04)-.5)*5.4+(fbm(x*.17+9,z*.17-4)-.5)*.9;
  const flat=Math.min(smooth(Math.hypot(x,z-24),15,32),smooth(Math.hypot(x,z),7,20));
  h*=flat;
  const edge=Math.max(Math.abs(x)-52,z-78,-38-z,0);
  return SEABED_Y+h+edge*edge*.045;
}
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const scene=new THREE.Scene();
const FOG_SHALLOW=new THREE.Color(0x0b5470),FOG_DEEP=new THREE.Color(0x041c2b);
scene.background=FOG_SHALLOW.clone();scene.fog=new THREE.FogExp2(0x063047,.0125);
const hemi=new THREE.HemisphereLight(0x98e8ff,0x03111d,1.35);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xb9f4ff,2.0);sun.position.set(-8,18,-3);scene.add(sun);
const fill=new THREE.DirectionalLight(0x26b5d0,1.05);fill.position.set(9,2,15);scene.add(fill);
const waterGlow=new THREE.PointLight(0x1b96c0,42,58);waterGlow.position.set(0,11,20);scene.add(waterGlow);
// Broad, subtle light shafts from the surface.
for(let i=0;i<5;i++){const beam=new THREE.Mesh(new THREE.ConeGeometry(2.2+i*.3,18,24,1,true),new THREE.MeshBasicMaterial({color:0x75e7f0,transparent:true,opacity:.025,depthWrite:false,side:THREE.DoubleSide}));beam.position.set(-10+i*5,8,12+i*7);beam.rotation.z=(i-2)*-.12;scene.add(beam)}
// Water surface seen from below: a bright ceiling that gives the pilot a depth reference.
const surfaceMat=new THREE.MeshBasicMaterial({color:0x3ac3dc,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false});
const surfaceMesh=new THREE.Mesh(new THREE.PlaneGeometry(420,420),surfaceMat);surfaceMesh.rotation.x=-Math.PI/2;surfaceMesh.position.set(0,SURFACE_Y,25);scene.add(surfaceMesh);
// Displaced seabed with vertex colours (sand patches / dark silt) and animated caustic light.
const causticUniform={value:0};
{
  const g=new THREE.PlaneGeometry(240,240,190,190);g.rotateX(-Math.PI/2);g.translate(0,0,25);
  const p=g.attributes.position,col=new Float32Array(p.count*3),sand=new THREE.Color(0x3f7a78),silt=new THREE.Color(0x173844),moss=new THREE.Color(0x2a5e52),c=new THREE.Color();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),h=terrainH(x,z);p.setY(i,h);
    const n=fbm(x*.07+40,z*.07-17),m=fbm(x*.23,z*.23+5);
    c.copy(silt).lerp(sand,smooth(n,.38,.7)).lerp(moss,smooth(m,.55,.8)*.45).multiplyScalar(.82+.3*m);
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;
  }
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0});
  mat.onBeforeCompile=sh=>{
    sh.uniforms.uTime=causticUniform;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWPos;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWPos=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWPos;uniform float uTime;\nfloat caus(vec2 p){float t=uTime*.45;vec2 q=p;q+=vec2(sin(q.y*1.7+t),cos(q.x*1.5-t));float v=sin(q.x*2.6+t)*sin(q.y*2.3-t*1.2)+sin((q.x+q.y)*1.9+t*.7)*.6;return pow(clamp(v*.45+.5,0.,1.),5.);}')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.10,.34,.38)*caus(vWPos.xz*.6)*.2;');
  };
  const terrain=new THREE.Mesh(g,mat);terrain.receiveShadow=false;scene.add(terrain);
}

// Aquaculture net pen ahead of the ROV: circular floating cage, ring rails and suspended net lines.
const pen=new THREE.Group();pen.position.set(0,0,24);scene.add(pen);
const netLine=new THREE.MeshBasicMaterial({color:0x5cb8c6,transparent:true,opacity:.22});
const railMat=new THREE.MeshStandardMaterial({color:0x2b8090,metalness:.45,roughness:.42});
const radius=10.7;
for(const y of [-7.2,-5,-2.8,-.6,1.6,3.8,5.8]){const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,y>4?.055:.022,6,128),y>4?railMat:netLine);ring.rotation.x=Math.PI/2;ring.position.y=y;pen.add(ring)}
for(let i=0;i<44;i++){const a=i*Math.PI*2/44,x=Math.cos(a)*radius,z=Math.sin(a)*radius;const line=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,13,5),netLine);line.position.set(x,-.65,z);pen.add(line);}
for(let y=-6.5;y<=5.5;y+=.55){const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.006,4,128),netLine);ring.rotation.x=Math.PI/2;ring.position.y=y;pen.add(ring)}
for(let i=0;i<8;i++){const a=i*Math.PI/4;const buoy=new THREE.Mesh(new THREE.SphereGeometry(.31,18,12),new THREE.MeshStandardMaterial({color:i%2?0x1aa3aa:0x1d7185,roughness:.45,metalness:.1,emissive:0x052b3a,emissiveIntensity:.7}));buoy.position.set(Math.cos(a)*radius,6.0,Math.sin(a)*radius);pen.add(buoy)}
// Mooring ropes continue down from the outer cage.
for(let i=0;i<8;i++){const a=i*Math.PI/4;const rope=new THREE.Mesh(new THREE.CylinderGeometry(.018,.025,12,6),new THREE.MeshStandardMaterial({color:0x1d4958,roughness:.9}));rope.position.set(Math.cos(a)*radius*.96,-2.0,Math.sin(a)*radius*.96);pen.add(rope)}
// Reinforced mooring anchors, chain links and numbered service markers around the pen.
for(let i=0;i<8;i++){const a=i*Math.PI/4,ax=Math.cos(a)*12.4,az=24+Math.sin(a)*12.4;const block=new THREE.Mesh(new THREE.BoxGeometry(.95,.48,.82),new THREE.MeshStandardMaterial({color:0x405d64,roughness:.94}));block.position.set(ax,-8.36,az);block.rotation.y=a;scene.add(block);const eye=new THREE.Mesh(new THREE.TorusGeometry(.13,.025,7,20),new THREE.MeshStandardMaterial({color:0x8aaeb5,metalness:.65,roughness:.4}));eye.position.set(ax,-8.09,az);eye.rotation.x=Math.PI/2;scene.add(eye);const tether=new THREE.Mesh(new THREE.CylinderGeometry(.018,.024,6.5,6),new THREE.MeshStandardMaterial({color:0x54717a,roughness:.86}));tether.position.set(ax*.93,-4.8,24+(az-24)*.93);tether.rotation.z=-Math.atan2(ax*.07,6.5);scene.add(tether);}
// Orange inspection tags on alternating net supports make the perimeter easier to read.
for(let i=0;i<8;i++){const a=i*Math.PI/4,tag=new THREE.Mesh(new THREE.BoxGeometry(.2,.42,.08),new THREE.MeshStandardMaterial({color:0xf0a65c,roughness:.5,emissive:0x4b2108,emissiveIntensity:.35}));tag.position.set(Math.cos(a)*radius,4.9,Math.sin(a)*radius+24);tag.rotation.y=a;pen.add(tag);}
// Fish collection is declared before any schools are populated (avoids a module startup error).
const fish=[];
function makeFish(color){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(.20,16,12),new THREE.MeshStandardMaterial({color,metalness:.08,roughness:.52}));body.scale.set(1.55,.62,.55);g.add(body);const tail=new THREE.Mesh(new THREE.ConeGeometry(.12,.25,3),new THREE.MeshStandardMaterial({color:0x7ec6c9,roughness:.65}));tail.rotation.z=-Math.PI/2;tail.position.x=-.31;g.add(tail);const eye=new THREE.Mesh(new THREE.SphereGeometry(.025,8,8),new THREE.MeshBasicMaterial({color:0x05151c}));eye.position.set(.19,.04,.075);g.add(eye);return g}
// A clear school close to the outer net wall.
for(let i=0;i<20;i++){const f=makeFish([0x9bc8ca,0xb2c5b5,0x83aebb][i%3]);f.scale.setScalar(.55+Math.random()*.25);const a=Math.random()*Math.PI*2,r=7.5+Math.random()*3.5,y=-5+Math.random()*8,z=19+Math.random()*12;f.position.set(Math.cos(a)*r,y,z);scene.add(f);fish.push({mesh:f,a,r,y,z,phase:Math.random()*6.28,speed:.35+Math.random()*.42})}
// A second school circulates within the fish-farm enclosure.
for(let i=0;i<34;i++){const f=makeFish([0xb4c9ba,0xc9b48c,0x85bfc4,0x9eb9cc][i%4]);const a=Math.random()*Math.PI*2,r=2.8+Math.random()*6.5;f.position.set(Math.cos(a)*r,-3.8+Math.random()*7,13+Math.random()*18);f.rotation.y=Math.random()*Math.PI*2;scene.add(f);fish.push({mesh:f,a,r,y:f.position.y,z:f.position.z,phase:Math.random()*6.28,speed:.25+Math.random()*.38})}
// ---- Rocks, kelp and survey markers (instanced: a few draw calls for hundreds of objects) ----
const colliders=[]; // bounding spheres of the large boulders: the ROV and chase camera cannot pass through them
const avoidZone=(x,z)=>Math.hypot(x,z-24)<13.5||Math.hypot(x,z)<5.5; // keep the pen interior and launch point clear
function makeRockGeo(seed){
  const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const n=vnoise(x*1.9+seed,y*1.9+z*1.3+seed*.7)*.55+vnoise(x*4.3-seed,z*4.3+y*3.1)*.25;
    const s=.62+n;x*=s;y*=s;z*=s;if(y<-.25)y=-.25+(y+.25)*.35;
    p.setXYZ(i,x,y,z);
  }
  g.computeVertexNormals();return g;
}
const rockMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.96,metalness:.02,flatShading:true});
const rockTints=[0x314d53,0x3d5a5d,0x465e5b,0x263f49,0x53645e,0x40565c].map(c=>new THREE.Color(c));
function scatterRocks(geo,count,sizeMin,sizeMax,opts={}){
  const mesh=new THREE.InstancedMesh(geo,rockMat,count),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),s=new THREE.Vector3(),pos=new THREE.Vector3(),c=new THREE.Color();
  let placed=0,guard=0;
  while(placed<count&&guard++<count*40){
    const x=rr(-54,54),z=rr(-40,84);
    if(avoidZone(x,z))continue;
    const size=rr(sizeMin,sizeMax),sy=size*rr(.45,.95),sink=size*.25;
    pos.set(x,terrainH(x,z)+sy*.35-sink*.2,z);
    e.set((rand()-.5)*.3,rand()*Math.PI*2,(rand()-.5)*.3);q.setFromEuler(e);s.set(size*rr(.8,1.4),sy,size*rr(.8,1.3));
    m.compose(pos,q,s);mesh.setMatrixAt(placed,m);
    c.copy(rockTints[Math.floor(rand()*rockTints.length)]).multiplyScalar(.85+rand()*.35);mesh.setColorAt(placed,c);
    if(opts.collide&&size>=opts.collide)colliders.push({x:pos.x,y:pos.y+sy*.2,z:pos.z,r:Math.max(s.x,s.z)*.78});
    placed++;
  }
  mesh.count=placed;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.frustumCulled=false;scene.add(mesh);return mesh;
}
scatterRocks(makeRockGeo(3.1),34,1.6,3.0,{collide:1.6});   // large boulders (solid)
scatterRocks(makeRockGeo(7.7),150,.6,1.4,{collide:1.15});  // mid-size rocks (the bigger ones are solid)
scatterRocks(makeRockGeo(12.4),420,.15,.55);               // loose stones and gravel
// A few unmistakable reef boulders flank the approach to the pen so there is always something to steer by.
for(const [x,z,size] of [[-10,8,2.1],[10,12,1.9],[-13,22,2.5],[13,29,2.2],[-8,39,1.7],[9,43,2.3]]){
  const b=new THREE.Mesh(makeRockGeo(x+z),rockMat.clone());b.material.color.set(rockTints[1]);
  b.scale.set(size*1.35,size*.9,size*1.05);b.position.set(x,terrainH(x,z)+size*.3,z);b.rotation.y=.7;scene.add(b);
  colliders.push({x,y:b.position.y+size*.15,z,r:size*1.05});
}
// Kelp: swaying ribbons, instanced, planted on the actual terrain height.
const kelpUniform={value:0};
{
  const kg=new THREE.PlaneGeometry(.3,1,1,6);kg.translate(0,.5,0);
  const kp=kg.attributes.position;for(let i=0;i<kp.count;i++){const y=kp.getY(i);kp.setX(i,kp.getX(i)*(1-y*.75))}
  const kmat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,side:THREE.DoubleSide});
  kmat.onBeforeCompile=sh=>{sh.uniforms.uKT=kelpUniform;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uKT;').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat sw=sin(uKT*1.15+instanceMatrix[3].x*.7+instanceMatrix[3].z*.55+position.y*1.6)*.16*position.y;transformed.x+=sw;transformed.z+=sw*.6;')};
  const N=720,kelp=new THREE.InstancedMesh(kg,kmat,N),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),s=new THREE.Vector3(),pos=new THREE.Vector3(),c=new THREE.Color();
  const greens=[0x245f56,0x31745f,0x3d806b,0x2a6b4a].map(v=>new THREE.Color(v));
  let n=0;
  for(let cl=0;cl<46&&n<N;cl++){
    let cx,cz,tries=0;do{cx=rr(-52,52);cz=rr(-38,82);tries++}while((avoidZone(cx,cz)||Math.hypot(cx,cz-24)<15)&&tries<30);
    const blades=Math.min(N-n,10+Math.floor(rand()*10));
    for(let b=0;b<blades;b++){
      const x=cx+rr(-1.6,1.6),z=cz+rr(-1.6,1.6),h=rr(.9,3.1);
      pos.set(x,terrainH(x,z)-.05,z);e.set((rand()-.5)*.25,rand()*Math.PI,(rand()-.5)*.25);q.setFromEuler(e);s.set(rr(.7,1.3),h,1);
      m.compose(pos,q,s);kelp.setMatrixAt(n,m);c.copy(greens[Math.floor(rand()*greens.length)]).multiplyScalar(.8+rand()*.35);kelp.setColorAt(n,c);n++;
    }
  }
  kelp.count=n;kelp.instanceMatrix.needsUpdate=true;kelp.instanceColor.needsUpdate=true;kelp.frustumCulled=false;scene.add(kelp);
}
// Survey stakes with orange caps: simple fixed references for judging distance and speed.
{
  const poleMat=new THREE.MeshStandardMaterial({color:0x8fb0b6,metalness:.5,roughness:.5}),capMat=new THREE.MeshStandardMaterial({color:0xf0a65c,roughness:.5,emissive:0x5b2a08,emissiveIntensity:.5});
  for(const [x,z] of [[-8,-6],[8,-6],[-14,6],[14,6],[-20,18],[20,18],[-22,34],[22,34],[-12,48],[12,48],[0,60],[-30,0],[30,0],[-30,40],[30,40],[0,-18]]){
    const hgt=rr(3.2,5.2),y0=terrainH(x,z);
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,hgt,8),poleMat);pole.position.set(x,y0+hgt/2,z);scene.add(pole);
    const cap=new THREE.Mesh(new THREE.SphereGeometry(.2,12,8),capMat);cap.position.set(x,y0+hgt+.1,z);scene.add(cap);
  }
}

// ---- Marine snow: wraps around the vehicle so the water is never empty, wherever it flies ----
const PN=900,PB=26,pPos=new Float32Array(PN*3),pBase=new Float32Array(PN*3),pSpd=new Float32Array(PN);
for(let i=0;i<PN;i++){pBase[i*3]=rand()*PB*2;pBase[i*3+1]=rand()*(SURFACE_Y-SEABED_Y-1);pBase[i*3+2]=rand()*PB*2;pSpd[i]=.08+rand()*.25}
const particleGeo=new THREE.BufferGeometry();particleGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
const particleCloud=new THREE.Points(particleGeo,new THREE.PointsMaterial({color:0xb5f5fa,size:.06,transparent:true,opacity:.56,depthWrite:false}));particleCloud.frustumCulled=false;scene.add(particleCloud);
function updateParticles(t,c){
  const span=SURFACE_Y-SEABED_Y-1,P=PB*2;
  for(let i=0;i<PN;i++){
    pPos[i*3]=c.x+((((pBase[i*3]-c.x)%P)+P)%P-PB);
    pPos[i*3+1]=SEABED_Y+1+(((pBase[i*3+1]+t*pSpd[i])%span)+span)%span;
    pPos[i*3+2]=c.z+((((pBase[i*3+2]-c.z)%P)+P)%P-PB);
  }
  particleGeo.attributes.position.needsUpdate=true;
}

// Vehicle assembled from the same detailed model used in the main engineering page.
const root=new THREE.Group();scene.add(root);root.position.set(0,0,0);
const parts=Array.from({length:6},()=>new THREE.Group());parts.forEach(p=>root.add(p));buildAquaGuard(parts);
const rotorGroups=[];parts[1].traverse(o=>{if(o.userData.rotor)rotorGroups.push(o)});
const lamps=[];parts[2].traverse(o=>{if(o.isPointLight||o.userData.lamp)lamps.push(o)});
// Extra forward illumination originating at the twin LED positions.
const forwardLamps=[];for(const x of [-.39,.39]){const l=new THREE.PointLight(0x9ef7ff,4.5,14,1.8);l.position.set(x,.07,1.88);root.add(l);forwardLamps.push(l)}
// Camera mounted behind the vehicle's front lens, looking in the +Z direction.
const fpCamera=new THREE.PerspectiveCamera(82,1,.06,150);fpCamera.position.set(0,.04,1.86);fpCamera.rotation.y=Math.PI;root.add(fpCamera);
const chaseCamera=new THREE.PerspectiveCamera(58,1,.1,180);chaseCamera.position.set(0,4,-8);chaseCamera.lookAt(root.position);
// =====================================================================================
//  6-DOF ROV FLIGHT MODEL
//  Frame: local +Z = nose (forward), +Y = up, local +X = vehicle LEFT (so vehicle right = -X).
//  Orientation is one quaternion; yaw, pitch and roll are applied about the vehicle's OWN axes,
//  and forward thrust is the local +Z axis rotated by that quaternion. Pitch the nose down and
//  press Z: the vehicle travels along its nose, i.e. diagonally downward.
// =====================================================================================
const V_MAX=4.6;                                     // scene units / s at 100 % throttle
const RATE={yaw:Math.PI*.42,pitch:Math.PI*.34,roll:Math.PI*.55}; // rad/s at full command
const TAU_VEL=.38,TAU_ROT=.13;                       // response time constants (s): ROV-like inertia
const PITCH_LIMIT=THREE.MathUtils.degToRad(80);      // keeps the nose from flipping past vertical
const HULL={x:1.25,y:.85,z:1.85},HULL_R=1.7;         // collision box (seabed / surface) and sphere (boulders)
const AX=new THREE.Vector3(1,0,0),AY=new THREE.Vector3(0,1,0),AZ=new THREE.Vector3(0,0,1);
const qa=new THREE.Quaternion(),q0=new THREE.Quaternion(),qLevel=new THREE.Quaternion(),qInv=new THREE.Quaternion(),qGuide=new THREE.Quaternion();
const fwd=new THREE.Vector3(0,0,1),tmpV=new THREE.Vector3(),tgtVel=new THREE.Vector3(),locVel=new THREE.Vector3(),vel=new THREE.Vector3(),guideObj=new THREE.Object3D();
const angVel={yaw:0,pitch:0,roll:0};
const cmd={surge:0,wx:0,wy:0,yaw:0,pitch:0,roll:0};
const mouse={yaw:0,pitch:0,inside:false,x:0,y:0,anchor:null};   // mouse.yaw/pitch are the processed, dead-zoned axes in -1..1
let wheelRoll=0,brakeUntil=0,levelUntil=0,contact=false;

// ---------- chase camera: follows the heading, stays level so the vehicle's pitch and roll are visible ----------
const chaseDir=new THREE.Vector3(0,0,1),chaseWant=new THREE.Vector3(),chaseLook=new THREE.Vector3();
chaseCamera.position.set(0,3.4,-9);
function pushOutOfBoulders(p,radius){for(const c of colliders){const dx=p.x-c.x,dy=p.y-c.y,dz=p.z-c.z,min=c.r+radius,d2=dx*dx+dy*dy+dz*dz;if(d2<min*min){const d=Math.sqrt(d2)||1e-3,k=min/d;p.set(c.x+dx*k,c.y+dy*k,c.z+dz*k)}}}
function updateChaseCamera(dt){
  chaseWant.set(fwd.x,0,fwd.z);
  if(chaseWant.lengthSq()>1e-3)chaseDir.lerp(chaseWant.normalize(),1-Math.exp(-dt*3)).normalize();
  const want=tmpV.copy(root.position).addScaledVector(chaseDir,-9.2);want.y+=3.3-fwd.y*2.4;
  want.y=clamp(Math.max(want.y,terrainH(want.x,want.z)+.7),-1e9,SURFACE_Y-.5);   // never inside the seabed or above the surface
  pushOutOfBoulders(want,.8);
  chaseCamera.position.lerp(want,1-Math.exp(-dt*5));
  chaseCamera.position.y=Math.max(chaseCamera.position.y,terrainH(chaseCamera.position.x,chaseCamera.position.z)+.5);
  chaseLook.copy(root.position).addScaledVector(chaseDir,1.2);chaseLook.y+=.2;chaseCamera.lookAt(chaseLook);
}

// ---------- state & input plumbing ----------
let viewMode='pilot',lightsOn=true,cameraOn=true,armed=false,estop=false,throttle=40,battery=96,depth=12,last=performance.now(),lastUi=0,lastHud=0,speedNow=0,sampleNo=0,activeWaypoint=null,netSectors=0;
const latched=new Set(),kbd=new Set(),held=new Set();
const KEYS={z:'forward',s:'reverse',q:'rollLeft',d:'rollRight',ArrowLeft:'worldLeft',ArrowRight:'worldRight',ArrowUp:'worldUp',ArrowDown:'worldDown',r:'level'};
const driveButtons=[...document.querySelectorAll('[data-act]')];
const modalOpen=()=>$('sensorModal').classList.contains('open');
function syncHeld(){held.clear();latched.forEach(a=>held.add(a));kbd.forEach(a=>held.add(a));driveButtons.forEach(b=>{b.classList.toggle('held',held.has(b.dataset.act));b.setAttribute('aria-pressed',String(latched.has(b.dataset.act)))})}
function setHint(text,live){const h=$('mouseHint');h.querySelector('span.txt').textContent=text;h.classList.toggle('mouse-axis-live',!!live)}
const HINT_DEFAULT='MOUSE: ←→ YAW · ↑↓ PITCH · WHEEL ROLL · L-CLICK +5% · R-CLICK −5%';
function clearMouse(){mouse.yaw=0;mouse.pitch=0;mouse.inside=false;viewport.classList.remove('steering');if(!mouse.anchor)setHint(HINT_DEFAULT,false)}
function clearCommands(){latched.clear();kbd.clear();syncHeld();wheelRoll=0;levelUntil=0;mouse.yaw=0;mouse.pitch=0;viewport.classList.remove('steering')}
function setArmed(next,message=true){
  if(next)estop=false;
  armed=next;if(!armed)clearCommands();
  $('pilotState').textContent=estop?'EMERGENCY STOP':armed?'PROPULSION ARMED':'PROPULSION DISARMED';$('pilotState').classList.toggle('armed',armed);
  $('armedText').textContent=estop?'E-STOP / PRESS ARM':armed?'LIVE / ARMED':'SAFE / DISARMED';$('armBtn').textContent=armed?'✓ DISARM':'⚡ ARM';$('armBtn').classList.toggle('active',armed);
  if(message)toast(armed?'PROPULSION ARMED':'SAFE STATE');
}
function autoArm(){if(armed)return true;if(estop){toast('E-STOP · PRESS ARM');return false}setArmed(true,false);return true}
// Space: clear every movement command (keys, latched buttons, wheel roll, mouse) and brake to a halt.
function emergencyStop(){
  clearCommands();cancelWaypoint('MANUAL PILOT');brakeUntil=performance.now()+900;
  mouse.anchor={x:mouse.x,y:mouse.y};setHint('COMMANDS CLEARED · MOVE THE MOUSE TO RESUME',false);toast('COMMANDS CLEARED');
}

// ---------- throttle (mouse buttons, slider, +/- buttons) ----------
function syncThrottleUI(){
  $('throttle').value=throttle;$('throttleLabel').textContent=throttle+'%';$('hudThrottle').textContent=throttle+'%';$('throttleValue').textContent=throttle;
  $('thrPct').textContent=throttle;$('thrFill').style.height=throttle+'%';const lim=(throttle/100*V_MAX).toFixed(1);$('thrSpeed').textContent=lim;$('cmdValue').textContent=lim;
}
function setThrottle(v){const n=clamp(Math.round(v/5)*5,0,100);const changed=n!==throttle;throttle=n;syncThrottleUI();const g=$('throttleGauge');g.classList.remove('flash');void g.offsetWidth;g.classList.add('flash');return changed}
$('throttle').addEventListener('input',e=>{setThrottle(Number(e.target.value))});
$('throttle').addEventListener('change',e=>e.target.blur());
$('thrUp').addEventListener('click',e=>{setThrottle(throttle+5);e.currentTarget.blur()});
$('thrDown').addEventListener('click',e=>{setThrottle(throttle-5);e.currentTarget.blur()});
syncThrottleUI();

// ---------- on-screen buttons: tap to latch, tap again to release ----------
driveButtons.forEach(btn=>{btn.setAttribute('aria-pressed','false');btn.addEventListener('click',e=>{e.preventDefault();const a=btn.dataset.act;cancelWaypoint('MANUAL PILOT');if(!autoArm()){btn.blur();return}if(latched.has(a))latched.delete(a);else latched.add(a);syncHeld();$('missionState').textContent=latched.has(a)?('MANUAL / '+a.toUpperCase()).slice(0,24):'INPUT RELEASED';btn.blur()})});

// ---------- mouse: position inside the view = attitude rate (no click, no pointer lock) ----------
// Cursor offset from the centre ring gives yaw (left/right) and pitch (up/down). The ring in the view is the neutral dead zone.
const DEADZONE_PX=36;
const shape=(v,dz,sat)=>{const a=Math.abs(v);if(a<=dz||sat<=dz)return 0;return Math.sign(v)*Math.pow(Math.min(1,(a-dz)/(sat-dz)),1.35)};
function updateMouse(e){
  if(e.pointerType&&e.pointerType!=='mouse')return;
  mouse.x=e.clientX;mouse.y=e.clientY;mouse.inside=true;
  if(mouse.anchor){ // after Space: stay neutral until the pointer has actually moved
    if(Math.hypot(e.clientX-mouse.anchor.x,e.clientY-mouse.anchor.y)<10)return;
    mouse.anchor=null;setHint(HINT_DEFAULT,false);
  }
  const r=viewport.getBoundingClientRect();if(!r.width||!r.height)return;
  const dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
  mouse.yaw=shape(dx,DEADZONE_PX,r.width*.4);          // right of centre -> turn right
  mouse.pitch=shape(dy,DEADZONE_PX,r.height*.4);      // above centre -> nose DOWN
  const active=mouse.yaw!==0||mouse.pitch!==0;
  viewport.classList.toggle('steering',active);$('mouseHint').classList.toggle('mouse-axis-live',active);
  if(active){if(!armed&&!estop)setArmed(true,false);else if(estop)toast('E-STOP · PRESS ARM');if(activeWaypoint&&armed)cancelWaypoint('MANUAL PILOT')}
}
viewport.style.touchAction='none';
viewport.addEventListener('pointermove',updateMouse);
viewport.addEventListener('pointerleave',clearMouse);
viewport.addEventListener('pointercancel',clearMouse);
// Mouse buttons set the throttle: left +5 points, right -5 points. They never steer or move the vehicle.
viewport.addEventListener('pointerdown',e=>{
  if(e.pointerType&&e.pointerType!=='mouse')return;
  if(e.button!==0&&e.button!==2)return;
  e.preventDefault();
  if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
  setThrottle(throttle+(e.button===0?5:-5));
});
viewport.addEventListener('contextmenu',e=>e.preventDefault());           // no browser menu over the simulator
viewport.addEventListener('auxclick',e=>e.preventDefault());
viewport.addEventListener('dragstart',e=>e.preventDefault());
// Wheel = roll about the nose axis. Wheel down rolls right (clockwise from the pilot's seat), wheel up rolls left.
viewport.addEventListener('wheel',e=>{
  e.preventDefault();
  let d=e.deltaY;if(e.deltaMode===1)d*=33;else if(e.deltaMode===2)d*=viewport.clientHeight;
  if(!d)return;
  if(!autoArm())return;
  wheelRoll=clamp(wheelRoll+clamp(d/100,-1.5,1.5)*.55,-1,1);
},{passive:false});

// ---------- keyboard ----------
const typing=t=>t instanceof HTMLElement&&!!t.closest('textarea,select,[contenteditable="true"],input:not([type="range"])');
const keyName=e=>e.key&&e.key.length===1?e.key.toLowerCase():e.key;
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||typing(e.target))return;
  if(e.code==='Space'||e.key===' '){e.preventDefault();if(!e.repeat)emergencyStop();return}
  if(e.key==='Escape'&&modalOpen()){$('sensorModal').classList.remove('open');return}
  const a=KEYS[keyName(e)];if(!a)return;
  e.preventDefault();                                   // arrows must not scroll the page
  if(modalOpen()||e.repeat)return;
  cancelWaypoint('MANUAL PILOT');if(!autoArm())return;
  kbd.add(a);syncHeld();
});
window.addEventListener('keyup',e=>{
  if(e.code==='Space'||e.key===' '){e.preventDefault();return}
  const a=KEYS[keyName(e)];if(a){e.preventDefault();kbd.delete(a);syncHeld()}
});
// Never leave a control stuck when focus is lost.
const releaseAll=()=>{clearCommands();clearMouse()};
window.addEventListener('blur',releaseAll);document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll()});

// ---------- buttons ----------
$('armBtn').addEventListener('click',e=>{if(armed)cancelWaypoint('SAFE / DISARMED');setArmed(!armed);e.currentTarget.blur()});
$('stopBtn').addEventListener('click',e=>{emergencyStop();e.currentTarget.blur()});
$('estopBtn').addEventListener('click',e=>{cancelWaypoint('EMERGENCY STOP');estop=true;setArmed(false,false);vel.multiplyScalar(.2);brakeUntil=performance.now()+900;toast('EMERGENCY STOP ENGAGED');e.currentTarget.blur()});
$('levelBtn').addEventListener('click',e=>{if(!autoArm()){e.currentTarget.blur();return}cancelWaypoint('MANUAL PILOT');levelUntil=performance.now()+1600;toast('LEVELLING ATTITUDE');e.currentTarget.blur()});
$('resetBtn').addEventListener('click',e=>{root.position.set(0,0,0);root.quaternion.identity();vel.set(0,0,0);angVel.yaw=angVel.pitch=angVel.roll=0;chaseDir.set(0,0,1);chaseCamera.position.set(0,3.4,-9);clearCommands();cancelWaypoint('MANUAL PILOT');speedNow=0;toast('ROV POSITION RESET');e.currentTarget.blur()});

// ---------- waypoint guidance (assisted travel: slews the nose onto the target and flies there; any manual input cancels it) ----------
const waypointDefs={entrance:{label:'WP-01 / PEN APPROACH',pos:new THREE.Vector3(0,0,13)},edge:{label:'WP-02 / NET PERIMETER',pos:new THREE.Vector3(7,-1.8,23)},lower:{label:'WP-03 / LOWER RING',pos:new THREE.Vector3(0,-4.8,27)},home:{label:'WP-H / HOME',pos:new THREE.Vector3(0,0,0)}};
function cancelWaypoint(label='MANUAL PILOT'){activeWaypoint=null;$('waypointState').textContent=label;$('waypointTargetText').textContent='NO GUIDANCE TARGET';$('waypointPercent').textContent='0%';$('waypointProgress').style.width='0%';document.querySelectorAll('[data-waypoint]').forEach(b=>b.classList.remove('active'))}
function selectWaypoint(key){const w=waypointDefs[key];clearCommands();if(!autoArm())return;activeWaypoint={label:w.label,pos:w.pos.clone(),startDistance:root.position.distanceTo(w.pos)};$('waypointState').textContent='ASSISTED TRAVEL';$('waypointTargetText').textContent=w.label;$('waypointPercent').textContent='0%';$('waypointProgress').style.width='0%';document.querySelectorAll('[data-waypoint]').forEach(b=>b.classList.toggle('active',b.dataset.waypoint===key));$('waypointHelp').textContent='Guidance active. Press any movement key, wheel-roll, steer with the mouse, or press SPACE / STOP to take back control.';toast('GUIDANCE / '+key.toUpperCase())}
document.querySelectorAll('[data-waypoint]').forEach(b=>b.addEventListener('click',()=>selectWaypoint(b.dataset.waypoint)));
// ---------- unchanged station features: lights, camera, view switch, net survey, full screen ----------
$('lightsBtn').addEventListener('click',()=>{lightsOn=!lightsOn;lamps.forEach(l=>l.visible=lightsOn);forwardLamps.forEach(l=>l.visible=lightsOn);$('lightsBtn').textContent='☼ LIGHTS / '+(lightsOn?'ON':'OFF');$('lightStatus').textContent='LEDs '+(lightsOn?'ON':'OFF')});
$('cameraBtn').addEventListener('click',()=>{cameraOn=!cameraOn;$('cameraOff').classList.toggle('show',!cameraOn);$('cameraBtn').textContent='▣ CAMERA / '+(cameraOn?'ON':'OFF')});
$('viewBtn').addEventListener('click',()=>{viewMode=viewMode==='pilot'?'chase':'pilot';$('viewModeText').textContent=viewMode==='pilot'?'PILOT CAMERA':'CHASE CAMERA';$('viewLabel').textContent=viewMode==='pilot'?'FORWARD CAMERA / LIVE SIMULATION':'EXTERNAL FOLLOW / VEHICLE VIEW';$('pipTitle').textContent=viewMode==='pilot'?'CHASE CAM / ROV-01':'CAM-01 / FORWARD OPTICS'});
$('inspectSegmentBtn').addEventListener('click',()=>{netSectors=Math.min(8,netSectors+1);$('netSurveyState').textContent=netSectors+' / 8 SECTORS';$('netSurveyPercent').textContent=Math.round(netSectors/8*100)+'%';$('netSurveyProgress').style.width=(netSectors/8*100)+'%';$('netSurveyLog').textContent=netSectors===8?'Perimeter survey complete: all eight sectors logged in this demo.':'Sector '+String(netSectors).padStart(2,'0')+' / 08 logged · '+new Date().toLocaleTimeString();$('missionState').textContent='NET SECTOR LOGGED';toast('INSPECTION NOTE SAVED')});
$('fullscreenBtn').addEventListener('click',async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch(e){toast('FULL SCREEN NOT AVAILABLE IN THIS BROWSER')}});
// ---------- sensors and educational guides (unchanged) ----------
// Demonstration sensor channels with gentle, plausible-looking synthetic variation.
const sensorInfo={
 temp:{title:'Water temperature',kicker:'CHANNEL 01 / THERMAL',unit:'°C',min:10,max:32,measure:'The temperature of the surrounding water at the probe. Temperature influences fish metabolism and growth, and it also affects how much oxygen water can hold.',how:'Select TEMPERATURE to open this channel. In a real vehicle, place a waterproof temperature probe in freely moving water, allow it to stabilise, and log the reading with depth and time. Compare repeat readings at the same locations.',interpret:'22.4 °C is the current illustrative value. There is no single correct temperature for every fish: compare it with the target range for the farmed species and life stage. Sudden changes can matter even when a value is normally acceptable.',action:'Check for rapid shifts and differences between surface and deeper water. Confirm unusual readings with a calibrated handheld instrument before changing farm operations.',desc:'Temperature context: species, life stage, salinity and acclimation all affect the suitable range. The demo value is not a measurement from a real probe.'},
 ph:{title:'Water pH',kicker:'CHANNEL 02 / CHEMISTRY',unit:'pH',min:4,max:10,measure:'pH describes how acidic or alkaline water is. The scale is logarithmic: 7 is neutral, below 7 is acidic, and above 7 is alkaline. A one-unit shift represents a tenfold change in hydrogen-ion activity.',how:'Choose the pH channel and read the live demo value. In a real AquaGuard build, use a waterproof pH electrode, calibrate it with certified buffer solutions following the probe maker’s instructions, rinse between samples, let the value stabilise, and record the depth and time.',interpret:'The example value 7.80 is mildly alkaline. Do not treat one number as automatically safe or unsafe: compare it with the target for the actual species and system. pH can change through the day as photosynthesis and respiration alter dissolved carbon dioxide.',action:'If pH is outside the farm’s target band or changes quickly, repeat the measurement with a calibrated meter, sample another depth or time, and log the trend. Ask the farm operator to review it; do not dose chemicals based on one unconfirmed reading.',desc:'pH is most useful as a repeated trend. The species, water type, alkalinity and daily variation matter; this demonstration does not determine whether a real site is safe.'},
 do:{title:'Dissolved oxygen',kicker:'CHANNEL 03 / OXYGEN',unit:'mg/L',min:0,max:14,measure:'Dissolved oxygen (DO) is the oxygen available in the water for fish and other aquatic organisms. It is usually displayed in milligrams per litre (mg/L).',how:'Open the DO channel. A real system uses an optical or electrochemical oxygen probe; follow its calibration and cleaning instructions, keep the sensing face clear, and take readings at a consistent depth. Record time because DO changes during the day.',interpret:'The example value 7.1 mg/L is illustrative only. Lower oxygen can stress fish, but target levels depend on species, temperature, salinity and production system. In ponds, DO often falls overnight and may be lowest near dawn.',action:'Watch for a sustained decline or a value below the farm’s operating limit. Recheck the probe and a second location, then alert the responsible operator to assess aeration and water movement.',desc:'DO is a key operational trend. A single reading is only a snapshot; time of day and recent temperature changes help explain it.'},
 turb:{title:'Water turbidity',kicker:'CHANNEL 04 / CLARITY',unit:'NTU',min:0,max:30,measure:'Turbidity describes how cloudy water is because suspended particles scatter light. These particles may include sediment, plankton or organic material. NTU is an optical turbidity unit.',how:'Open the TURBIDITY channel. A real optical probe shines light through the water and measures scattered or transmitted light. Keep its optical window clean, avoid trapped bubbles, and take readings away from stirred-up sediment when possible.',interpret:'The example value 4.2 NTU is not a universal target. A rise may indicate sediment disturbance, plankton changes or suspended waste. In some pond systems plankton contributes to productivity, so “clearer” is not always automatically better. NTU is not the same as a Secchi-disk transparency reading.',action:'Compare the reading with the site baseline and visual conditions. If it changes suddenly, inspect for sediment disturbance or probe fouling, repeat the measurement, and log the location and depth.',desc:'Interpret turbidity in context: water type, plankton, sediment and the farm’s production system all influence what a reading means.'}
};
const sensor={temp:22.4,ph:7.8,do:7.1,turb:4.2};let sensorPhase=0,selectedSensor=null;
function fmt(k){return k==='ph'?sensor[k].toFixed(2):sensor[k].toFixed(1)}
function updateSensorModal(){if(!selectedSensor||!$('sensorModal').classList.contains('open'))return;const c=sensorInfo[selectedSensor];$('modalValue').textContent=fmt(selectedSensor);$('modalScale').style.width=Math.max(0,Math.min(100,(sensor[selectedSensor]-c.min)/(c.max-c.min)*100))+'%';$('modalStatus').textContent='SIMULATED CHANNEL · UPDATED '+new Date().toLocaleTimeString()+' · NO PHYSICAL SENSOR CONNECTED'}
function updateSensors(){ $('tempValue').innerHTML=fmt('temp')+' <em>°C</em>';$('phValue').textContent=fmt('ph');$('doValue').innerHTML=fmt('do')+' <em>mg/L</em>';$('turbValue').innerHTML=fmt('turb')+' <em>NTU</em>';updateSensorModal() }
function openSensor(k){const c=sensorInfo[k];selectedSensor=k;document.querySelectorAll('.instrument').forEach(b=>b.classList.toggle('selected',b.dataset.sensor===k));$('modalKicker').textContent=c.kicker;$('modalTitle').textContent=c.title;$('modalValue').textContent=fmt(k);$('modalUnit').textContent=c.unit;$('modalMeasure').textContent=c.measure;$('modalHow').textContent=c.how;$('modalInterpret').textContent=c.interpret;$('modalAction').textContent=c.action;$('modalDescription').textContent=c.desc;$('modalScale').style.width=Math.max(0,Math.min(100,(sensor[k]-c.min)/(c.max-c.min)*100))+'%';$('sensorResource').href='https://www.fao.org/fishery/docs/CDrom/FAO_Training/FAO_Training/General/x6709e/x6709e00.htm';$('modalStatus').textContent='SIMULATED CHANNEL · UPDATED '+new Date().toLocaleTimeString()+' · NO PHYSICAL SENSOR CONNECTED';$('sensorModal').classList.add('open')}
document.querySelectorAll('.instrument').forEach(b=>b.addEventListener('click',()=>openSensor(b.dataset.sensor)));$('closeModal').addEventListener('click',()=>$('sensorModal').classList.remove('open'));$('sensorModal').addEventListener('click',e=>{if(e.target===$('sensorModal'))$('sensorModal').classList.remove('open')});
$('sampleBtn').addEventListener('click',()=>{sampleNo++;$('sampleLog').innerHTML='SAMPLE #'+String(sampleNo).padStart(2,'0')+' · '+new Date().toLocaleTimeString()+'<br>T '+fmt('temp')+' °C · pH '+fmt('ph')+' · DO '+fmt('do')+' mg/L · TURB '+fmt('turb')+' NTU';$('missionState').textContent='SAMPLE CAPTURED';toast('DEMO WATER SAMPLE STORED')});
const thrusterEls=[...document.querySelectorAll('.thruster')];

// ---------- physics ----------
const drive=[0,0,0,0,0,0];
const pitchOf=q=>Math.asin(clamp(tmpV.set(0,0,1).applyQuaternion(q).y,-1,1));    // + = nose up
function rotateBody(dp,dy,dr){ // radians about the vehicle's own X (+ = nose down), Y (+ = turn left), Z (+ = roll right) axes
  const q=root.quaternion;
  if(dp)q.multiply(qa.setFromAxisAngle(AX,dp));
  if(dy)q.multiply(qa.setFromAxisAngle(AY,dy));
  if(dr)q.multiply(qa.setFromAxisAngle(AZ,dr));
  q.normalize();
}
function readCommands(){
  if(!armed){cmd.surge=cmd.wx=cmd.wy=cmd.yaw=cmd.pitch=cmd.roll=0;return cmd}
  const h=held,b=k=>h.has(k)?1:0;
  cmd.surge=b('forward')-b('reverse');                                  // along the nose
  cmd.wx=b('worldLeft')-b('worldRight');                                // + = world +X (screen-left when facing the pen)
  cmd.wy=b('worldUp')-b('worldDown');                                   // + = world +Y (up)
  cmd.yaw=clamp(b('yawRight')-b('yawLeft')+mouse.yaw,-1,1);             // + = turn right
  cmd.pitch=clamp(b('pitchDown')-b('pitchUp')+mouse.pitch,-1,1);        // + = nose down
  cmd.roll=clamp(b('rollRight')-b('rollLeft')+wheelRoll,-1,1);          // + = roll right
  return cmd;
}
function applyRotation(dt,c,tauR){
  const k=1-Math.exp(-dt/tauR);
  angVel.yaw+=(c.yaw*RATE.yaw-angVel.yaw)*k;angVel.pitch+=(c.pitch*RATE.pitch-angVel.pitch)*k;angVel.roll+=(c.roll*RATE.roll-angVel.roll)*k;
  const dp=angVel.pitch*dt,dy=-angVel.yaw*dt,dr=angVel.roll*dt;
  q0.copy(root.quaternion);const p0=Math.abs(pitchOf(q0));
  rotateBody(dp,dy,dr);
  let p=Math.abs(pitchOf(root.quaternion));
  if(p>PITCH_LIMIT&&p>p0){root.quaternion.copy(q0);rotateBody(0,dy,dr);angVel.pitch=0;p=Math.abs(pitchOf(root.quaternion));if(p>PITCH_LIMIT&&p>p0)root.quaternion.copy(q0)}
}
function levelAttitude(dt,strength){ // keep heading, remove pitch and roll
  tmpV.set(0,0,1).applyQuaternion(root.quaternion);
  qLevel.setFromAxisAngle(AY,Math.atan2(tmpV.x,tmpV.z));
  root.quaternion.slerp(qLevel,1-Math.exp(-dt*strength));
}
const ex=new THREE.Vector3(),ey=new THREE.Vector3(),ez=new THREE.Vector3();
function constrain(){
  const p=root.position;let hit=false;
  const bx=clamp(p.x,WORLD.xMin,WORLD.xMax),bz=clamp(p.z,WORLD.zMin,WORLD.zMax);
  if(bx!==p.x){p.x=bx;vel.x=0;hit=true}if(bz!==p.z){p.z=bz;vel.z=0;hit=true}
  const q=root.quaternion;ex.set(1,0,0).applyQuaternion(q);ey.set(0,1,0).applyQuaternion(q);ez.set(0,0,1).applyQuaternion(q);
  const ext=Math.abs(ex.y)*HULL.x+Math.abs(ey.y)*HULL.y+Math.abs(ez.y)*HULL.z;      // how far the hull reaches below / above its centre
  const ground=Math.max(terrainH(p.x,p.z),terrainH(p.x+1.3,p.z),terrainH(p.x-1.3,p.z),terrainH(p.x,p.z+1.3),terrainH(p.x,p.z-1.3))+ext+.04;
  if(p.y<ground){p.y=ground;if(vel.y<0)vel.y=0;hit=true}
  const ceil=SURFACE_Y-.35-ext;if(p.y>ceil){p.y=ceil;if(vel.y>0)vel.y=0;hit=true}
  for(const c of colliders){const dx=p.x-c.x,dy=p.y-c.y,dz=p.z-c.z,min=c.r+HULL_R,d2=dx*dx+dy*dy+dz*dz;if(d2<min*min){const d=Math.sqrt(d2)||1e-3,nx=dx/d,ny=dy/d,nz=dz/d;p.set(c.x+nx*min,c.y+ny*min,c.z+nz*min);const vn=vel.x*nx+vel.y*ny+vel.z*nz;if(vn<0)vel.addScaledVector(tmpV.set(nx,ny,nz),-vn);hit=true}}
  contact=hit;
}
function physics(dt,now){
  const braking=now<brakeUntil,tauV=braking?.14:TAU_VEL,tauR=braking?.08:TAU_ROT;
  let c=cmd,guided=false;
  tgtVel.set(0,0,0);
  if(armed&&activeWaypoint){
    guided=true;
    const delta=tmpV.copy(activeWaypoint.pos).sub(root.position),dist=delta.length();
    if(dist<.7){
      const arrived=activeWaypoint.label;activeWaypoint=null;
      $('waypointHelp').textContent='Target reached. Select another waypoint or resume manual piloting.';$('waypointState').textContent='WAYPOINT REACHED';$('waypointTargetText').textContent='ARRIVED / '+arrived;$('waypointPercent').textContent='100%';$('waypointProgress').style.width='100%';document.querySelectorAll('[data-waypoint]').forEach(b=>b.classList.remove('active'));toast('WAYPOINT ARRIVED');
      guided=false;c=readCommands();
    }else{
      const dir=delta.multiplyScalar(1/dist);
      angVel.yaw=angVel.pitch=angVel.roll=0;
      guideObj.position.set(0,0,0);guideObj.up.set(0,1,0);guideObj.lookAt(dir);qGuide.copy(guideObj.quaternion);
      root.quaternion.rotateTowards(qGuide,1.1*dt);
      fwd.set(0,0,1).applyQuaternion(root.quaternion);
      const S=Math.max(throttle,15)/100*V_MAX*.7,align=Math.max(0,fwd.dot(dir));
      tgtVel.copy(dir).multiplyScalar(Math.min(S,dist*1.1)*(.2+.8*align));
      const pct=clamp(100*(1-dist/Math.max(activeWaypoint.startDistance,.001)),0,99);$('waypointProgress').style.width=pct+'%';$('waypointPercent').textContent=Math.round(pct)+'%';
      c=null;
    }
  }else c=readCommands();
  if(!guided){
    // rotation: independent yaw / pitch / roll about the vehicle's own axes
    applyRotation(dt,c,tauR);
    if(armed&&(held.has('level')||now<levelUntil))levelAttitude(dt,2.4);
    fwd.set(0,0,1).applyQuaternion(root.quaternion);
    // translation: Z/S along the nose (pitch AND yaw), arrow keys along the fixed world X / Y axes
    tgtVel.copy(fwd).multiplyScalar(c.surge);tgtVel.x+=c.wx;tgtVel.y+=c.wy;
    const L=tgtVel.length();if(L>1)tgtVel.multiplyScalar(1/L);
    tgtVel.multiplyScalar(throttle/100*V_MAX);
  }
  vel.lerp(tgtVel,1-Math.exp(-dt/tauV));                // frame-rate independent response
  root.position.addScaledVector(vel,dt);
  constrain();
  fwd.set(0,0,1).applyQuaternion(root.quaternion);
  speedNow=vel.length();
  // thruster activity, derived from the commanded motion expressed in the vehicle's own frame
  qInv.copy(root.quaternion).invert();locVel.copy(tgtVel).applyQuaternion(qInv).multiplyScalar(1/V_MAX);
  const yw=guided?0:angVel.yaw/RATE.yaw*.6,pt=guided?0:angVel.pitch/RATE.pitch*.6,rl=guided?0:angVel.roll/RATE.roll*.6;
  drive[0]=locVel.z-locVel.x+yw;drive[1]=locVel.z+locVel.x-yw;drive[2]=locVel.z+locVel.x+yw;drive[3]=locVel.z-locVel.x-yw;
  drive[4]=locVel.y-pt+rl;drive[5]=locVel.y+pt-rl;
  for(let i=0;i<6;i++)drive[i]=clamp(drive[i],-1,1);
  const load=Math.abs(locVel.x)+Math.abs(locVel.y)+Math.abs(locVel.z)+(Math.abs(yw)+Math.abs(pt)+Math.abs(rl))*.5;
  battery=Math.max(0,battery-dt*load*.012);
  rotorGroups.forEach((g,i)=>{const d=drive[i]||0;g.rotation.z+=(i%2?1:-1)*(Math.abs(d)>.02?Math.sign(d):1)*(.03+Math.abs(d)*.9)*dt*10});
}
// ---------- readouts ----------
function attitude(){
  const f=tmpV.set(0,0,1).applyQuaternion(root.quaternion);
  const heading=((Math.atan2(-f.x,f.z)*180/Math.PI)%360+360)%360;       // compass: 000 = initial nose direction, increases turning right
  const pitch=Math.asin(clamp(f.y,-1,1))*180/Math.PI;                    // + = nose up
  const right=ex.set(-1,0,0).applyQuaternion(root.quaternion),up=ey.set(0,1,0).applyQuaternion(root.quaternion);
  const roll=Math.atan2(-right.y,up.y)*180/Math.PI;                      // + = rolled right (right side down)
  return {heading,pitch,roll};
}
const signed=(v,d=0)=>(v>=0?'+':'−')+Math.abs(v).toFixed(d);
function updateReadouts(){
  const a=attitude();depth=(SURFACE_Y-root.position.y)*DEPTH_SCALE;const alt=root.position.y-terrainH(root.position.x,root.position.z);
  const hd=String(Math.round(a.heading)%360).padStart(3,'0');
  $('depthValue').textContent=depth.toFixed(1);$('headingValue').textContent=hd;$('altitudeValue').textContent=alt.toFixed(1);
  $('pitchValue').textContent=signed(a.pitch);$('rollValue').textContent=signed(a.roll);
  $('batteryValue').textContent=Math.round(battery);$('speedValue').textContent=speedNow.toFixed(1);
  $('hudHeading').textContent=hd+'°';$('hudDepth').textContent=depth.toFixed(1)+' m';$('hudBattery').textContent=Math.round(battery)+'%';
  $('hudPitch').textContent=signed(a.pitch)+'°';$('hudRoll').textContent=signed(a.roll)+'°';$('hudSpeed').textContent=speedNow.toFixed(1)+' m/s';
  $('hudRange').textContent='PEN EDGE '+Math.max(0,Math.hypot(root.position.x,root.position.z-24)-10.7).toFixed(0)+' m';
  $('salinityValue').textContent=(34.8+Math.sin(sensorPhase*.18)*.08).toFixed(1);$('visibilityValue').textContent=(8.5+Math.sin(sensorPhase*.21)*.35).toFixed(1);$('currentValue').textContent=(.3+Math.sin(sensorPhase*.13)*.05).toFixed(2);$('fishCountValue').textContent=String(fish.length);
}
// 2-D instruments: artificial horizon (pitch / roll) and a world-axis compass that follows the active camera.
const attCanvas=$('attCanvas'),attCtx=attCanvas.getContext('2d'),axCanvas=$('axesCanvas'),axCtx=axCanvas.getContext('2d');
function drawAttitude(pitch,roll){
  const c=attCtx,S=attCanvas.width,R=S/2-6;c.clearRect(0,0,S,S);c.save();c.translate(S/2,S/2);
  c.beginPath();c.arc(0,0,R,0,Math.PI*2);c.clip();
  c.rotate(-roll*Math.PI/180);const sh=pitch*2.4;
  c.fillStyle='#1c8fa8';c.fillRect(-S,-S*2+sh,S*2,S*2);            // surface side
  c.fillStyle='#0b2f3f';c.fillRect(-S,sh,S*2,S*2);                  // seabed side
  c.strokeStyle='rgba(232,248,250,.9)';c.lineWidth=2;c.beginPath();c.moveTo(-S,sh);c.lineTo(S,sh);c.stroke();
  c.font='15px monospace';c.fillStyle='rgba(232,248,250,.85)';c.textAlign='center';c.lineWidth=1.5;
  for(let d=-60;d<=60;d+=10){if(!d)continue;const y=sh-d*2.4,w=d%30===0?34:20;c.beginPath();c.moveTo(-w,y);c.lineTo(w,y);c.stroke();if(d%30===0){c.fillText(String(Math.abs(d)),-w-14,y+5);c.fillText(String(Math.abs(d)),w+14,y+5)}}
  c.restore();
  c.save();c.translate(S/2,S/2);
  c.strokeStyle='rgba(76,224,233,.85)';c.lineWidth=2;c.beginPath();c.arc(0,0,R,0,Math.PI*2);c.stroke();
  c.strokeStyle='#ffc36f';c.lineWidth=4;c.beginPath();c.moveTo(-52,0);c.lineTo(-18,0);c.lineTo(-18,9);c.moveTo(52,0);c.lineTo(18,0);c.lineTo(18,9);c.stroke();
  c.fillStyle='#ffc36f';c.beginPath();c.arc(0,0,4,0,Math.PI*2);c.fill();
  c.fillStyle='#e8f8fa';c.font='bold 17px monospace';c.textAlign='center';c.fillText('P '+signed(pitch)+'°   R '+signed(roll)+'°',0,R-8);
  c.restore();
}
const axVec=new THREE.Vector3(),axQ=new THREE.Quaternion(),AXES=[['+X ←',new THREE.Vector3(1,0,0),'#ff867e'],['+Y ↑',new THREE.Vector3(0,1,0),'#a4f3d7'],['+Z',new THREE.Vector3(0,0,1),'#4ce0e9']];
function drawAxes(cam){
  const c=axCtx,S=axCanvas.width,L=S*.27;c.clearRect(0,0,S,S);
  cam.updateWorldMatrix(true,false);cam.getWorldQuaternion(axQ).invert();
  const pts=AXES.map(([n,v,col])=>{axVec.copy(v).applyQuaternion(axQ);return {n,col,x:axVec.x,y:-axVec.y,z:axVec.z}}).sort((a,b)=>a.z-b.z);
  c.save();c.translate(S/2,S/2);c.font='bold 15px monospace';c.textAlign='center';c.lineCap='round';
  c.fillStyle='rgba(3,20,30,.55)';c.beginPath();c.arc(0,0,S/2-4,0,Math.PI*2);c.fill();
  for(const p of pts){const ex2=p.x*L,ey2=p.y*L;c.strokeStyle=p.col;c.fillStyle=p.col;c.lineWidth=3.5;c.globalAlpha=p.z<0?.45:1;c.beginPath();c.moveTo(0,0);c.lineTo(ex2,ey2);c.stroke();c.beginPath();c.arc(ex2,ey2,5,0,Math.PI*2);c.fill();c.fillText(p.n,ex2*1.34,ey2*1.34+5)}
  c.restore();
}
// ---------- main loop ----------
function renderScene(){const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);const mainCam=viewMode==='pilot'?fpCamera:chaseCamera;const pipCam=viewMode==='pilot'?chaseCamera:fpCamera;mainCam.aspect=w/h;mainCam.updateProjectionMatrix();renderer.render(scene,mainCam);const fr=pipFrame.getBoundingClientRect(),vr=viewport.getBoundingClientRect(),pw=fr.width,ph=fr.height,px=fr.left-vr.left,py=h-(fr.top-vr.top)-ph;pipCam.aspect=pw/ph;pipCam.updateProjectionMatrix();renderer.clearDepth();renderer.setScissorTest(true);renderer.setViewport(px,py,pw,ph);renderer.setScissor(px,py,pw,ph);renderer.render(scene,pipCam);renderer.setScissorTest(false);renderer.setViewport(0,0,w,h)}
function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);fpCamera.aspect=w/h;fpCamera.updateProjectionMatrix();chaseCamera.aspect=w/h;chaseCamera.updateProjectionMatrix()}
new ResizeObserver(resize).observe(viewport);resize();
const pipFrame=document.querySelector('.pip-frame');
const mainCamera=()=>viewMode==='pilot'?fpCamera:chaseCamera;
function animate(now){
  requestAnimationFrame(animate);
  const dt=Math.min(.05,Math.max(0,(now-last)/1000))||.016;last=now;
  wheelRoll*=Math.exp(-dt/.28);if(Math.abs(wheelRoll)<.004)wheelRoll=0;     // wheel impulses fade out
  physics(dt,now);
  const t=now/1000;
  thrusterEls.forEach((el,i)=>{const pct=Math.round(Math.abs(drive[i])*100);el.classList.toggle('on',pct>4);el.querySelector('span').textContent=pct+'%'});
  fish.forEach(f=>{f.phase+=dt*f.speed;f.mesh.position.x=Math.cos(f.a+f.phase*.25)*f.r;f.mesh.position.y=f.y+Math.sin(f.phase*1.6)*.22;f.mesh.position.z=f.z+Math.sin(f.phase*.7)*.65;f.mesh.rotation.y=f.a+f.phase*.25+Math.PI/2});
  updateParticles(t,root.position);causticUniform.value=t;kelpUniform.value=t;
  // water gets darker and bluer with depth
  const td=clamp((SURFACE_Y-root.position.y)/(SURFACE_Y-SEABED_Y),0,1);scene.fog.color.lerpColors(FOG_SHALLOW,FOG_DEEP,td*.85);scene.background.copy(scene.fog.color);hemi.intensity=1.4-.4*td;sun.intensity=2.0-.9*td;
  sensorPhase+=dt*.34;sensor.temp=22.4+Math.sin(sensorPhase)*.32;sensor.ph=7.80+Math.sin(sensorPhase*.62)*.07;sensor.do=7.1+Math.cos(sensorPhase*.73)*.22;sensor.turb=4.2+Math.sin(sensorPhase*.48)*.5;
  updateChaseCamera(dt);
  if(now-lastUi>130){updateReadouts();updateSensors();lastUi=now}
  if(now-lastHud>33){const a=attitude();drawAttitude(a.pitch,a.roll);drawAxes(mainCamera());lastHud=now}
  renderScene();
}
requestAnimationFrame(animate);
// Read-only snapshot used by the automated control tests described in README.md.
window.AquaGuardSim={state:()=>{const a=attitude();return {pos:root.position.toArray(),fwd:fwd.toArray(),vel:vel.toArray(),speed:speedNow,heading:a.heading,pitch:a.pitch,roll:a.roll,throttle,armed,estop,contact,cmd:{...cmd},wheelRoll,held:[...held],guided:!!activeWaypoint,mouseAnchored:!!mouse.anchor}}};

