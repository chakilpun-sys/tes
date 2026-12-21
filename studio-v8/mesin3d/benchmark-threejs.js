const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer");

(async () => {
  const frames = Number(process.env.FRAMES || 90);
  const width = Number(process.env.WIDTH || 360);
  const height = Number(process.env.HEIGHT || 640);
  const fps = Number(process.env.FPS || 30);
  const out = process.env.OUT || "/tmp/studio-v8-threejs";
  const frameDir = path.join(out, "frames");
  fs.mkdirSync(frameDir, { recursive: true });

  const browser = await puppeteer.launch({
    headless: false,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--use-gl=angle",
      "--use-angle=swiftshader-webgl",
      "--ignore-gpu-blocklist",
      "--enable-webgl",
      "--enable-unsafe-swiftshader",
      "--disable-dev-shm-usage",
      "--disable-gpu-sandbox"
    ]
  });

  try {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await page.setContent("<!doctype html><html><body style='margin:0;background:#111'></body></html>");
    await page.addScriptTag({ path: path.join(path.dirname(require.resolve("three")), "three.min.js") });
    const setup = await page.evaluate(({ width, height, frames }) => {
      const THREE = window.THREE;
      const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, preserveDrawingBuffer: true });
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      renderer.setClearColor(0x101522, 1);
      document.body.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x101522);
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(4.5, 4.0, 7.5);
      camera.lookAt(0, 0, 0);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 2.0));
      const key = new THREE.DirectionalLight(0xffffff, 2.5);
      key.position.set(4, 7, 5); scene.add(key);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(20,20), new THREE.MeshStandardMaterial({color:0x252d3a, roughness:0.9}));
      floor.rotation.x = -Math.PI/2; floor.position.y = -1.15; scene.add(floor);
      const geometry = new THREE.BoxGeometry(1.6,1.6,1.6,2,2,2);
      const cube = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({color:0x1677dd, metalness:0.2, roughness:0.35}));
      scene.add(cube);
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.62,24,16), new THREE.MeshStandardMaterial({color:0xf07825, roughness:0.45}));
      sphere.position.set(1.7,0,0); scene.add(sphere);
      const torus = new THREE.Mesh(new THREE.TorusGeometry(1.2,0.07,8,48), new THREE.MeshStandardMaterial({color:0x58c9bd, metalness:0.4}));
      torus.position.set(-1.8,0,0); scene.add(torus);
      window.__draw = (i, total) => { const t = i / total * Math.PI * 2; cube.rotation.set(t*0.4,t,t*0.2); cube.position.y = Math.sin(t)*0.45; sphere.position.x = 1.7 - Math.sin(t)*0.7; torus.rotation.y = -t; renderer.render(scene,camera); };
      return { renderer: !!renderer.getContext(), gl: renderer.getContext().getParameter(renderer.getContext().RENDERER), vendor: renderer.getContext().getParameter(renderer.getContext().VENDOR) };
    }, { width, height, frames });

    const start = process.hrtime.bigint();
    for (let i = 0; i < frames; i++) {
      await page.evaluate(({ i, frames }) => {
        const canvas = document.querySelector("canvas");
        const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
        // Update the scene objects through the render callback installed below.
        window.__draw(i, frames);
      }, { i, frames });
      await page.screenshot({ path: path.join(frameDir, "frame_" + String(i + 1).padStart(4, "0") + ".png") });
    }
    const elapsed = Number(process.hrtime.bigint() - start) / 1e9;
    const result = {
      engine: "Three.js WebGL + Chromium SwiftShader",
      three_version: "0.160.0",
      frames, fps, duration_seconds: frames / fps,
      resolution: width + "x" + height,
      render_seconds: Number(elapsed.toFixed(3)),
      frames_per_second: Number((frames / elapsed).toFixed(4)),
      estimated_100s_render_seconds: Number((elapsed * (100 * fps / frames)).toFixed(1)),
      webgl: setup
    };
    fs.writeFileSync(path.join(out, "threejs-result.json"), JSON.stringify(result, null, 2));
    console.log("BENCHMARK_RESULT=" + JSON.stringify(result));
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });

// Resolution sweep is configured by the isolated GitHub Actions workflow.
