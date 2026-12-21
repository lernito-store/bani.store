import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRButton } from 'three/addons/webxr/VRButton.js';

const root = document.querySelector('#scene');
const status = document.querySelector('#status');
const productList = document.querySelector('#products');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x151d2b);
scene.fog = new THREE.Fog(0x151d2b, 17, 42);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 2.1, 10);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.xr.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
root.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.4, 0); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * .48; controls.minDistance = 3; controls.maxDistance = 18;
scene.add(new THREE.HemisphereLight(0xdce9ff, 0x29303a, 2.1));
const key = new THREE.DirectionalLight(0xffe3bd, 2.5); key.position.set(-5, 9, 7); scene.add(key);
const fill = new THREE.PointLight(0x668cff, 35, 24); fill.position.set(6, 5, -5); scene.add(fill);

const mat = (color, roughness=.72, metalness=.04) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 28), mat(0x343b48, .88)); floor.rotation.x = -Math.PI/2; floor.position.y = 0; scene.add(floor);
const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(34, 28), mat(0x222b39)); ceiling.rotation.x = Math.PI/2; ceiling.position.y = 7; scene.add(ceiling);
function wall(w,h,d,x,y,z,color=0x222c3b){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);scene.add(m);return m}
wall(34,7,.35,0,3.5,-13.8); wall(.35,7,28,-17,3.5,0); wall(.35,7,28,17,3.5,0);
// Architectural details: warm trim, ceiling rails and illuminated product bays.
for(let x=-14;x<=14;x+=7){wall(.12,6,.16,x,3.2,-13.55,0xc18b55);const lamp=new THREE.PointLight(0xffd39a,30,11);lamp.position.set(x,5.8,-7);scene.add(lamp);}
for(let z=-9;z<=7;z+=4){const rail=new THREE.Mesh(new THREE.BoxGeometry(30,.08,.08),mat(0xb58a5a,.38,.55));rail.position.set(0,6.75,z);scene.add(rail)}
// Aisle rugs and central welcome counter.
const rug=new THREE.Mesh(new THREE.PlaneGeometry(8,.025),mat(0x8e293d));rug.rotation.x=-Math.PI/2;rug.position.set(0,.015,-1);scene.add(rug);
wall(3,1.05,.8,0,.55,-10.5,0x8f263a);wall(3.1,.12,.9,0,1.12,-10.5,0xd9b27a);
const stands=[];
function makeStand(x,z,index){
  const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.9,.98,.22,40),mat(0x343b48,.35,.45));base.position.y=.12;group.add(base);
  const top=new THREE.Mesh(new THREE.CylinderGeometry(.76,.82,.12,40),mat(0xb58a5a,.35,.5));top.position.y=.29;group.add(top);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.82,.018,8,64),new THREE.MeshBasicMaterial({color:0xf3c98d}));ring.rotation.x=Math.PI/2;ring.position.y=.37;group.add(ring);
  stands.push({group,x,z,index,model:null});return group;
}
const positions=[[-9,-7],[-4,-7],[4,-7],[9,-7],[-9,1],[-4,1],[4,1],[9,1],[-9,8],[-4,8],[4,8],[9,8]];
const loader=new GLTFLoader();
function safeModelPath(value){return typeof value==='string' && /^\/assets\/models\/[A-Za-z0-9._/-]+\.glb$/i.test(value) && !value.includes('..') ? value : '';}
function frameObject(obj){const box=new THREE.Box3().setFromObject(obj);const size=box.getSize(new THREE.Vector3());const center=box.getCenter(new THREE.Vector3());const max=Math.max(size.x,size.y,size.z)||1;obj.scale.multiplyScalar(1.65/max);obj.position.x-=center.x*obj.scale.x;obj.position.y-=box.min.y*obj.scale.y;obj.position.z-=center.z*obj.scale.z;}
function focusStand(stand){const target=new THREE.Vector3(stand.x,1.2,stand.z);controls.target.copy(target);camera.position.set(stand.x+3.2,2.4,stand.z+4.4);controls.update();}
function makeLabel(product){const canvas=document.createElement('canvas');canvas.width=768;canvas.height=220;const ctx=canvas.getContext('2d');ctx.fillStyle='#111a28';ctx.fillRect(0,0,768,220);ctx.fillStyle='#fff';ctx.font='bold 34px Tahoma';ctx.textAlign='center';ctx.fillText(String(product.name||'محصول').slice(0,34),384,86);ctx.fillStyle='#f0c58d';ctx.font='26px Tahoma';ctx.fillText(`${Number(product.price_toman||0).toLocaleString('fa-IR')} تومان`,384,145);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.6),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));sign.position.set(0,1.95,0);return sign;}

const vrButton=VRButton.createButton(renderer);vrButton.textContent='ورود به VR';document.querySelector('#vrButton').appendChild(vrButton);
if(!('xr' in navigator)){vrButton.classList.add('hidden');status.textContent='این مرورگر WebXR ندارد؛ حالت سه‌بعدی دسکتاپ/موبایل همچنان فعال است.';}

async function loadProducts(){
  try{
    const response=await fetch('/api/products',{headers:{Accept:'application/json'}});
    if(!response.ok)throw new Error(`دریافت محصولات ناموفق بود (${response.status}).`);
    const payload=await response.json();
    const products=(payload.products||[]).filter(p=>safeModelPath(p.model_glb_url));
    if(!products.length){productList.innerHTML='<p class="muted">در کاتالوگ فعلی هنوز فایل GLB واقعی ثبت نشده است. محیط فروشگاه فعال است، اما برای نمایش خودِ محصولات باید مدل‌های دارای مجوز را در پوشه assets/models قرار دهید و مسیرشان را در دیتابیس ثبت کنید.</p>';status.textContent='فروشگاه سه‌بعدی آماده است؛ منتظر ثبت مدل‌های واقعی GLB محصولات است.';return;}
    const shown=products.slice(0,positions.length);
    productList.replaceChildren();
    shown.forEach((product,index)=>{
      const stand=makeStand(...positions[index],index);
      stand.add(makeLabel(product));
      const button=document.createElement('button');button.className='product';button.type='button';
      const name=document.createElement('span');const strong=document.createElement('strong');strong.textContent=`${product.brand||''} ${product.name||'محصول'}`.trim();const small=document.createElement('small');small.textContent=`${Number(product.price_toman||0).toLocaleString('fa-IR')} تومان`;name.append(strong,small);button.append(name);
      const badge=document.createElement('span');badge.textContent='نمایش';button.append(badge);button.addEventListener('click',()=>focusStand(stand));productList.append(button);
      loader.load(product.model_glb_url,gltf=>{const model=gltf.scene;frameObject(model);model.position.y+=.38;stand.add(model);stand.userData.product=product;stand.userData.model=model;},undefined,()=>{status.textContent=`مدل سه‌بعدی «${product.name}» بارگذاری نشد؛ مسیر فایل GLB را بررسی کنید.`;});
    });
    status.textContent=`${shown.length} محصول دارای مدل سه‌بعدی از کاتالوگ بارگذاری می‌شود. برای انتخاب، نام محصول را لمس کنید.`;
  }catch(error){productList.innerHTML='<p class="muted">اتصال به کاتالوگ برقرار نشد. سرور و دیتابیس را بررسی کنید.</p>';status.textContent=error.message||'خطا در بارگذاری فروشگاه.';}
}

const controller1=renderer.xr.getController(0);scene.add(controller1);const controller2=renderer.xr.getController(1);scene.add(controller2);
for(const controller of [controller1,controller2]){const ray=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,-1)]);const line=new THREE.Line(ray,new THREE.LineBasicMaterial({color:0xf3c98d}));line.scale.z=5;controller.add(line);}
const raycaster=new THREE.Raycaster();const tempMatrix=new THREE.Matrix4();
function onSelect(){tempMatrix.identity().extractRotation(this.matrixWorld);raycaster.ray.origin.setFromMatrixPosition(this.matrixWorld);raycaster.ray.direction.set(0,0,-1).applyMatrix4(tempMatrix);const targets=stands.map(s=>s.group);const hits=raycaster.intersectObjects(targets,true);if(hits.length){let node=hits[0].object;while(node.parent&&!node.userData.product)node=node.parent;if(node.userData.product){status.textContent=`انتخاب شد: ${node.userData.product.name}`;}}}
controller1.addEventListener('select',onSelect);controller2.addEventListener('select',onSelect);

document.querySelector('#resetView').addEventListener('click',()=>{camera.position.set(0,2.1,10);controls.target.set(0,1.4,0);controls.update();});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera);});
loadProducts();
