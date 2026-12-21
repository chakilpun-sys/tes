const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const { once } = require("events");
const puppeteer = require("puppeteer");

function tungguTutup(proc) {
  return new Promise((resolve, reject) => {
    proc.once("error", reject);
    proc.once("close", code => code === 0 ? resolve() : reject(new Error("FFmpeg exit " + code)));
  });
}

(async () => {
  const width = Number(process.env.WIDTH || 1080);
  const height = Number(process.env.HEIGHT || 1920);
  const fps = Number(process.env.FPS || 30);
  const duration = Number(process.env.DURATION_SECONDS || 100);
  const frames = fps * duration;
  const captureMode = process.env.CAPTURE_MODE || "jpeg";
  const jpegQuality = Number(process.env.JPEG_QUALITY || 92) / 100;
  const shadowType = process.env.SHADOW_TYPE || "PCFShadowMap";
  if (captureMode !== "jpeg") throw new Error("Unsupported CAPTURE_MODE: " + captureMode);
  if (!["PCFShadowMap", "PCFSoftShadowMap"].includes(shadowType)) throw new Error("Unsupported SHADOW_TYPE: " + shadowType);
  const out = process.env.OUT || "/tmp/studio-v8-3d-representatif";
  fs.mkdirSync(out, { recursive: true });
  const startTotal = process.hrtime.bigint();

  const browser = await puppeteer.launch({
    headless: false,
    args: [
      "--no-sandbox", "--disable-setuid-sandbox",
      "--use-gl=angle", "--use-angle=swiftshader-webgl",
      "--ignore-gpu-blocklist", "--enable-webgl",
      "--enable-unsafe-swiftshader", "--disable-dev-shm-usage",
      "--disable-gpu-sandbox"
    ]
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    await page.setContent("<!doctype html><html><head><style>html,body{margin:0;padding:0;overflow:hidden;background:#080b12}</style></head><body></body></html>");
    await page.addScriptTag({ path: path.join(path.dirname(require.resolve("three")), "three.min.js") });

    const setup = await page.evaluate(({ width, height, shadowType }) => {
      const THREE = window.THREE;
      const renderer = new THREE.WebGLRenderer({
        antialias: false, alpha: false, preserveDrawingBuffer: true,
        powerPreference: "low-power"
      });
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE[shadowType];
      renderer.shadowMap.autoUpdate = false;
      // Caster bergerak pada scene ini; shadow map diperbarui setiap frame.
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      document.body.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x101724);
      scene.fog = new THREE.Fog(0x101724, 8, 22);

      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
      camera.position.set(5.4, 4.4, 10.5);
      camera.lookAt(0.25, 2.0, 0);

      scene.add(new THREE.HemisphereLight(0xb9d5ff, 0x30251c, 1.35));
      const moon = new THREE.DirectionalLight(0xa8c7ff, 2.0);
      moon.position.set(-4, 8, 5);
      moon.castShadow = true;
      moon.shadow.mapSize.set(1024, 1024);
      moon.shadow.camera.left = -8;
      moon.shadow.camera.right = 8;
      moon.shadow.camera.top = 9;
      moon.shadow.camera.bottom = -5;
      moon.shadow.bias = -0.0005;
      scene.add(moon);
      const warm = new THREE.PointLight(0xffa34a, 32, 8, 2);
      warm.position.set(2.25, 2.2, 1.0);
      scene.add(warm);
      const fill = new THREE.SpotLight(0x8ba8d8, 18, 18, Math.PI / 5, 0.5, 1.5);
      fill.position.set(1, 6, 5);
      fill.target.position.set(0, 1.8, 0);
      scene.add(fill, fill.target);

      function textureCanvas(kind) {
        const c = document.createElement("canvas");
        c.width = 256; c.height = 256;
        const x = c.getContext("2d");
        if (kind === "bark") {
          x.fillStyle = "#403126"; x.fillRect(0,0,256,256);
          for (let i=0;i<90;i++) {
            const px = (i*37)%256;
            x.strokeStyle = i%3 ? "#72533a" : "#241d19";
            x.lineWidth = 1 + (i%4);
            x.beginPath(); x.moveTo(px,0); x.bezierCurveTo(px-18,80,px+16,170,px-8,256); x.stroke();
          }
        } else if (kind === "wood") {
          x.fillStyle = "#30251f"; x.fillRect(0,0,256,256);
          for (let i=0;i<18;i++) {
            x.strokeStyle = i%2 ? "#60442e" : "#181512";
            x.lineWidth = 2; x.beginPath(); x.moveTo(i*15,0); x.lineTo(i*15,256); x.stroke();
          }
        } else {
          x.fillStyle = "#20252c"; x.fillRect(0,0,256,256);
          for (let i=0;i<900;i++) {
            const px=(i*73)%256, py=(i*131)%256;
            x.fillStyle=i%2?"#343b42":"#11171e";
            x.fillRect(px,py,2+(i%4),2+(i%3));
          }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2,2);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
      }

      const bark = textureCanvas("bark");
      const wood = textureCanvas("wood");
      const stone = textureCanvas("stone");
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(40,40),
        new THREE.MeshStandardMaterial({ map: stone, roughness: 1 })
      );
      ground.rotation.x = -Math.PI/2;
      ground.position.y = -0.04;
      ground.receiveShadow = true;
      scene.add(ground);

      const tree = new THREE.Group();
      tree.position.set(-1.25,0,0);
      scene.add(tree);
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42,0.62,5.2,12),
        new THREE.MeshStandardMaterial({ map:bark, roughness:1 })
      );
      trunk.position.y=2.55; trunk.castShadow=true; trunk.receiveShadow=true; tree.add(trunk);
      for(let i=0;i<4;i++){
        const branch=new THREE.Mesh(
          new THREE.CylinderGeometry(0.12,0.22,2.3,8),
          new THREE.MeshStandardMaterial({map:bark,roughness:1})
        );
        branch.position.set((i-1.5)*0.48,4.05,0);
        branch.rotation.z=(i-1.5)*-0.28;
        branch.castShadow=true; tree.add(branch);
      }
      const leaves = new THREE.Group();
      tree.add(leaves);
      for(let i=0;i<13;i++){
        const leaf=new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.78+(i%3)*0.16,1),
          new THREE.MeshStandardMaterial({color:i%2?0x263f36:0x354d3c,roughness:0.95})
        );
        const a=i*2.399;
        leaf.position.set(Math.cos(a)*1.55,4.6+(i%4)*0.43,Math.sin(a)*1.1);
        leaf.scale.set(1.25,0.78,1);
        leaf.castShadow=true; leaves.add(leaf);
      }

      const ropeGroup = new THREE.Group();
      scene.add(ropeGroup);
      const ropePoints = [
        new THREE.Vector3(-1.0,4.25,0.15),
        new THREE.Vector3(-0.55,3.0,0.2),
        new THREE.Vector3(-0.1,2.2,0.18),
        new THREE.Vector3(0.48,1.25,0.12)
      ];
      const ropeCurve = new THREE.CatmullRomCurve3(ropePoints);
      const rope = new THREE.Mesh(
        new THREE.TubeGeometry(ropeCurve,48,0.055,8,false),
        new THREE.MeshStandardMaterial({color:0x9a7950,roughness:1})
      );
      rope.castShadow=true; ropeGroup.add(rope);
      const knots=[];
      for(let i=1;i<=7;i++){
        const p=ropeCurve.getPoint(i/8);
        const knot=new THREE.Mesh(
          new THREE.TorusGeometry(0.105,0.045,6,12),
          new THREE.MeshStandardMaterial({color:0xb18b5d,roughness:0.95})
        );
        knot.position.copy(p); knot.rotation.x=Math.PI/2; knot.castShadow=true;
        ropeGroup.add(knot); knots.push(knot);
      }

      const house = new THREE.Group();
      house.position.set(1.75,0,-0.85);
      scene.add(house);
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(3.0,4.1,0.28),
        new THREE.MeshStandardMaterial({color:0x34343a,roughness:1})
      );
      wall.position.set(0,2.05,-0.35); wall.receiveShadow=true; house.add(wall);
      const door = new THREE.Group();
      door.position.set(-0.15,1.35,-0.17);
      house.add(door);
      const doorMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.15,2.7,0.12),
        new THREE.MeshStandardMaterial({map:wood,roughness:0.85})
      );
      doorMesh.castShadow=true; door.add(doorMesh);
      const handle = new THREE.Group();
      handle.position.set(0.42,0,0.1); door.add(handle);
      const handleBar = new THREE.Mesh(
        new THREE.SphereGeometry(0.09,12,8),
        new THREE.MeshStandardMaterial({color:0xc18a42,metalness:0.65,roughness:0.3})
      );
      handle.add(handleBar);

      const lantern = new THREE.Group();
      lantern.position.set(0.92,2.45,0.12);
      house.add(lantern);
      const lampBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.32,0.48,0.28),
        new THREE.MeshStandardMaterial({color:0x7b5130,metalness:0.5,roughness:0.45})
      );
      lampBody.castShadow=true; lantern.add(lampBody);
      const glow = new THREE.Mesh(
        new THREE.SphereGeometry(0.13,12,8),
        new THREE.MeshBasicMaterial({color:0xffb65a})
      );
      lantern.add(glow);

      const hand = new THREE.Group();
      hand.position.set(0.35,0.6,1.0);
      scene.add(hand);
      const skin = new THREE.MeshStandardMaterial({color:0x8e624e,roughness:0.8});
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.48,0.22,0.16),skin);
      palm.castShadow=true; hand.add(palm);
      for(let i=0;i<4;i++){
        const finger=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.055,0.48,8),skin);
        finger.position.set(-0.16+i*0.105,0.29,0);
        finger.rotation.z=(i-1.5)*0.08;
        finger.castShadow=true; hand.add(finger);
      }
      const thumb=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.06,0.32,8),skin);
      thumb.position.set(-0.3,0.02,0.02); thumb.rotation.z=-0.8; hand.add(thumb);

      const dust = new THREE.Group();
      scene.add(dust);
      for(let i=0;i<24;i++){
        const mote=new THREE.Mesh(
          new THREE.SphereGeometry(0.018+(i%3)*0.008,6,5),
          new THREE.MeshBasicMaterial({color:i%2?0x9eb5cf:0xe2b77b})
        );
        mote.position.set(((i*17)%31)/10-1.5,((i*23)%47)/10,((i*13)%19)/10-0.8);
        dust.add(mote);
      }

      window.__renderer = renderer;
      const gl = renderer.getContext();
      window.__draw = (frame, fps) => {
        const t=frame/fps;
        const phase=t/100;
        ropeGroup.rotation.z=Math.sin(t*0.8)*0.025;
        leaves.rotation.z=Math.sin(t*0.18)*0.018;
        lantern.rotation.z=Math.sin(t*1.7)*0.09;
        door.rotation.y=(t>76 && t<92) ? -Math.sin((t-76)/16*Math.PI)*0.12 : 0;
        hand.position.x=0.35+(t>68?Math.min(0.5,(t-68)/18*0.5):0)+Math.sin(t*0.7)*0.025;
        hand.position.y=0.6+(t>68?Math.min(0.32,(t-68)/18*0.32):0);
        knots.forEach((k,i)=>{ k.rotation.z=Math.sin(t*1.2+i)*0.12; });
        dust.children.forEach((m,i)=>{m.position.y=0.4+((i*0.37+t*0.09)%4.2);});
        const targetX=t<48?-0.5:(t<76?0.65:1.45);
        const targetY=t<48?2.5:1.8;
        camera.position.x=5.4+(targetX-0.25)*0.45+Math.sin(phase*Math.PI*2)*0.18;
        camera.position.y=4.4+(targetY-2.0)*0.28;
        camera.position.z=10.5-(t/100)*1.1;
        camera.lookAt(targetX,targetY,0);
        warm.intensity=30+Math.sin(t*2.4)*3;
        // Karena caster (daun, tali, lentera, pintu, tangan) bergerak, refresh diperlukan tiap frame.
        renderer.shadowMap.needsUpdate = true;
        renderer.render(scene,camera);
      };
      renderer.render(scene,camera);
      return {
        webgl: !!gl,
        renderer: gl.getParameter(gl.RENDERER),
        vendor: gl.getParameter(gl.VENDOR),
        objects: scene.children.length,
        shadows: renderer.shadowMap.enabled,
        shadow_type: shadowType,
        shadow_auto_update: renderer.shadowMap.autoUpdate,
        texture_count: 3,
        scene_description: "Beringin, tali tujuh simpul, rumah, pintu, lentera, tangan, debu; kamera bergerak dan objek beranimasi."
      };
    }, { width, height, shadowType });

    const videoPath = path.join(out, "representatif-" + width + "x" + height + ".mp4");
    const ffmpeg = spawn("ffmpeg", [
      "-hide_banner","-loglevel","error","-y",
      "-f","image2pipe","-vcodec","mjpeg","-framerate",String(fps),"-i","pipe:0",
      "-an","-c:v","libx264","-preset","veryfast","-crf","25",
      "-pix_fmt","yuv420p","-movflags","+faststart",videoPath
    ], { stdio:["pipe","ignore","pipe"] });
    let fferr="";
    ffmpeg.stderr.on("data",d=>{fferr+=d.toString();});
    const ffmpegDone=tungguTutup(ffmpeg);
    const startRender=process.hrtime.bigint();
    let drawMs=0, captureMs=0, transferMs=0;
    for(let frame=0;frame<frames;frame++){
      const captured=await page.evaluate(({frame,fps,quality})=>{
        const t0=performance.now();
        window.__draw(frame,fps);
        // Objek pembuat bayangan bergerak, jadi shadow map perlu refresh pada frame ini.
        window.__renderer.shadowMap.needsUpdate = true;
        const t1=performance.now();
        const canvas=document.querySelector("canvas");
        const data=canvas.toDataURL("image/jpeg",quality);
        const t2=performance.now();
        return {data:data.split(",")[1],draw_ms:t1-t0,capture_ms:t2-t1};
      },{frame,fps,quality:jpegQuality});
      drawMs+=captured.draw_ms;
      captureMs+=captured.capture_ms;
      const transferStart=process.hrtime.bigint();
      const jpeg=Buffer.from(captured.data,"base64");
      if(!ffmpeg.stdin.write(jpeg)) await once(ffmpeg.stdin,"drain");
      transferMs+=Number(process.hrtime.bigint()-transferStart)/1e6;
    }
    ffmpeg.stdin.end();
    await ffmpegDone;
    const renderEncodeSeconds=Number(process.hrtime.bigint()-startRender)/1e9;
    await browser.close();

    const totalSeconds=Number(process.hrtime.bigint()-startTotal)/1e9;
    const stat=fs.statSync(videoPath);
    const result={
      engine:"Three.js WebGL + Chromium SwiftShader",
      test:"representative_story_scene",
      resolution:width+"x"+height,
      fps,duration_seconds:duration,frames,
      render_plus_ffmpeg_seconds:Number(renderEncodeSeconds.toFixed(2)),
      capture_mode:"canvas.toDataURL(image/jpeg)",
      jpeg_quality:jpegQuality,
      shadow_type:shadowType,
      measured_draw_ms:Number(drawMs.toFixed(1)),
      measured_capture_encode_ms:Number(captureMs.toFixed(1)),
      measured_node_transfer_ms:Number(transferMs.toFixed(1)),
      total_cold_start_to_mp4_seconds:Number(totalSeconds.toFixed(2)),
      actual_fps:Number((frames/renderEncodeSeconds).toFixed(3)),
      estimated_100s_seconds:Number(renderEncodeSeconds.toFixed(2)),
      mp4_bytes:stat.size,
      audio:"not included; video-only benchmark",
      note:"Browser-side draw/capture timings; Node transfer includes base64 decode and pipe write.",
      scene:setup
    };
    fs.writeFileSync(path.join(out,"result.json"),JSON.stringify(result,null,2));
    console.log("REPRESENTATIVE_RESULT="+JSON.stringify(result));
    if(fferr) console.error(fferr);
  } finally {
    if(browser && browser.isConnected()) await browser.close().catch(()=>{});
  }
})().catch(e=>{console.error(e);process.exit(1);});
