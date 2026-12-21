const fs = require("fs");
const path = require("path");
const { createCanvas } = require("@napi-rs/canvas");

const W=Number(process.env.WIDTH||360), H=Number(process.env.HEIGHT||640);
const FRAMES=Number(process.env.FRAMES||90), FPS=Number(process.env.FPS||30);
const OUT=process.env.OUT||"/tmp/studio-v8-2p5d";
const dir=path.join(OUT, "frames"); fs.mkdirSync(dir,{recursive:true});
const canvas=createCanvas(W,H), ctx=canvas.getContext("2d");
const V=(x,y,z)=>[x,y,z], add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.sqrt(dot(a,a))||1;return a.map(v=>v/l)};
const camera=V(4.5,4,7.5), target=V(0,0,0), forward=norm(sub(target,camera)), right=norm(cross(forward,V(0,1,0))), up=norm(cross(right,forward));
const focal=H*0.95, light=norm(V(-0.4,0.8,0.5));
function project(p){const q=sub(p,camera), z=dot(q,forward); if(z<=0.1)return null; return [W/2+dot(q,right)*focal/z,H*0.48-dot(q,up)*focal/z,z];}
function rotate(p,t){const c=Math.cos(t),s=Math.sin(t);let [x,y,z]=p;let x1=x*c-z*s,z1=x*s+z*c;return [x1*c-y*s,y*c+x1*s,z1];}
const cubeVerts=[[-.8,-.8,-.8],[.8,-.8,-.8],[.8,.8,-.8],[-.8,.8,-.8],[-.8,-.8,.8],[.8,-.8,.8],[.8,.8,.8],[-.8,.8,.8]];
const cubeFaces=[[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[3,7,6],[3,6,2],[0,4,7],[0,7,3],[1,2,6],[1,6,5]];
const sphereVerts=[], sphereFaces=[], lat=12, lon=20;
for(let y=0;y<=lat;y++){const a=Math.PI*y/lat;for(let x=0;x<=lon;x++){const b=2*Math.PI*x/lon;sphereVerts.push([Math.sin(a)*Math.cos(b)*.62,Math.cos(a)*.62,Math.sin(a)*Math.sin(b)*.62]);}}
for(let y=0;y<lat;y++)for(let x=0;x<lon;x++){const a=y*(lon+1)+x,b=a+lon+1;sphereFaces.push([a,b,a+1],[a+1,b,b+1]);}
function triangles(verts,faces,transform,color){const out=[];for(const f of faces){const pts=f.map(i=>project(transform(verts[i])));if(pts.some(p=>!p))continue;const a=pts[0],b=pts[1],c=pts[2];const n=norm(cross(sub(transform(verts[f[1]]),transform(verts[f[0]])),sub(transform(verts[f[2]]),transform(verts[f[0]]))));const shade=Math.max(.18,Math.min(1,.28+Math.max(0,dot(n,light))*.78));out.push({pts,depth:(a[2]+b[2]+c[2])/3,fill:color(shade)});}return out;}
const blue=k=>`rgb(${Math.round(22*k)},${Math.round(119*k)},${Math.round(221*k)})`;
const orange=k=>`rgb(${Math.round(240*k)},${Math.round(120*k)},${Math.round(37*k)})`;
const teal=k=>`rgb(${Math.round(80*k)},${Math.round(200*k)},${Math.round(190*k)})`;
const start=process.hrtime.bigint();
for(let frame=0;frame<FRAMES;frame++){
  const t=frame/FRAMES*Math.PI*2;
  const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#101522");bg.addColorStop(1,"#252d3a");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  const floorY=project(V(0,-1.15,0));ctx.fillStyle="#252d3a";ctx.fillRect(0,floorY?floorY[1]:H*.72,W,H);
  const cube=triangles(cubeVerts,cubeFaces,p=>{const r=rotate(p,t);return add(r,V(0,Math.sin(t)*.45,0));},blue);
  const sphere=triangles(sphereVerts,sphereFaces,p=>add(p,V(1.7-Math.sin(t)*.7,0,0)),orange);
  const ringVerts=[],ringFaces=[];for(let i=0;i<48;i++){const a=i/48*Math.PI*2,b=(i+1)/48*Math.PI*2;ringVerts.push([Math.cos(a)*1.2,Math.sin(a)*1.2,0],[Math.cos(b)*1.2,Math.sin(b)*1.2,0],[Math.cos(a)*1.2,Math.sin(a)*1.2,.08],[Math.cos(b)*1.2,Math.sin(b)*1.2,.08]);ringFaces.push([i*4,i*4+1,i*4+2],[i*4+1,i*4+3,i*4+2]);}
  const ring=triangles(ringVerts,ringFaces,p=>add(rotate(p,-t),V(-1.8,0,0)),teal);
  const all=[...cube,...sphere,...ring].sort((a,b)=>b.depth-a.depth);
  for(const item of all){ctx.beginPath();ctx.moveTo(item.pts[0][0],item.pts[0][1]);ctx.lineTo(item.pts[1][0],item.pts[1][1]);ctx.lineTo(item.pts[2][0],item.pts[2][1]);ctx.closePath();ctx.fillStyle=item.fill;ctx.fill();}
  fs.writeFileSync(path.join(dir,"frame_"+String(frame+1).padStart(4,"0")+".png"),canvas.toBuffer("image/png"));
}
const elapsed=Number(process.hrtime.bigint()-start)/1e9;
const result={engine:"Custom 3D projection on Canvas 2D (2.5D)",frames:FRAMES,fps:FPS,duration_seconds:FRAMES/FPS,resolution:W+"x"+H,render_seconds:Number(elapsed.toFixed(3)),frames_per_second:Number((FRAMES/elapsed).toFixed(4)),estimated_100s_render_seconds:Number((elapsed*(100*FPS/FRAMES)).toFixed(1)),faces_per_frame:cubeFaces.length+sphereFaces.length+96,note:"Software projection, painter's algorithm, flat shading; not a full 3D engine or z-buffer."};
fs.writeFileSync(path.join(OUT,"2p5d-result.json"),JSON.stringify(result,null,2));console.log("BENCHMARK_RESULT="+JSON.stringify(result));

// Resolution sweep is configured by the isolated GitHub Actions workflow.
