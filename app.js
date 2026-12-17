/* ============================================================================
 * 吉林辽源·东北袜业园区 F6 号楼（TTI 大厦）1:1 建筑与一层大厅改造 3D 交互引擎（V3 终版定稿）
 * V3 全部 7 项定点升级：
 * 1. 东北双层防寒门斗：左 2m 无框双道互锁门斗(深2.4m) + 右 4m 双道高速隔热货运门斗(深2.6m) + 双热风幕
 * 2. 70cm 实测高差重载缓坡：沿东侧南墙横向顺延 13.0m（坡度 ~5.4% ≈ 1:18.5，净宽 2.8m，防滑槽+防撞路缘）
 * 3. 半封闭式监控/收发室：与南面外墙玻璃幕墙一体化结合（进深压缩至 1.7m，不封顶），大幅释放厅内空间
 * 4. 原接待台改「科技生态绿色景观岛」：白砾石+造型绿植+流线灯带底座+玻璃互动科技导览柱
 * 5. 右翼北墙升级为「全球市场销售规划 + 合作品牌矩阵墙」（胖东来/山姆/松山棉店/东方甄选/棉小妹/七色纺/CHOUCHOU/VIVICYCLE）
 * 6. 电梯前室加入高质感发光「生产安全标识提示语」
 * 7. 中间软隔断保留 45cm 实心防撞底，取消突兀高金属围栏，槽内改铺白石子 + 大小不一鹅卵石 + 低矮精致绿植
 * ============================================================================ */

(function () {
  "use strict";

  const urlParams = new URLSearchParams(window.location.search);
  const isGuideMode = urlParams.get("guide") === "1";

  if (isGuideMode) {
    document.querySelectorAll(".top-bar, .spec-panel, .legend-float, .camera-dock, .gallery-modal").forEach((el) => {
      el.style.display = "none";
    });
  }

  const container = document.getElementById("canvas-container");

  const scene = new THREE.Scene();
  const bgHex = isGuideMode ? 0xe8edf3 : 0x131d2d;
  scene.background = new THREE.Color(bgHex);
  if (!isGuideMode) scene.fog = new THREE.FogExp2(0x131d2d, 0.0042);

  const initFov = parseFloat(urlParams.get("fov")) || 48;
  const camera = new THREE.PerspectiveCamera(initFov, window.innerWidth / window.innerHeight, 0.1, 450);
  camera.position.set(0.0, 42.0, 44.0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = isGuideMode ? 1.15 : 1.08;
  container.appendChild(renderer.domElement);

  // Studio Architectural PMREM Environment Map so real PBR 304 brushed stainless & gunmetal reflect bright architectural light (never black!)
  (function setupStudioEnv() {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0xc8d4e3);
    const skyLight = new THREE.Mesh(new THREE.BoxGeometry(40, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    skyLight.position.set(0, 14, 0); envScene.add(skyLight);
    const warmPanel = new THREE.Mesh(new THREE.BoxGeometry(28, 12, 1), new THREE.MeshBasicMaterial({ color: 0xfff3de }));
    warmPanel.position.set(0, 4, 16); envScene.add(warmPanel);
    const coolPanel = new THREE.Mesh(new THREE.BoxGeometry(28, 12, 1), new THREE.MeshBasicMaterial({ color: 0xdbeafe }));
    coolPanel.position.set(0, 4, -16); envScene.add(coolPanel);
    const floorPanel = new THREE.Mesh(new THREE.BoxGeometry(40, 1, 40), new THREE.MeshBasicMaterial({ color: 0x8a95a5 }));
    floorPanel.position.set(0, -10, 0); envScene.add(floorPanel);
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();
  })();

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.maxPolarAngle = Math.PI / 2 - 0.015;
  controls.minDistance = 2.0;
  controls.maxDistance = 145;
  controls.target.set(0.0, 0.5, -12.0);
  controls.update();

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xeef5ff, 0x525d6d, isGuideMode ? 1.05 : 0.80);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0xfff7ea, isGuideMode ? 1.25 : 1.15);
  sunLight.position.set(32, 58, 44);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 5; sunLight.shadow.camera.far = 180;
  const sDim = 56;
  sunLight.shadow.camera.left = -sDim; sunLight.shadow.camera.right = sDim;
  sunLight.shadow.camera.top = sDim; sunLight.shadow.camera.bottom = -sDim;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
  const fillLight = new THREE.DirectionalLight(0xb8dcff, isGuideMode ? 0.55 : 0.35);
  fillLight.position.set(-30, 26, -22);
  scene.add(fillLight);

  const interiorLights = [];
  function addInteriorLight(x, y, z, color, intensity, dist) {
    const pt = new THREE.PointLight(color, intensity, dist, 1.5);
    pt.position.set(x, y, z);
    scene.add(pt);
    interiorLights.push({ light: pt, baseIntensity: intensity });
    return pt;
  }
  addInteriorLight(-7.2, 4.1, -4.5, 0xfff2dc, isGuideMode ? 1.35 : 0.95, 18);
  addInteriorLight(0.0,  4.3, -4.5, 0xf4f8ff, isGuideMode ? 1.35 : 0.90, 18);
  addInteriorLight(7.2,  4.1, -4.5, 0xf4f7fb, isGuideMode ? 1.30 : 0.90, 18);
  addInteriorLight(0.0,  4.1, -13.5, 0xf2f7ff, isGuideMode ? 1.30 : 0.85, 18);

  const exteriorWholeGroup = new THREE.Group();
  const groundCoreGroup = new THREE.Group();
  const wingInteriorsGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  const dimsExteriorGroup = new THREE.Group();
  const dimsInteriorGroup = new THREE.Group();
  const winterGroup = new THREE.Group();
  const animGroup = new THREE.Group();
  scene.add(groundCoreGroup, wingInteriorsGroup, exteriorWholeGroup, ceilingGroup, dimsExteriorGroup, dimsInteriorGroup, winterGroup, animGroup);

  // Real Purchasable PBR Textures Loader (scraped from Dongpeng IW, Fujian G654, Lienchy/Foshan 304 & Gunmetal, Nanjing Yuhuashi, Sika PurCem)
  const texLoader = new THREE.TextureLoader();
  function loadTileTex(path, repX, repY, isColor = true) {
    const t = texLoader.load(path);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repX, repY);
    t.anisotropy = 8;
    if (isColor && THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    return t;
  }
  const realSilverMap    = loadTileTex("./materials/tex_304_brushed_silver.jpg", 2, 2);
  const realSilverBump   = loadTileTex("./materials/tex_304_brushed_bump.jpg", 2, 2, false);
  const realGunmetalMap  = loadTileTex("./materials/tex_gunmetal_louver.jpg", 1, 2);
  const realTravMap      = loadTileTex("./materials/tex_dongpeng_travertine.jpg", 2, 1.5);
  const realTravBump     = loadTileTex("./materials/tex_dongpeng_travertine_bump.jpg", 2, 1.5, false);
  const realG654Map      = loadTileTex("./materials/tex_g654_granite.jpg", 4, 2);
  const realG654Bump     = loadTileTex("./materials/tex_g654_granite_bump.jpg", 4, 2, false);
  const realRampMap      = loadTileTex("./materials/tex_g654_ramp.jpg", 2, 1);
  const realPebbleMap    = loadTileTex("./materials/tex_yuhuashi_pebbles.jpg", 2, 6);
  const realPebbleBump   = loadTileTex("./materials/tex_yuhuashi_pebbles_bump.jpg", 2, 6, false);
  const realSikaBump     = loadTileTex("./materials/tex_sika_purcem_bump.jpg", 8, 4, false);

  // Materials (Upgraded to REAL Purchasable PBR Swatches with Studio Environment Reflections!)
  const matBrushedSilver = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, map: realSilverMap, bumpMap: realSilverBump, bumpScale: 0.008, metalness: 0.62, roughness: 0.28, envMapIntensity: 1.25 });
  const matGunmetal = new THREE.MeshStandardMaterial({ color: 0x5c6674, map: realGunmetalMap, metalness: 0.48, roughness: 0.38, envMapIntensity: 0.95 });
  const matDarkCharcoal = new THREE.MeshStandardMaterial({ color: 0x1e242c, metalness: 0.25, roughness: 0.82 });
  const matWhiteWall = new THREE.MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.62, metalness: 0.04 });
  const matTravertine = new THREE.MeshStandardMaterial({ color: 0xeee9e0, map: realTravMap, bumpMap: realTravBump, bumpScale: 0.018, roughness: 0.56, metalness: 0.04 });
  const matConcrete = new THREE.MeshStandardMaterial({ color: 0xc8ccd2, roughness: 0.82, metalness: 0.05 });
  const matG654Granite = new THREE.MeshStandardMaterial({ color: 0xd8dce2, map: realG654Map, bumpMap: realG654Bump, bumpScale: 0.022, roughness: 0.86, metalness: 0.04 });
  const matGlassClear = new THREE.MeshPhysicalMaterial({
    color: 0xdcf0ff, transparent: true, opacity: 0.26, roughness: 0.06, metalness: 0.12, side: THREE.DoubleSide
  });
  const matGlassDark = new THREE.MeshPhysicalMaterial({
    color: 0x1d344a, transparent: true, opacity: 0.52, roughness: 0.12, metalness: 0.35
  });
  const matLedWarm = new THREE.MeshBasicMaterial({ color: 0xfff2d4 });
  const matLedCool = new THREE.MeshBasicMaterial({ color: 0xf0f8ff });
  const matLedCyan = new THREE.MeshBasicMaterial({ color: 0x38e2eb });
  const matCarton = new THREE.MeshStandardMaterial({ color: 0xb98a5b, roughness: 0.86 });
  const matWoodPallet = new THREE.MeshStandardMaterial({ color: 0x9c7246, roughness: 0.9 });
  const matPlantDark = new THREE.MeshStandardMaterial({ color: 0x275d32, roughness: 0.72 });
  const matPlantLight = new THREE.MeshStandardMaterial({ color: 0x45884a, roughness: 0.68 });
  const matPebbleWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, map: realPebbleMap, bumpMap: realPebbleBump, bumpScale: 0.035, roughness: 0.88 });
  const matStoneGrey = new THREE.MeshStandardMaterial({ color: 0x9fa5ad, map: realG654Map, roughness: 0.72 });
  const matStoneLight = new THREE.MeshStandardMaterial({ color: 0xe6e4df, roughness: 0.65 });

  function makeCanvasTex(w, h, drawFn) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return { tex, canvas: c, ctx };
  }

  function makeTextSprite(text, bgColor, textColor, borderColor, fontSize, depthTest = false, canvasW = 512) {
    const { tex } = makeCanvasTex(canvasW, 112, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = bgColor || "rgba(12, 20, 34, 0.9)";
      const r = 18;
      ctx.beginPath();
      ctx.moveTo(r, 8); ctx.lineTo(w - r, 8); ctx.quadraticCurveTo(w - 8, 8, w - 8, r);
      ctx.lineTo(w - 8, h - r); ctx.quadraticCurveTo(w - 8, h - 8, w - r, h - 8);
      ctx.lineTo(r, h - 8); ctx.quadraticCurveTo(8, h - 8, 8, h - r);
      ctx.lineTo(8, r); ctx.quadraticCurveTo(8, 8, r, 8);
      ctx.closePath(); ctx.fill();
      if (borderColor) { ctx.strokeStyle = borderColor; ctx.lineWidth = 5; ctx.stroke(); }
      ctx.fillStyle = textColor || "#ffffff";
      ctx.font = `bold ${fontSize || 38}px "Microsoft YaHei", sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(text, w / 2, h / 2 + 2);
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest }));
    if (!depthTest) sp.renderOrder = 999;
    return sp;
  }

  function addBox(parent, w, h, d, x, y, z, mat, castShadow = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.castShadow = castShadow; m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  const matTravertineVeined = new THREE.MeshStandardMaterial({
    color: 0xf6f1e8, map: realTravMap, bumpMap: realTravBump, bumpScale: 0.022, roughness: 0.54, metalness: 0.04
  });

  // ---------- 1. EXTERIOR PLAZA AT REAL -0.70m HEIGHT DROP! ----------
  const DROP_H = 0.70; // REAL 70cm elevation drop!
  const plazaBase = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 210),
    new THREE.MeshStandardMaterial({ color: isGuideMode ? 0xdce2ea : 0x202938, roughness: 0.94 })
  );
  plazaBase.rotation.x = -Math.PI / 2;
  plazaBase.position.set(0, -DROP_H - 0.04, -8);
  plazaBase.receiveShadow = true;
  scene.add(plazaBase);

  if (!isGuideMode) {
    const gridHelper = new THREE.GridHelper(180, 36, 0x31435c, 0x243144);
    gridHelper.position.set(0, -DROP_H - 0.02, -8);
    scene.add(gridHelper);
  }

  const plazaTex = makeCanvasTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#c2c7ce"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(70,80,95,0.20)"; ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }).tex;
  plazaTex.wrapS = plazaTex.wrapT = THREE.RepeatWrapping;
  plazaTex.repeat.set(3, 1.5);
  addBox(groundCoreGroup, 96, 0.08, 22, 0, -DROP_H, 10.5,
    new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.78 }), false);

  // ---------- 2. FRONT APRON (0.70m HIGH, REAL G654 FLAMED GRANITE), 5 STEPS, LEFT ADA RAMP, AND ★ NEW 13.0m PARALLEL HEAVY-CARGO RAMP! ----------
  addBox(groundCoreGroup, 21.6, DROP_H, 3.6, 0, -DROP_H / 2, 1.8, matG654Granite, false);

  // Left Existing Accessible Ramp along West side (X = -10.8..-3.6, parallel slope down toward West)
  const leftRampLen = 7.2;
  const leftRampMesh = new THREE.Mesh(
    new THREE.BoxGeometry(leftRampLen, 0.16, 2.4),
    matG654Granite
  );
  leftRampMesh.position.set(-7.2, -DROP_H / 2, 4.8);
  leftRampMesh.rotation.z = Math.atan2(DROP_H, leftRampLen); // rises from west(-10.8) up to -3.6!
  leftRampMesh.receiveShadow = true;
  groundCoreGroup.add(leftRampMesh);
  // Retaining wall under left ramp
  addBox(groundCoreGroup, leftRampLen, DROP_H * 0.48, 2.38, -7.2, -DROP_H * 0.76, 4.8, matG654Granite, false);

  // Front Center 5 Granite Steps (5 steps × 14cm = 70cm drop! Real G654 flamed granite)
  for (let s = 0; s < 5; s++) {
    const sh = DROP_H - s * (DROP_H / 5);
    addBox(groundCoreGroup, 5.2, sh, 0.36, -1.2, -DROP_H + sh / 2, 3.78 + s * 0.36, matG654Granite, false);
  }

  // ★ V3 NEW 70cm HEIGHT HEAVY-CARGO ALONG-WALL RAMP (1:18.5 = 5.4%, LENGTH = 13.0m, WIDTH = 2.8m!)
  const rampLen = 13.0;
  const rampW = 2.8;
  const rampCenterX = 3.6 + rampLen / 2; // 10.1
  const rampZ = 5.0;
  addBox(groundCoreGroup, 2.8, DROP_H, rampW, 2.5, -DROP_H / 2, rampZ, matG654Granite, false);

  const rampShape = new THREE.Shape();
  rampShape.moveTo(0, -DROP_H);
  rampShape.lineTo(rampLen, -DROP_H);
  rampShape.lineTo(0, 0);
  rampShape.closePath();
  const rampExtrude = new THREE.ExtrudeGeometry(rampShape, { depth: rampW, bevelEnabled: false });
  const heavyRampMesh = new THREE.Mesh(rampExtrude, matG654Granite);
  heavyRampMesh.position.set(3.6, 0, rampZ - rampW / 2);
  heavyRampMesh.receiveShadow = true;
  heavyRampMesh.castShadow = true;
  groundCoreGroup.add(heavyRampMesh);

  // Protective low concrete safety curb + clean anti-slip textured top deck + sleek gunmetal guardrail
  const slopeAngle = Math.atan2(DROP_H, rampLen);
  const railLen = Math.hypot(rampLen, DROP_H);
  const rampDeckMesh = new THREE.Mesh(
    new THREE.BoxGeometry(railLen, 0.03, rampW - 0.06),
    new THREE.MeshStandardMaterial({ map: realRampMap, bumpMap: realG654Bump, bumpScale: 0.028, roughness: 0.88 })
  );
  rampDeckMesh.position.set(rampCenterX, -DROP_H / 2 + 0.015, rampZ);
  rampDeckMesh.rotation.z = -slopeAngle;
  rampDeckMesh.receiveShadow = true;
  groundCoreGroup.add(rampDeckMesh);
  const railBar = new THREE.Mesh(new THREE.BoxGeometry(railLen, 0.08, 0.08), matGunmetal);
  railBar.position.set(rampCenterX, -DROP_H / 2 + 0.92, rampZ + rampW / 2 - 0.08);
  railBar.rotation.z = -slopeAngle;
  groundCoreGroup.add(railBar);
  const railMid = new THREE.Mesh(new THREE.BoxGeometry(railLen, 0.05, 0.05), matBrushedSilver);
  railMid.position.set(rampCenterX, -DROP_H / 2 + 0.48, rampZ + rampW / 2 - 0.08);
  railMid.rotation.z = -slopeAngle;
  groundCoreGroup.add(railMid);
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const px = 3.6 + t * rampLen;
    const py = -t * DROP_H;
    addBox(groundCoreGroup, 0.07, 0.95, 0.07, px, py + 0.475, rampZ + rampW / 2 - 0.08, matGunmetal);
  }

  // Dark Charcoal F6 Entrance Mat outside Left 2m Staff Door
  const matTex = makeCanvasTex(512, 320, (ctx, w, h) => {
    ctx.fillStyle = "#323842"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#485260"; ctx.lineWidth = 10; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = "#e4ebf5"; ctx.font = 'bold 84px "Microsoft YaHei", sans-serif'; ctx.textAlign = "center";
    ctx.fillText("F6", w / 2, h / 2 - 12);
    ctx.font = '600 28px "Microsoft YaHei", sans-serif'; ctx.fillStyle = "#aebdcb";
    ctx.fillText("NORTHEAST HOSIERY · SMART HQ", w / 2, h / 2 + 56);
  }).tex;
  addBox(groundCoreGroup, 2.4, 0.03, 1.8, -2.52, 0.015, 1.25,
    new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.95 }), false);

  // ---------- 3. LOBBY & ELEVATOR HALL FLOOR ----------
  addBox(groundCoreGroup, 21.6, DROP_H, 9.0, 0, -DROP_H / 2, -4.5, matConcrete, false);
  addBox(groundCoreGroup, 14.4, DROP_H, 18.0, 0, -DROP_H / 2, -18.0, matConcrete, false);

  const lobbyFloorTex = makeCanvasTex(2160, 900, (ctx, w, h) => {
    ctx.fillStyle = "#8d949e"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(55,62,72,0.14)"; ctx.lineWidth = 2;
    for (let x = 0; x <= w; x += 180) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += 180) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    const mx = (x) => (x + 10.8) * 100;
    const mz = (z) => (z + 9.0) * 100;

    ctx.fillStyle = "#bebbb4"; ctx.fillRect(mx(-10.8), 0, 720, h);
    ctx.fillStyle = "#818993"; ctx.fillRect(mx(4.8), mz(-6.8), 570, 580);
    ctx.strokeStyle = "#e6b43c"; ctx.lineWidth = 5; ctx.setLineDash([18, 12]);
    ctx.strokeRect(mx(5.0), mz(-6.6), 530, 540); ctx.setLineDash([]);
    ctx.fillStyle = "rgba(255,255,255,0.78)"; ctx.font = 'bold 42px "Microsoft YaHei", sans-serif';
    ctx.fillText("A1 规范待转区", mx(6.0), mz(-5.8));

    // Left Blue Staff Walkway — curves cleanly NORTH of the soft divider (Z=-6.9) into the 3.6m portal (X=-1.68..-0.68)!
    ctx.fillStyle = "#365474";
    ctx.beginPath();
    ctx.moveTo(mx(-3.55), mz(0));
    ctx.lineTo(mx(-3.55), mz(-6.95));
    ctx.quadraticCurveTo(mx(-3.55), mz(-8.15), mx(-1.68), mz(-8.55));
    ctx.lineTo(mx(-1.68), mz(-9.0));
    ctx.lineTo(mx(-0.68), mz(-9.0));
    ctx.lineTo(mx(-0.68), mz(-8.35));
    ctx.quadraticCurveTo(mx(-0.68), mz(-7.45), mx(-1.50), mz(-6.95));
    ctx.lineTo(mx(-1.50), mz(0));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#edf4fc"; ctx.lineWidth = 10; ctx.stroke();
    ctx.fillStyle = "#edf4fc";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(mx(-3.38) + i * 30, mz(-1.45), 16, 90);
    }
    const px = mx(-2.52), py = mz(-3.5);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(px, py - 32, 13, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 11; ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(px, py - 15); ctx.lineTo(px, py + 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px - 22, py + 4); ctx.lineTo(px, py - 10); ctx.lineTo(px + 22, py + 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px - 18, py + 46); ctx.lineTo(px, py + 14); ctx.lineTo(px + 20, py + 46); ctx.stroke();

    // Center-Right AGV Lane — smoothly aligns to center of 3.6m portal (X=-0.62..+0.62) BEFORE Z=-9.0!
    ctx.fillStyle = "#949da8";
    ctx.beginPath();
    ctx.moveTo(mx(-0.50), mz(0));
    ctx.lineTo(mx(-0.50), mz(-6.6));
    ctx.lineTo(mx(-0.62), mz(-8.3));
    ctx.lineTo(mx(-0.62), mz(-9.0));
    ctx.lineTo(mx(0.62), mz(-9.0));
    ctx.lineTo(mx(0.62), mz(-8.3));
    ctx.lineTo(mx(1.36), mz(-6.6));
    ctx.lineTo(mx(1.36), mz(0));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#22c7d0"; ctx.lineWidth = 10; ctx.stroke();
    ctx.strokeStyle = "#32dce4"; ctx.lineWidth = 10;
    for (let z = -1.6; z >= -6.2; z -= 2.1) {
      const cx = mx(0.43), cy = mz(z);
      for (let off of [-14, 12]) {
        ctx.beginPath(); ctx.moveTo(cx - 30, cy + off + 16); ctx.lineTo(cx, cy + off - 12); ctx.lineTo(cx + 30, cy + off + 16); ctx.stroke();
      }
    }

    // Far-Right Manual Freight Lane — curves cleanly BEFORE Z=-9.0 into the right side of the 3.6m portal (X=+0.68..+1.68)!
    ctx.fillStyle = "#7c848e";
    ctx.beginPath();
    ctx.moveTo(mx(1.40), mz(0));
    ctx.lineTo(mx(1.40), mz(-6.4));
    ctx.quadraticCurveTo(mx(1.40), mz(-7.2), mx(0.68), mz(-8.2));
    ctx.lineTo(mx(0.68), mz(-9.0));
    ctx.lineTo(mx(1.68), mz(-9.0));
    ctx.lineTo(mx(1.68), mz(-8.55));
    ctx.quadraticCurveTo(mx(3.50), mz(-8.1), mx(3.50), mz(-6.4));
    ctx.lineTo(mx(3.50), mz(0));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#eab308"; ctx.lineWidth = 10; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    for (let z = -1.8; z >= -6.2; z -= 2.2) {
      const cx = mx(2.45), cy = mz(z);
      ctx.beginPath();
      ctx.moveTo(cx, cy - 48); ctx.lineTo(cx + 28, cy - 8); ctx.lineTo(cx + 11, cy - 8);
      ctx.lineTo(cx + 11, cy + 44); ctx.lineTo(cx - 11, cy + 44); ctx.lineTo(cx - 11, cy - 8);
      ctx.lineTo(cx - 28, cy - 8); ctx.closePath(); ctx.fill();
    }
  }).tex;

  const lobbyFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(21.6, 9.0),
    new THREE.MeshStandardMaterial({ map: lobbyFloorTex, bumpMap: realSikaBump, bumpScale: 0.015, roughness: 0.78, metalness: 0.04 })
  );
  lobbyFloor.rotation.x = -Math.PI / 2; lobbyFloor.position.set(0, 0.012, -4.5); lobbyFloor.receiveShadow = true;
  groundCoreGroup.add(lobbyFloor);

  // Elevator Hall Floor — seamlessly joins the 3.6m portal entry lanes at Z=-9.0!
  const elevFloorTex = makeCanvasTex(720, 900, (ctx, w, h) => {
    ctx.fillStyle = "#8d949e"; ctx.fillRect(0, 0, w, h);
    const ex = (x) => (x + 3.6) * 100;
    const ez = (z) => (z + 18.0) * 100;
    // Left Blue Staff Zone (enters at X=-1.68..-0.68, flares left to Left-Front Passenger Elevator!)
    ctx.fillStyle = "#365474";
    ctx.beginPath();
    ctx.moveTo(ex(-0.68), ez(-9.0));
    ctx.lineTo(ex(-1.68), ez(-9.0));
    ctx.quadraticCurveTo(ex(-1.85), ez(-10.3), ex(-3.6), ez(-10.6));
    ctx.lineTo(ex(-3.6), ez(-13.8));
    ctx.lineTo(ex(-1.65), ez(-13.8));
    ctx.quadraticCurveTo(ex(-0.68), ez(-13.8), ex(-0.68), ez(-12.6));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#edf4fc"; ctx.lineWidth = 9; ctx.stroke();

    // Center AGV Cyan Zone (enters at X=-0.62..+0.62 straight to Rear x2 AGV Elevators!)
    ctx.fillStyle = "#9da7b3"; ctx.fillRect(ex(-0.62), ez(-16.9), 124, 790); ctx.fillRect(ex(-3.6), ez(-16.9), 720, 190);
    ctx.strokeStyle = "#22c7d0"; ctx.lineWidth = 10; ctx.strokeRect(ex(-0.62), ez(-15.0), 124, 600);
    ctx.beginPath(); ctx.moveTo(0, ez(-16.9)); ctx.lineTo(w, ez(-16.9)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, ez(-15.0)); ctx.lineTo(ex(-0.62), ez(-15.0)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex(0.62), ez(-15.0)); ctx.lineTo(w, ez(-15.0)); ctx.stroke();
    ctx.strokeStyle = "#32dce4"; ctx.lineWidth = 9;
    for (let z = -10.5; z >= -15.5; z -= 1.8) {
      const cx = ex(0), cy = ez(z);
      ctx.beginPath(); ctx.moveTo(cx - 24, cy + 12); ctx.lineTo(cx, cy - 10); ctx.lineTo(cx + 24, cy + 12); ctx.stroke();
    }
    // Right Yellow Manual Freight Zone (enters at X=+0.68..+1.68, curves cleanly right to Right-Front Freight Elevator!)
    ctx.strokeStyle = "#eab308"; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(ex(1.18), ez(-9.0)); ctx.lineTo(ex(1.18), ez(-11.2));
    ctx.quadraticCurveTo(ex(1.18), ez(-12.35), ex(2.4), ez(-12.35)); ctx.lineTo(ex(3.6), ez(-12.35)); ctx.stroke();
  }).tex;
  const elevFloor = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 9.0), new THREE.MeshStandardMaterial({ map: elevFloorTex, bumpMap: realSikaBump, bumpScale: 0.015, roughness: 0.78, metalness: 0.04 }));
  elevFloor.rotation.x = -Math.PI / 2; elevFloor.position.set(0, 0.012, -13.5); elevFloor.receiveShadow = true;
  groundCoreGroup.add(elevFloor);
  addBox(groundCoreGroup, 14.4, 0.02, 9.0, 0, 0.01, -22.5, new THREE.MeshStandardMaterial({ color: 0xbac0c8, roughness: 0.8 }), false);

  // ---------- 4. COLUMNS & ★ EXPLICIT DOUBLE-LAYER THERMAL AIRLOCK DOORS (NORTHEAST WINTER!) ----------
  const colXs = [-10.8, -3.6, 3.6, 10.8];
  const colH = 5.6;

  function addCurvedSilverColumn(parent, x, z, h, radius) {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.4, h, radius * 1.4), matBrushedSilver);
    core.position.y = h / 2; core.castShadow = true; core.receiveShadow = true; g.add(core);
    const cylGeo = new THREE.CylinderGeometry(radius * 0.45, radius * 0.45, h, 16);
    for (let sx of [-1, 1]) for (let sz of [-1, 1]) {
      const c = new THREE.Mesh(cylGeo, matBrushedSilver);
      c.position.set(sx * radius * 0.48, h / 2, sz * radius * 0.48); c.castShadow = true; g.add(c);
    }
    for (let y = 1.2; y < h - 0.5; y += 1.35) {
      const ring = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.92, 0.03, radius * 1.92), matGunmetal);
      ring.position.y = y; g.add(ring);
    }
    g.position.set(x, 0, z); parent.add(g);
    return g;
  }

  colXs.forEach((x) => {
    addCurvedSilverColumn(groundCoreGroup, x, 0.0, colH, 0.42);
    addBox(groundCoreGroup, 0.65, colH, 0.65, x, colH / 2, -9.0, matTravertine);
  });

  const f6ColTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = "#e6eef7";
    ctx.shadowColor = "rgba(80,220,235,0.75)"; ctx.shadowBlur = 18;
    ctx.font = '800 140px "Microsoft YaHei", sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("F6", w / 2, h / 2);
  }).tex;
  const f6ColSign = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshBasicMaterial({ map: f6ColTex, transparent: true }));
  f6ColSign.position.set(-3.6, 3.25, 0.66);
  groundCoreGroup.add(f6ColSign);

  // Outer Sculpted Silver Portal (Z = 0..+0.72) + ★ VISIBLE INNER SECOND DOOR FRAME AT Z = -2.35 (DOUBLE THERMAL VESTIBULE!)
  const portalDepth = 0.75, portalH = 3.75;
  addBox(groundCoreGroup, 0.24, portalH, portalDepth, -3.45, portalH / 2, portalDepth / 2 - 0.08, matBrushedSilver);
  addBox(groundCoreGroup, 0.24, portalH, portalDepth,  3.45, portalH / 2, portalDepth / 2 - 0.08, matBrushedSilver);
  addBox(groundCoreGroup, 0.86, portalH - 0.15, portalDepth * 0.8, -1.0, (portalH - 0.15) / 2, portalDepth * 0.3, matBrushedSilver);
  addBox(groundCoreGroup, 7.14, 0.42, portalDepth + 0.14, 0, portalH - 0.1, portalDepth / 2 - 0.02, matBrushedSilver);
  addBox(groundCoreGroup, 6.8, 0.04, 0.08, 0, portalH - 0.32, 0.34, matLedWarm, false);

  // Airlock Glass Vestibule Ceiling & Side Walls (Z = 0..-2.35) clearly readable as a DOUBLE-LAYER THERMAL CHAMBER!
  const airlockD = 2.35;
  addBox(groundCoreGroup, 6.9, 0.12, airlockD, 0, 3.40, -airlockD / 2, matBrushedSilver); // vestibule soffit roof
  addBox(groundCoreGroup, 0.08, 3.35, airlockD, -3.45, 1.675, -airlockD / 2, matGlassClear, false);
  addBox(groundCoreGroup, 0.08, 3.35, airlockD, -1.48, 1.675, -airlockD / 2, matGlassClear, false); // divider inside vestibule
  addBox(groundCoreGroup, 0.08, 3.35, airlockD, -0.52, 1.675, -airlockD / 2, matGlassClear, false);
  addBox(groundCoreGroup, 0.08, 3.35, airlockD,  3.45, 1.675, -airlockD / 2, matGlassClear, false);
  // Sleek slim metallic framing on BOTH Outer (Z=+0.05) AND Inner (Z=-2.35) double doors — animated bi-parting panels!
  const airlockDoors = [];
  for (let dz of [0.05, -airlockD]) {
    // Left 2m Staff Double Sliding Doors (bi-parting leaves)
    addBox(groundCoreGroup, 1.98, 0.16, 0.14, -2.48, 3.26, dz, matBrushedSilver);
    const sL = new THREE.Group();
    addBox(sL, 0.96, 3.18, 0.05, 0, 1.59, 0, matGlassClear, false);
    addBox(sL, 0.04, 3.18, 0.08, 0.46, 1.59, 0, matBrushedSilver, false);
    addBox(sL, 0.96, 0.06, 0.07, 0, 1.35, 0, new THREE.MeshBasicMaterial({ color: 0xf4f8fc }), false);
    sL.position.set(-2.96, 0, dz); groundCoreGroup.add(sL);
    const sR = new THREE.Group();
    addBox(sR, 0.96, 3.18, 0.05, 0, 1.59, 0, matGlassClear, false);
    addBox(sR, 0.04, 3.18, 0.08, -0.46, 1.59, 0, matBrushedSilver, false);
    addBox(sR, 0.96, 0.06, 0.07, 0, 1.35, 0, new THREE.MeshBasicMaterial({ color: 0xf4f8fc }), false);
    sR.position.set(-2.00, 0, dz); groundCoreGroup.add(sR);
    airlockDoors.push({ type: "staff", z: dz, left: sL, right: sR, baseL: -2.96, baseR: -2.00, maxSlide: 0.72, openAmt: 0 });

    // Right 4m Cargo/AGV Double Rapid Insulated Sliding Doors (bi-parting leaves)
    addBox(groundCoreGroup, 3.92, 0.22, 0.18, 1.45, 3.28, dz, matGunmetal);
    addBox(groundCoreGroup, 0.08, 3.2, 0.10, -0.46, 1.6, dz, matBrushedSilver, false);
    addBox(groundCoreGroup, 0.08, 3.2, 0.10,  3.36, 1.6, dz, matBrushedSilver, false);
    const cL = new THREE.Group();
    addBox(cL, 1.90, 3.18, 0.06, 0, 1.59, 0, matGlassClear, false);
    addBox(cL, 1.90, 0.26, 0.09, 0, 0.13, 0, matBrushedSilver, false);
    addBox(cL, 0.05, 3.18, 0.09, 0.93, 1.59, 0, matBrushedSilver, false);
    addBox(cL, 1.90, 0.07, 0.08, 0, 1.35, 0, new THREE.MeshBasicMaterial({ color: 0xe6eef5 }), false);
    cL.position.set(0.50, 0, dz); groundCoreGroup.add(cL);
    const cR = new THREE.Group();
    addBox(cR, 1.90, 3.18, 0.06, 0, 1.59, 0, matGlassClear, false);
    addBox(cR, 1.90, 0.26, 0.09, 0, 0.13, 0, matBrushedSilver, false);
    addBox(cR, 0.05, 3.18, 0.09, -0.93, 1.59, 0, matBrushedSilver, false);
    addBox(cR, 1.90, 0.07, 0.08, 0, 1.35, 0, new THREE.MeshBasicMaterial({ color: 0xe6eef5 }), false);
    cR.position.set(2.40, 0, dz); groundCoreGroup.add(cR);
    airlockDoors.push({ type: "cargo", z: dz, left: cL, right: cR, baseL: 0.50, baseR: 2.40, maxSlide: 1.45, openAmt: 0 });
  }
  // Warm interior ceiling strip inside the double airlock chamber (visually illuminates the 2.35m thermal buffer!)
  addBox(groundCoreGroup, 6.4, 0.04, 0.10, 0, 3.32, -airlockD / 2, matLedWarm, false);

  // South Curtain Wall
  addBox(groundCoreGroup, 7.2, colH - portalH, 0.08, 0, portalH + (colH - portalH) / 2, 0, matGlassClear, false);
  addBox(groundCoreGroup, 7.2, colH, 0.08, -7.2, colH / 2, 0, matGlassClear, false);
  addBox(groundCoreGroup, 7.2, colH, 0.08,  7.2, colH / 2, 0, matGlassClear, false);
  for (let mx of [-9.0, -7.2, -5.4, -1.8, 0, 1.8, 5.4, 7.2, 9.0]) {
    const startY = (mx > -3.5 && mx < 3.5) ? portalH : 0;
    const mh = colH - startY;
    addBox(groundCoreGroup, 0.07, mh, 0.12, mx, startY + mh / 2, 0, matGunmetal, false);
  }
  addBox(groundCoreGroup, 21.6, 0.14, 0.16, 0, colH - 0.07, 0, matGunmetal, false);

  function addMinimalPotPlant(parent, x, z, scale = 1.0) {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.26 * scale, 0.56 * scale, 20), matTravertine);
    pot.position.y = 0.28 * scale; pot.castShadow = true; g.add(pot);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * scale, 0.05 * scale, 0.95 * scale, 8), new THREE.MeshStandardMaterial({ color: 0x5c4938 }));
    trunk.position.y = 0.95 * scale; g.add(trunk);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.24 * scale, 10, 8), i % 2 === 0 ? matPlantDark : matPlantLight);
      leaf.scale.set(1.2, 0.45, 0.8);
      leaf.position.set(Math.cos(a) * 0.24 * scale, (1.28 + (i % 3) * 0.16) * scale, Math.sin(a) * 0.24 * scale);
      leaf.castShadow = true; g.add(leaf);
    }
    g.position.set(x, 0, z); parent.add(g);
  }

  function addLowClusterPlant(parent, x, y, z, scale = 0.72) {
    const pg = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const h = (0.48 + (i % 3) * 0.14) * scale;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.08 * scale, h, 5), i % 2 === 0 ? matPlantDark : matPlantLight);
      leaf.position.set(Math.cos(a) * 0.08 * scale, h * 0.46, Math.sin(a) * 0.08 * scale);
      leaf.rotation.z = Math.cos(a) * 0.18; leaf.rotation.x = Math.sin(a) * 0.18;
      leaf.castShadow = true; pg.add(leaf);
    }
    pg.position.set(x, y, z); parent.add(pg);
  }

  // ---------- 5. V4 LEFT WING: TRANSLUCENT BRONZE-GLASS SLATTED TV PARTITION + LANGDI 2009–2026 VIP LOUNGE + MICRO WATER FEATURE + LOW RADIATOR ----------
  // West End Wall (Symmetric position X=-10.8: Roman Travertine + Recessed Backlit Sock Product Display Showcase!)
  addBox(groundCoreGroup, 0.25, colH, 9.0, -10.8, colH / 2, -4.5, matTravertineVeined);
  // Recessed illuminated product display cabinet on West Wall (Z=-3.2..-6.4)
  addBox(groundCoreGroup, 0.24, 2.55, 3.0, -10.60, 2.15, -4.8, new THREE.MeshStandardMaterial({ color: 0x2c2620, roughness: 0.55 }));
  addBox(groundCoreGroup, 0.06, 2.38, 2.84, -10.64, 2.15, -4.8, new THREE.MeshBasicMaterial({ color: 0xffe8c2 }), false);
  for (let sy of [1.42, 2.05, 2.68]) {
    addBox(groundCoreGroup, 0.28, 0.05, 2.86, -10.56, sy, -4.8, matTravertineVeined);
    for (let sz = -3.75; sz >= -5.85; sz -= 0.70) {
      // Stylized Langdi athletic sock display stand
      addBox(groundCoreGroup, 0.14, 0.34, 0.10, -10.52, sy + 0.19, sz, (Math.abs(sz) > 4.6 ? matDarkCharcoal : matWhiteWall));
      addBox(groundCoreGroup, 0.16, 0.08, 0.22, -10.52, sy + 0.07, sz + 0.04, matGunmetal);
    }
  }
  addBox(groundCoreGroup, 0.05, 4.2, 0.05, -10.64, 2.15, -3.12, matLedWarm, false);
  addBox(groundCoreGroup, 0.05, 4.2, 0.05, -10.64, 2.15, -6.48, matLedWarm, false);

  // North-Left Feature Wall (X=-10.6..-5.7, Z=-8.85): 浪迪袜业 2009-2026 创业历程 Backlit Travertine Wall!
  addBox(groundCoreGroup, 5.1, 4.4, 0.26, -8.25, 2.2, -8.85, matTravertineVeined);
  addBox(groundCoreGroup, 4.9, 0.06, 0.10, -8.25, 4.22, -8.66, matLedWarm, false);
  addBox(groundCoreGroup, 4.7, 0.05, 0.08, -8.25, 1.35, -8.66, matLedWarm, false);
  const langdiWallTex = makeCanvasTex(1024, 480, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#3c3127";
    ctx.font = '800 54px "Microsoft YaHei", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("浪迪袜业 · 2009–2026 创业历程", w / 2, 118);
    ctx.strokeStyle = "#d9a452"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(110, 236); ctx.lineTo(w - 110, 236); ctx.stroke();
    const pts = [[220, "2009", "创业启航"], [512, "2016", "智造升级"], [804, "2026", "F6 智造总部"]];
    pts.forEach(([x, yr, sub]) => {
      ctx.fillStyle = "#fff8e8"; ctx.beginPath(); ctx.arc(x, 236, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#b8863b"; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = "#2f2720"; ctx.font = '800 42px "Microsoft YaHei", sans-serif'; ctx.fillText(yr, x, 310);
      ctx.fillStyle = "#52463a"; ctx.font = '700 30px "Microsoft YaHei", sans-serif'; ctx.fillText(sub, x, 362);
    });
  }).tex;
  const langdiWallPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.15), new THREE.MeshBasicMaterial({ map: langdiWallTex, transparent: true }));
  langdiWallPlane.position.set(-8.25, 2.55, -8.68);
  groundCoreGroup.add(langdiWallPlane);

  // F6 Logo Pier beside 3.6m Portal (X=-4.75, Z=-8.82)
  addBox(groundCoreGroup, 2.15, 4.4, 0.28, -4.75, 2.2, -8.82, matTravertineVeined);
  for (let lx = -5.75; lx <= -5.25; lx += 0.14) addBox(groundCoreGroup, 0.05, 4.35, 0.16, lx, 2.18, -8.64, matGunmetal);
  const logoWallTex = makeCanvasTex(512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h); ctx.shadowColor = "rgba(255, 224, 150, 0.95)"; ctx.shadowBlur = 20;
    ctx.fillStyle = "#1f2937"; ctx.font = '800 116px "Microsoft YaHei", sans-serif'; ctx.textAlign = "center";
    ctx.fillText("F6", w / 2, 126); ctx.strokeStyle = "#fff5d6"; ctx.lineWidth = 3; ctx.strokeText("F6", w / 2, 126);
    ctx.shadowBlur = 6; ctx.font = '700 28px "Microsoft YaHei", sans-serif'; ctx.fillStyle = "#263244";
    ctx.fillText("东北袜业 · 智慧制造总部", w / 2, 198);
  }).tex;
  const logoWallPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.05), new THREE.MeshBasicMaterial({ map: logoWallTex, transparent: true }));
  logoWallPlane.position.set(-4.52, 2.75, -8.64); groundCoreGroup.add(logoWallPlane);

  // ★ V4 FREESTANDING TRANSLUCENT BRONZE-GLASS + GUNMETAL SLATTED PARTITION HOLDING 98" TECH TV!
  // Placed at X=-4.95, Z=-1.65..-6.35 (leaves open sunlit sightline at Z=0..-1.65 AND wide VIP lounge doorway at Z=-6.35..-8.8!)
  const matBronzeGlass = new THREE.MeshPhysicalMaterial({
    color: 0x7a5430, transparent: true, opacity: 0.44, roughness: 0.10, metalness: 0.28, side: THREE.DoubleSide
  });
  const partX = -4.95, partZ0 = -1.65, partZ1 = -6.35, partLen = partZ0 - partZ1, partZMid = (partZ0 + partZ1) / 2;
  addBox(groundCoreGroup, 0.12, 0.12, partLen + 0.1, partX, 0.06, partZMid, matGunmetal);
  addBox(groundCoreGroup, 0.12, 0.12, partLen + 0.1, partX, 3.85, partZMid, matGunmetal);
  addBox(groundCoreGroup, 0.04, 3.74, partLen, partX, 1.96, partZMid, matBronzeGlass, false);
  // Rhythmic dark gunmetal vertical open slats flanking the 98" TV
  for (let sz = partZ0; sz >= partZ1; sz -= 0.17) {
    if (sz < -2.65 && sz > -5.35) continue; // Keep center TV glass bay clear
    addBox(groundCoreGroup, 0.09, 3.74, 0.045, partX, 1.96, sz, matGunmetal);
  }
  addBox(groundCoreGroup, 0.12, 3.78, 0.08, partX, 1.96, partZ0, matGunmetal);
  addBox(groundCoreGroup, 0.12, 3.78, 0.08, partX, 1.96, partZ1, matGunmetal);
  addBox(groundCoreGroup, 0.06, 0.04, partLen, partX + 0.05, 0.03, partZMid, matLedWarm, false);

  // Live Animated 98" Smart Factory Command TV mounted on the Lobby-Facing East side of the Bronze Glass Partition!
  const tvCanvasObj = makeCanvasTex(768, 432, () => {});
  function redrawTV(timeSec) {
    const { ctx, canvas } = tvCanvasObj;
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = "#0b192c"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#22d3ee"; ctx.lineWidth = 4; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = "#67e8f9"; ctx.font = 'bold 26px "Microsoft YaHei", sans-serif'; ctx.textAlign = "left";
    ctx.fillText("浪迪袜业 F6 智慧工厂实时指挥中心", 28, 46);
    ctx.fillStyle = "#94a3b8"; ctx.font = '18px "Microsoft YaHei", sans-serif'; ctx.textAlign = "right";
    ctx.fillText("智能仓 AGV 调度中 ● LIVE", w - 28, 46);
    const kpis = [["在运行智能袜机", "4,028 台"], ["今日产出", "386,400 双"], ["智能仓 AGV", "142 单/h"], ["大厅供暖环路", "22.5°C 正常"]];
    kpis.forEach((k, idx) => {
      const bx = 28 + idx * 182;
      ctx.fillStyle = "rgba(30, 58, 95, 0.72)"; ctx.fillRect(bx, 68, 168, 78);
      ctx.fillStyle = "#93c5fd"; ctx.font = '16px "Microsoft YaHei", sans-serif'; ctx.textAlign = "left"; ctx.fillText(k[0], bx + 12, 95);
      ctx.fillStyle = "#ffffff"; ctx.font = 'bold 24px "Microsoft YaHei", sans-serif'; ctx.fillText(k[1], bx + 12, 130);
    });
    ctx.fillStyle = "rgba(15, 32, 56, 0.85)"; ctx.fillRect(28, 162, 430, 236);
    ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4; ctx.beginPath();
    for (let x = 0; x <= 400; x += 12) {
      const y = 280 + Math.sin(x * 0.025 + timeSec * 1.8) * 38 + Math.cos(x * 0.05 - timeSec) * 18;
      if (x === 0) ctx.moveTo(42 + x, y); else ctx.lineTo(42 + x, y);
    }
    ctx.stroke();
    ctx.fillStyle = "rgba(15, 32, 56, 0.85)"; ctx.fillRect(474, 162, 266, 236);
    for (let b = 0; b < 6; b++) {
      const bh = 65 + 75 * (0.5 + 0.5 * Math.sin(timeSec * 1.3 + b * 0.9));
      ctx.fillStyle = b % 2 === 0 ? "#22d3ee" : "#3b82f6";
      ctx.fillRect(496 + b * 39, 378 - bh, 24, bh);
    }
    tvCanvasObj.tex.needsUpdate = true;
  }
  redrawTV(0);
  addBox(groundCoreGroup, 0.10, 1.48, 2.54, partX + 0.08, 2.15, partZMid, matGunmetal);
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.44, 1.38), new THREE.MeshBasicMaterial({ map: tvCanvasObj.tex }));
  tvScreen.position.set(partX + 0.14, 2.15, partZMid); tvScreen.rotation.y = Math.PI / 2;
  groundCoreGroup.add(tvScreen);

  // ★ V4 SEMI-PRIVATE VIP LOUNGE SEATING (Curved Light-Grey Sofa + Travertine Coffee Table + Soft Rug)
  const matSofa = new THREE.MeshStandardMaterial({ color: 0xd8dadf, roughness: 0.85 });
  const matRug  = new THREE.MeshStandardMaterial({ color: 0xc8c3ba, roughness: 0.95 });
  addBox(groundCoreGroup, 3.6, 0.02, 2.8, -7.8, 0.022, -6.35, matRug, false);
  // L-shaped luxury sofa facing east/south
  addBox(groundCoreGroup, 2.75, 0.42, 0.92, -7.75, 0.22, -7.25, matSofa);
  addBox(groundCoreGroup, 2.75, 0.42, 0.22, -7.75, 0.62, -7.60, matSofa);
  addBox(groundCoreGroup, 0.92, 0.42, 1.65, -8.85, 0.22, -6.25, matSofa);
  addBox(groundCoreGroup, 0.22, 0.42, 1.65, -9.20, 0.62, -6.25, matSofa);
  // Low travertine coffee table
  addBox(groundCoreGroup, 1.28, 0.34, 0.88, -7.45, 0.19, -5.85, matTravertineVeined);

  // ★ V4 INDOOR MICRO WATER FEATURE + BONSAI & WHITE PEBBLES (Next to Left South Curtain Wall!)
  const wfX = -8.35, wfZ = -1.75;
  addBox(groundCoreGroup, 3.5, 0.06, 1.95, wfX, 0.04, wfZ, matPebbleWhite, false);
  addBox(groundCoreGroup, 2.65, 0.28, 1.25, wfX + 0.12, 0.16, wfZ, matDarkCharcoal);
  const waterMat = new THREE.MeshPhysicalMaterial({ color: 0x3a6a7a, transparent: true, opacity: 0.72, roughness: 0.08, metalness: 0.22 });
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.05), waterMat);
  waterMesh.rotation.x = -Math.PI / 2; waterMesh.position.set(wfX + 0.12, 0.31, wfZ);
  groundCoreGroup.add(waterMesh);
  // Dark slate cascade stones & sculptural greenery
  addBox(groundCoreGroup, 0.68, 0.26, 0.46, wfX - 0.65, 0.28, wfZ - 0.12, matGunmetal);
  addBox(groundCoreGroup, 0.42, 0.18, 0.34, wfX - 0.55, 0.44, wfZ - 0.14, matDarkCharcoal);
  addMinimalPotPlant(groundCoreGroup, -9.85, -1.85, 1.12);
  addLowClusterPlant(groundCoreGroup, -6.85, 0.06, -1.75, 0.82);
  addMinimalPotPlant(groundCoreGroup, -5.75, -0.85, 0.82); // Open sunlit corner greenery keeping full glass transparency!

  // ★ V4 ZERO-FLOOR-SPACE CONTINUOUS LOW LOUVERED CONVECTOR RADIATORS ALONG BOTH SOUTH CURTAIN WALLS! (20 sections per side)
  function addLowConvectorRadiator(xStart, xEnd, zPos) {
    const len = xEnd - xStart, cx = (xStart + xEnd) / 2;
    addBox(groundCoreGroup, len, 0.38, 0.22, cx, 0.19, zPos, matDarkCharcoal);
    addBox(groundCoreGroup, len + 0.04, 0.04, 0.25, cx, 0.39, zPos, matGunmetal);
    for (let rx = xStart + 0.12; rx < xEnd - 0.08; rx += 0.24) {
      addBox(groundCoreGroup, 0.04, 0.24, 0.04, rx, 0.20, zPos - 0.11, matGunmetal, false);
    }
  }
  addLowConvectorRadiator(-10.55, -3.95, -0.22); // West South Curtain Wall 20-section low convector!
  addLowConvectorRadiator(  3.95,  7.60, -0.22); // East South Curtain Wall low convector!

  // ---------- 6. ★ V3 ITEM 7: SOFT DIVIDER — KEEP 45cm SOLID BASE, REMOVE TALL FENCE, FILL WITH WHITE PEBBLES + VARIED COBBLESTONES! ----------
  const divX = -1.0;
  const divZCenter = -4.80, divLen = 4.2;
  addBox(groundCoreGroup, 0.88, 0.45, divLen, divX, 0.225, divZCenter, matBrushedSilver);
  addBox(groundCoreGroup, 0.94, 0.07, divLen + 0.06, divX, 0.48, divZCenter, matTravertine);
  addBox(groundCoreGroup, 0.78, 0.05, divLen - 0.14, divX, 0.50, divZCenter, matPebbleWhite); // Crisp white small gravel bed!
  addBox(groundCoreGroup, 0.96, 0.03, divLen, divX, 0.04, divZCenter, matLedWarm, false);
  // Varied-size smooth white & natural grey cobblestones arranged artistically (ZERO tall dark fence posts!)
  for (let i = 0; i < 22; i++) {
    const pz = divZCenter - divLen / 2 + 0.35 + (i / 21) * (divLen - 0.7);
    const px = divX + ((i % 3) - 1) * 0.18;
    const rad = 0.07 + (i % 4) * 0.038;
    const cob = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), i % 3 === 0 ? matStoneGrey : matStoneLight);
    cob.scale.set(1.25, 0.55, 1.05);
    cob.position.set(px, 0.52 + rad * 0.25, pz);
    cob.castShadow = true; groundCoreGroup.add(cob);
  }
  // Just 3 restrained low sculptural hardy plant clusters spaced gently among the white pebbles
  for (let pz of [-3.3, -4.8, -6.3]) {
    addLowClusterPlant(groundCoreGroup, divX, 0.52, pz, 0.68);
  }

  // ---------- 7. RIGHT WING: ★ V3 ITEM 5 GLOBAL MARKET & BRAND PARTNER WALL + A1 STAGING + CLEAN EAST WALL ----------
  // East Wall (Travertine + Gunmetal Louvers + 1.2m Stainless Bumper, ZERO messy green wall!)
  addBox(groundCoreGroup, 0.25, colH, 9.0, 10.8, colH / 2, -4.5, matTravertineVeined);
  for (let lz = -2.6; lz >= -6.8; lz -= 0.18) addBox(groundCoreGroup, 0.14, 3.1, 0.06, 10.62, 2.85, lz, matGunmetal);
  addBox(groundCoreGroup, 0.08, 1.20, 8.8, 10.64, 0.60, -4.5, matBrushedSilver);
  addBox(groundCoreGroup, 0.05, 3.1, 0.05, 10.64, 2.85, -2.45, matLedWarm, false);
  addBox(groundCoreGroup, 0.05, 3.1, 0.05, 10.64, 2.85, -6.95, matLedWarm, false);

  // ★ Right North Wall (X = +3.6..+10.8, Z = -8.85): GLOBAL MARKET SALES PLAN + BRAND PARTNERS WALL!
  addBox(groundCoreGroup, 7.1, 4.4, 0.26, 7.2, 2.2, -8.85, matTravertineVeined);
  addBox(groundCoreGroup, 7.0, 1.20, 0.08, 7.2, 0.60, -8.68, matBrushedSilver);
  addBox(groundCoreGroup, 6.8, 0.06, 0.10, 7.2, 4.22, -8.66, matLedWarm, false);

  const brandWallTex = makeCanvasTex(1440, 560, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Subtle dark architectural header strip
    ctx.fillStyle = "rgba(26, 36, 52, 0.88)";
    ctx.fillRect(36, 26, w - 72, 68);
    ctx.fillStyle = "#e8f2fc";
    ctx.font = '700 32px "Microsoft YaHei", sans-serif';
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText("全球市场销售规划  GLOBAL MARKET STRATEGY", 62, 60);
    ctx.fillStyle = "#5ee2e8"; ctx.textAlign = "right";
    ctx.fillText("核心战略合作品牌  PARTNERS", w - 62, 60);

    // Left half: Stylized minimalist World Map dot/route visualization
    ctx.fillStyle = "rgba(32, 46, 66, 0.12)";
    ctx.fillRect(36, 114, 650, 410);
    ctx.strokeStyle = "rgba(32, 46, 66, 0.35)"; ctx.lineWidth = 2;
    ctx.strokeRect(36, 114, 650, 410);
    // Stylized continents
    ctx.fillStyle = "rgba(42, 56, 76, 0.55)";
    const blobs = [
      [155, 225, 85, 52], [215, 365, 48, 72], // Americas
      [365, 200, 62, 42], [380, 325, 58, 70], // Europe & Africa
      [510, 235, 110, 68], [585, 395, 52, 36] // Asia & Australia
    ];
    blobs.forEach(([bx, by, rx, ry]) => {
      ctx.beginPath(); ctx.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    });
    // Glowing radiating supply chain arcs from Liaoyuan China (540, 228)
    const hub = [540, 228];
    const targets = [[165, 215], [360, 195], [590, 235], [515, 275], [585, 390]];
    ctx.strokeStyle = "#0e949c"; ctx.lineWidth = 3;
    targets.forEach(([tx, ty]) => {
      ctx.beginPath(); ctx.moveTo(hub[0], hub[1]);
      ctx.quadraticCurveTo((hub[0] + tx) / 2, Math.min(hub[1], ty) - 45, tx, ty);
      ctx.stroke();
      ctx.fillStyle = "#0e949c"; ctx.beginPath(); ctx.arc(tx, ty, 6, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = "#eab308"; ctx.beginPath(); ctx.arc(hub[0], hub[1], 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1c2a3e"; ctx.font = 'bold 20px "Microsoft YaHei", sans-serif'; ctx.textAlign = "center";
    ctx.fillText("辽源智造总部 · 辐射全球核心零售与运动品牌供应链", 361, 492);

    // Right half: 2x4 Premium Metallic Partner Brand Grid!
    const brands = [
      ["胖东来", "PANG DONGLAI"],
      ["山姆会员商店", "Sam's Club"],
      ["松山棉店", "SONGSHAN COTTON"],
      ["东方甄选", "EAST BUY"],
      ["棉小妹", "MIANXIAOMEI"],
      ["七色纺", "7-COLOR SPIN"],
      ["CHOUCHOU", "STRATEGIC PARTNER"],
      ["VIVICYCLE", "ACTIVE & SPORT"],
    ];
    brands.forEach(([cn, sub], idx) => {
      const col = idx % 2, row = Math.floor(idx / 2);
      const bx = 716 + col * 348, by = 114 + row * 105;
      ctx.fillStyle = "rgba(25, 35, 50, 0.84)";
      ctx.fillRect(bx, by, 332, 90);
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2; ctx.strokeRect(bx, by, 332, 90);
      ctx.fillStyle = "#f8fafc"; ctx.font = 'bold 30px "Microsoft YaHei", sans-serif'; ctx.textAlign = "center";
      ctx.fillText(cn, bx + 166, by + 38);
      ctx.fillStyle = "#7dd3fc"; ctx.font = '600 15px "Microsoft YaHei", sans-serif';
      ctx.fillText(sub, bx + 166, by + 70);
    });
  }).tex;
  const brandWallPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(6.5, 2.55),
    new THREE.MeshBasicMaterial({ map: brandWallTex, transparent: true })
  );
  brandWallPlane.position.set(7.2, 2.75, -8.68);
  groundCoreGroup.add(brandWallPlane);

  // ★ V4 RIGHT-SOUTH CORNER: CURVED SEMI-ARC TRANSPARENT GLASS SECURITY & MAILROOM POD + 18-FIN VERTICAL RADIATOR + A1 PALLETS!
  const podCx = 10.65, podCz = -0.15, podR = 2.88;
  // Curved clear architectural glass enclosure (quarter-arc from East Wall Z=-3.03 to South Curtain Wall X=7.77)
  const podGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(podR, podR, 3.82, 36, 1, true, Math.PI, Math.PI / 2),
    matGlassClear
  );
  podGlass.position.set(podCx, 1.91, podCz);
  groundCoreGroup.add(podGlass);
  // Curved brushed-silver/gunmetal top & bottom arc rings + slim mullions
  for (let ry of [0.04, 3.84]) {
    const arcRing = new THREE.Mesh(
      new THREE.CylinderGeometry(podR + 0.03, podR + 0.03, 0.08, 36, 1, true, Math.PI, Math.PI / 2),
      matGunmetal
    );
    arcRing.position.set(podCx, ry, podCz);
    groundCoreGroup.add(arcRing);
  }
  for (let ang of [Math.PI, Math.PI * 1.18, Math.PI * 1.35, Math.PI * 1.5]) {
    const mx = podCx + Math.sin(ang) * podR, mz = podCz + Math.cos(ang) * podR;
    addBox(groundCoreGroup, 0.06, 3.84, 0.06, mx, 1.92, mz, matGunmetal);
  }
  // Curved floating Roman Travertine parcel & reception counter hugging the inner arc
  const podCounter = new THREE.Mesh(
    new THREE.CylinderGeometry(podR - 0.05, podR - 0.05, 1.02, 32, 1, true, Math.PI + 0.06, Math.PI / 2 - 0.12),
    matTravertineVeined
  );
  podCounter.position.set(podCx, 0.51, podCz); groundCoreGroup.add(podCounter);
  const podCounterCap = new THREE.Mesh(
    new THREE.RingGeometry(podR - 0.62, podR - 0.04, 32, 1, Math.PI / 2, Math.PI / 2),
    matTravertineVeined
  );
  podCounterCap.rotation.x = -Math.PI / 2; podCounterCap.position.set(podCx, 1.03, podCz); groundCoreGroup.add(podCounterCap);
  const podLedArc = new THREE.Mesh(
    new THREE.CylinderGeometry(podR - 0.03, podR - 0.03, 0.04, 32, 1, true, Math.PI + 0.06, Math.PI / 2 - 0.12),
    matLedWarm
  );
  podLedArc.position.set(podCx, 0.06, podCz); groundCoreGroup.add(podLedArc);
  // Small express parcels on curved counter + 8-screen CCTV display flush on East wall inside pod
  addBox(groundCoreGroup, 0.36, 0.24, 0.28, 8.65, 1.15, -1.75, matCarton);
  addBox(groundCoreGroup, 0.28, 0.18, 0.24, 9.20, 1.12, -2.35, matCarton);
  const cctvTex = makeCanvasTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = "#081220"; ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? "#163554" : "#122b44";
      ctx.fillRect(10 + c * 124, 12 + r * 118, 114, 106);
      ctx.strokeStyle = "#38d2dc"; ctx.lineWidth = 2; ctx.strokeRect(10 + c * 124, 12 + r * 118, 114, 106);
      ctx.fillStyle = "#67e8f9"; ctx.font = "bold 14px sans-serif"; ctx.fillText(`CAM-0${r * 4 + c + 1}`, 18 + c * 124, 32 + r * 118);
    }
  }).tex;
  addBox(groundCoreGroup, 0.08, 0.96, 1.68, 10.60, 1.95, -1.60, matGunmetal);
  const cctvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.84), new THREE.MeshBasicMaterial({ map: cctvTex }));
  cctvScreen.position.set(10.54, 1.95, -1.60); cctvScreen.rotation.y = -Math.PI / 2;
  groundCoreGroup.add(cctvScreen);

  // ★ V4 1.8m ULTRA-SLIM 18-FIN DARK GUNMETAL VERTICAL ARCHITECTURAL RADIATOR FLUSH ON EAST WALL (X=+10.62, Z=-4.35)!
  addBox(groundCoreGroup, 0.07, 1.82, 1.15, 10.62, 1.15, -4.35, matDarkCharcoal);
  for (let fz = -3.84; fz >= -4.86; fz -= 0.06) {
    addBox(groundCoreGroup, 0.085, 1.78, 0.025, 10.61, 1.15, fz, matGunmetal);
  }

  // Neat A1 Staging Pallets (clear of the curved security pod!)
  for (let px of [5.35, 6.85, 8.35]) {
    addBox(groundCoreGroup, 1.12, 0.14, 1.12, px, 0.07, -5.85, matWoodPallet);
    addBox(groundCoreGroup, 1.05, 1.12, 1.05, px, 0.70, -5.85, matCarton);
  }

  // ---------- 8. ELEVATOR PORTAL & 4 FACING ELEVATORS + ★ V3 ITEM 6 PRODUCTION SAFETY SIGNAGE! ----------
  addBox(groundCoreGroup, 1.8, colH, 0.35, -2.7, colH / 2, -9.0, matWhiteWall);
  addBox(groundCoreGroup, 1.8, colH, 0.35,  2.7, colH / 2, -9.0, matWhiteWall);
  addBox(groundCoreGroup, 4.1, 1.85, 0.65, 0, 4.65, -9.0, matGunmetal);
  addBox(groundCoreGroup, 0.25, 3.8, 0.65, -1.85, 1.9, -9.0, matGunmetal);
  addBox(groundCoreGroup, 0.25, 3.8, 0.65,  1.85, 1.9, -9.0, matGunmetal);
  for (let bx of [-1.68, 1.68]) {
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 16), matBrushedSilver);
    bol.position.set(bx, 0.475, -8.62); groundCoreGroup.add(bol);
  }

  const portalSignTex = makeCanvasTex(1024, 160, (ctx, w, h) => {
    ctx.fillStyle = "#161d26"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#48586e"; ctx.lineWidth = 6; ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.font = 'bold 40px "Microsoft YaHei", sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#60a5fa"; ctx.fillText("◀ 左前: 员工客梯", 190, h / 2);
    ctx.fillStyle = "#38e2eb"; ctx.fillText("▲ 后排×2: 机器人专梯", 520, h / 2);
    ctx.fillStyle = "#fbbf24"; ctx.fillText("右前: 人工货梯 ▶", 845, h / 2);
  }).tex;
  const portalSign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.56), new THREE.MeshBasicMaterial({ map: portalSignTex }));
  portalSign.position.set(0, 4.12, -8.65); groundCoreGroup.add(portalSign);

  const elevatorDoors = {};
  function buildElevatorShaft(key, side, zCenter, shaftW, labelText, badgeColor) {
    const wallX = side * 3.6, shaftCenterX = side * (3.6 + 1.7);
    const doorW = shaftW > 3.3 ? 1.8 : 1.5, doorH = 2.55;
    addBox(groundCoreGroup, 3.4, 5.2, 0.22, shaftCenterX, 2.6, zCenter - shaftW / 2, matConcrete);
    addBox(groundCoreGroup, 3.4, 5.2, 0.22, shaftCenterX, 2.6, zCenter + shaftW / 2, matConcrete);
    addBox(groundCoreGroup, 0.22, 5.2, shaftW, side * 7.0, 2.6, zCenter, matConcrete);
    addBox(groundCoreGroup, 3.0, 0.08, shaftW - 0.35, shaftCenterX, 0.04, zCenter,
      new THREE.MeshStandardMaterial({ color: key === "emp" ? 0x6b5642 : 0x5c6470, roughness: 0.6 }));

    const pierD = (shaftW - doorW) / 2;
    addBox(groundCoreGroup, 0.28, 5.2, pierD, wallX, 2.6, zCenter - doorW / 2 - pierD / 2, matTravertineVeined);
    addBox(groundCoreGroup, 0.28, 5.2, pierD, wallX, 2.6, zCenter + doorW / 2 + pierD / 2, matTravertineVeined);
    addBox(groundCoreGroup, 0.30, 5.2 - doorH, doorW, wallX, doorH + (5.2 - doorH) / 2, zCenter, matGunmetal);

    const doorMat = key === "emp"
      ? new THREE.MeshStandardMaterial({ color: 0xb89c78, metalness: 0.72, roughness: 0.28 })
      : matBrushedSilver;
    const d1 = addBox(groundCoreGroup, 0.08, doorH, doorW / 2 - 0.02, wallX - side * 0.05, doorH / 2, zCenter - doorW / 4, doorMat);
    const d2 = addBox(groundCoreGroup, 0.08, doorH, doorW / 2 - 0.02, wallX - side * 0.05, doorH / 2, zCenter + doorW / 4, doorMat);
    elevatorDoors[key] = { d1, d2, zCenter, halfW: doorW / 4, openAmt: 0 };

    const elTex = makeCanvasTex(512, 110, (ctx, w, h) => {
      ctx.fillStyle = "#171f2a"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = badgeColor; ctx.fillRect(0, h - 10, w, 10);
      ctx.fillStyle = "#ffffff"; ctx.font = 'bold 42px "Microsoft YaHei", sans-serif';
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(labelText, w / 2, h / 2 - 4);
    }).tex;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(doorW + 0.35, 0.42), new THREE.MeshBasicMaterial({ map: elTex }));
    sign.position.set(wallX - side * 0.18, doorH + 0.38, zCenter);
    sign.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    groundCoreGroup.add(sign);
  }

  buildElevatorShaft("emp",     -1, -12.35, 3.1, "左前员工客梯 (3.1×3.4m)", "#3b82f6");
  buildElevatorShaft("robot1",  -1, -15.85, 3.5, "AGV 机器人专梯 ① (3.5×3.4m)", "#14b8a6");
  buildElevatorShaft("freight",  1, -12.35, 3.1, "右前人工货梯 (3.1×3.4m)", "#f59e0b");
  buildElevatorShaft("robot2",   1, -15.85, 3.5, "AGV 机器人专梯 ② (3.5×3.4m)", "#14b8a6");

  // ★ V3 ITEM 6: SLEEK ILLUMINATED PRODUCTION SAFETY SIGNAGE IN ELEVATOR HALL!
  function addSafetyPlaque(x, y, z, rotY, title, line1, line2, accentHex) {
    const tex = makeCanvasTex(512, 220, (ctx, w, h) => {
      ctx.fillStyle = "#18212e"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = accentHex; ctx.fillRect(0, 0, 14, h);
      ctx.strokeStyle = "#4b5b70"; ctx.lineWidth = 4; ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = accentHex; ctx.font = 'bold 34px "Microsoft YaHei", sans-serif'; ctx.textAlign = "left";
      ctx.fillText(title, 34, 56);
      ctx.fillStyle = "#f1f5f9"; ctx.font = 'bold 28px "Microsoft YaHei", sans-serif';
      ctx.fillText(line1, 34, 122);
      ctx.fillStyle = "#cbd5e1"; ctx.font = '24px "Microsoft YaHei", sans-serif';
      ctx.fillText(line2, 34, 174);
    }).tex;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.50), new THREE.MeshBasicMaterial({ map: tex }));
    pl.position.set(x, y, z); pl.rotation.y = rotY;
    groundCoreGroup.add(pl);
  }
  // Left pier (between Left-Front Passenger & Rear-Left AGV)
  addSafetyPlaque(-3.42, 1.72, -13.95, Math.PI / 2,  "安全生产 · 文明乘梯", "客梯严禁载货", "注意礼让 AGV 通道", "#60a5fa");
  // Right pier (between Right-Front Freight & Rear-Right AGV)
  addSafetyPlaque( 3.42, 1.72, -13.95, -Math.PI / 2, "安全生产 · 货运规范", "货梯限载 · 严禁乘人", "推车减速 · 防夹防撞", "#fbbf24");
  // Rear transom overhead safety banner above glass fire doors
  const rearSafetyTex = makeCanvasTex(1024, 140, (ctx, w, h) => {
    ctx.fillStyle = "#161f2c"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#eab308"; ctx.fillRect(0, h - 8, w, 8);
    ctx.fillStyle = "#f8fafc"; ctx.font = 'bold 38px "Microsoft YaHei", sans-serif';
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("安全生产 · 规范通行 ｜ 人货分流 · 礼让 AGV · 严禁超载", w / 2, h / 2 - 4);
  }).tex;
  const rearSafetyBanner = new THREE.Mesh(new THREE.PlaneGeometry(3.45, 0.48), new THREE.MeshBasicMaterial({ map: rearSafetyTex }));
  rearSafetyBanner.position.set(0, 3.25, -17.82);
  groundCoreGroup.add(rearSafetyBanner);

  addBox(groundCoreGroup, 0.28, 5.2, 1.8, -3.6, 2.6, -9.9, matTravertineVeined);
  addBox(groundCoreGroup, 0.28, 5.2, 1.8,  3.6, 2.6, -9.9, matTravertineVeined);
  addBox(groundCoreGroup, 1.8, 5.2, 0.30, -2.7, 2.6, -18.0, matTravertineVeined);
  addBox(groundCoreGroup, 1.8, 5.2, 0.30,  2.7, 2.6, -18.0, matTravertineVeined);
  addBox(groundCoreGroup, 3.6, 1.5, 0.30,  0,   4.45, -18.0, matGunmetal);
  addBox(groundCoreGroup, 1.7, 2.8, 0.08, -0.88, 1.4, -18.0, matGlassClear, false);
  addBox(groundCoreGroup, 1.7, 2.8, 0.08,  0.88, 1.4, -18.0, matGlassClear, false);
  addBox(groundCoreGroup, 0.12, 2.9, 0.14, 0, 1.45, -18.0, matGunmetal);
  addBox(groundCoreGroup, 14.4, 5.2, 0.30, 0, 2.6, -27.0, matConcrete);
  addBox(groundCoreGroup, 0.25, 5.2, 9.0, -7.2, 2.6, -22.5, matConcrete);
  addBox(groundCoreGroup, 0.25, 5.2, 9.0,  7.2, 2.6, -22.5, matConcrete);
  addBox(groundCoreGroup, 0.22, 4.2, 7.0,  0,   2.1, -23.4, matWhiteWall);
  for (let side of [-1, 1]) for (let st = 0; st < 8; st++) {
    addBox(groundCoreGroup, 2.2, 0.22, 0.38, side * 5.4, 0.2 + st * 0.26, -21.5 - st * 0.42, matConcrete);
  }

  // ---------- 9. 5.6m HIGH CEILING ("免满吊") ----------
  addBox(ceilingGroup, 21.6, 0.22, 9.0, 0, 5.6, -4.5, matDarkCharcoal, false);
  addBox(ceilingGroup, 7.2, 0.22, 9.0, 0, 5.4, -13.5, matDarkCharcoal, false);
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x2d3540, metalness: 0.45, roughness: 0.6 });
  for (let pz of [-1.8, -3.6, -5.8, -7.6]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 21.2, 10), pipeMat);
    pipe.rotation.z = Math.PI / 2; pipe.position.set(0, 5.25, pz); ceilingGroup.add(pipe);
  }
  addBox(ceilingGroup, 7.0, 0.22, 8.6, -7.2, 4.35, -4.5, matWhiteWall, false);
  addBox(ceilingGroup, 7.0, 0.22, 8.6,  7.2, 4.35, -4.5, matWhiteWall, false);
  for (let lx = -3.4; lx <= 3.4; lx += 0.28) {
    addBox(ceilingGroup, 0.05, 0.22, 2.4, lx, 4.25, -7.6, matGunmetal, false);
    addBox(ceilingGroup, 0.05, 0.22, 8.6, lx, 4.20, -13.5, matGunmetal, false);
  }
  for (let lx of [-2.50, 0.45, 2.45]) addBox(ceilingGroup, 0.09, 0.07, 7.8, lx, 4.32, -4.4, matLedCool, false);
  for (let lx of [-1.4, 1.4]) addBox(ceilingGroup, 0.09, 0.07, 8.2, lx, 4.08, -13.5, matLedCool, false);
  addBox(ceilingGroup, 0.08, 0.05, 7.2, -7.2, 4.23, -4.5, matLedWarm, false);
  addBox(ceilingGroup, 0.08, 0.05, 7.2,  7.2, 4.23, -4.5, matLedWarm, false);
  ceilingGroup.visible = false;

  // ---------- 10. FULL 12-STORY EXTERIOR BUILDING ----------
  const wingFacadeTex = makeCanvasTex(512, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#dfe1e3"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(130,138,148,0.22)"; ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    const rows = 11, cols = 6, rh = h / rows, cw = w / cols;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      ctx.fillStyle = "#314252"; ctx.fillRect(c * cw + 14, r * rh + 18, cw - 28, rh * 0.56);
      ctx.strokeStyle = "#8d96a2"; ctx.lineWidth = 3; ctx.strokeRect(c * cw + 14, r * rh + 18, cw - 28, rh * 0.56);
      ctx.beginPath(); ctx.moveTo(c * cw + cw / 2, r * rh + 18); ctx.lineTo(c * cw + cw / 2, r * rh + 18 + rh * 0.56); ctx.stroke();
    }
  }).tex;
  const curtainTex = makeCanvasTex(512, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#3c5e78"; ctx.fillRect(0, 0, w, h);
    const rows = 11, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = "#914146"; ctx.fillRect(0, r * rh + rh * 0.72, w, rh * 0.24);
      const grad = ctx.createLinearGradient(0, r * rh, 0, r * rh + rh * 0.72);
      grad.addColorStop(0, "#5e86a4"); grad.addColorStop(1, "#35556e");
      ctx.fillStyle = grad; ctx.fillRect(0, r * rh, w, rh * 0.72);
    }
    ctx.strokeStyle = "#9aa6b4"; ctx.lineWidth = 3;
    for (let c = 0; c <= 12; c++) { ctx.beginPath(); ctx.moveTo((c / 12) * w, 0); ctx.lineTo((c / 12) * w, h); ctx.stroke(); }
    for (let r = 0; r <= rows; r++) { ctx.beginPath(); ctx.moveTo(0, r * rh); ctx.lineTo(w, r * rh); ctx.stroke(); }
  }).tex;
  const matWingFacade = new THREE.MeshStandardMaterial({ map: wingFacadeTex, roughness: 0.72 });
  const matCenterCurtain = new THREE.MeshStandardMaterial({ map: curtainTex, roughness: 0.22, metalness: 0.55 });
  const matWallPlain = new THREE.MeshStandardMaterial({ color: 0xd9dce0, roughness: 0.8 });

  const wingW = (80.43 - 21.6) / 2;
  addBox(exteriorWholeGroup, wingW, 5.6 + DROP_H, 27.0, -10.8 - wingW / 2, (5.6 - DROP_H) / 2, -13.5, matWallPlain);
  addBox(exteriorWholeGroup, wingW, 5.6 + DROP_H, 27.0,  10.8 + wingW / 2, (5.6 - DROP_H) / 2, -13.5, matWallPlain);
  const upperH = 46.2, upperY = 5.6 + upperH / 2;
  addBox(exteriorWholeGroup, wingW, upperH, 27.0, -10.8 - wingW / 2, upperY, -13.5, [matWallPlain, matWallPlain, matWallPlain, matWallPlain, matWingFacade, matWingFacade]);
  addBox(exteriorWholeGroup, wingW, upperH, 27.0,  10.8 + wingW / 2, upperY, -13.5, [matWallPlain, matWallPlain, matWallPlain, matWallPlain, matWingFacade, matWingFacade]);
  addBox(exteriorWholeGroup, 21.6,  upperH, 27.0, 0, upperY, -13.5, [matWallPlain, matWallPlain, matWallPlain, matWallPlain, matCenterCurtain, matCenterCurtain]);
  addBox(exteriorWholeGroup, 3.8, 51.8, 0.25, -37.2, 25.9, 0.08, matCenterCurtain);
  addBox(exteriorWholeGroup, 3.8, 51.8, 0.25,  37.2, 25.9, 0.08, matCenterCurtain);
  addBox(exteriorWholeGroup, 80.8, 1.4, 27.4, 0, 52.5, -13.5, matWallPlain);
  addBox(exteriorWholeGroup, 22.0, 0.85, 3.9, 0, 9.8, 1.85, matWallPlain);
  colXs.forEach((x) => {
    addCurvedSilverColumn(exteriorWholeGroup, x, 3.55, 5.6, 0.44);
    addBox(exteriorWholeGroup, 0.82, 4.1, 0.82, x, 7.65, 3.55, matWallPlain);
  });
  for (let rx of [-7.2, -3.6, 0, 3.6, 7.2]) addBox(exteriorWholeGroup, 0.35, 0.45, 3.6, rx, 9.2, 1.8, matConcrete);
  exteriorWholeGroup.visible = false;

  // ---------- 10B. V4 FULL-FLOOR EAST SMART WAREHOUSE (~770㎡) & WEST DYEING WORKSHOP + HEATING PLANT (80.43m × 27.0m) ----------
  const matRedCol = new THREE.MeshStandardMaterial({ color: 0xb9383c, roughness: 0.45, metalness: 0.12 });
  const matRackSteel = new THREE.MeshStandardMaterial({ color: 0x333c48, roughness: 0.45, metalness: 0.55 });
  const matBlueTote = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5 });
  const matHoodSteel = new THREE.MeshStandardMaterial({ color: 0x8a94a2, roughness: 0.38, metalness: 0.65 });

  // === EAST WING SMART WAREHOUSE (X = +10.8 .. +40.2, Z = 0 .. -27.0) ===
  addBox(wingInteriorsGroup, 29.4, DROP_H, 27.0, 25.5, -DROP_H / 2, -13.5, matConcrete, false);
  const whFloorTex = makeCanvasTex(1470, 1350, (ctx, w, h) => {
    const wx = (x) => ((x - 10.8) / 29.4) * w;
    const wz = (z) => ((z + 27.0) / 27.0) * h; // z=-27 -> 0(top/north), z=0 -> h(bottom/south)
    // Main dead-matte Cement Grey RAL 7037
    ctx.fillStyle = "#9da3aa"; ctx.fillRect(0, 0, w, h);
    // North Equipment/Pump Room & Fire Tank floor
    ctx.fillStyle = "#8a9098"; ctx.fillRect(wx(10.8), wz(-27.0), wx(40.2) - wx(10.8), wz(-22.2) - wz(-27.0));
    // Dark Graphite Cement Grey RAL 7012 Main Ring & Central Spine
    ctx.fillStyle = "#646b73";
    ctx.fillRect(wx(14.5), wz(-22.0), wx(38.2) - wx(14.5), wz(-20.0) - wz(-22.0)); // North trunk
    ctx.fillRect(wx(14.5), wz(-6.2),  wx(38.2) - wx(14.5), wz(-4.4) - wz(-6.2));   // South trunk
    ctx.fillRect(wx(14.5), wz(-22.0), wx(16.6) - wx(14.5), wz(-4.4) - wz(-22.0));  // West trunk
    ctx.fillRect(wx(25.3), wz(-22.0), wx(27.4) - wx(25.3), wz(-4.4) - wz(-22.0));  // Center N-S spine
    ctx.fillRect(wx(36.2), wz(-22.0), wx(38.2) - wx(36.2), wz(-4.4) - wz(-22.0));  // East trunk
    // Safety Yellow 100mm Borders (RAL 1003)
    ctx.strokeStyle = "#eab308"; ctx.lineWidth = 8;
    ctx.strokeRect(wx(14.5), wz(-22.0), wx(38.2) - wx(14.5), wz(-4.4) - wz(-22.0));
    // 8 Rack Zone Pads (Light Cement Grey RAL 7038) + White Markers
    ctx.fillStyle = "#bec3c8";
    const rackRows = [[-19.4, -16.8], [-15.8, -13.2], [-12.2, -9.6], [-8.6, -6.5]];
    const rackCols = [[17.1, 24.8], [27.9, 35.6]];
    for (let [z0, z1] of rackRows) for (let [x0, x1] of rackCols) {
      ctx.fillRect(wx(x0), wz(z0), wx(x1) - wx(x0), wz(z1) - wz(z0));
      ctx.strokeStyle = "#f1f5f9"; ctx.lineWidth = 4;
      ctx.strokeRect(wx(x0), wz(z0), wx(x1) - wx(x0), wz(z1) - wz(z0));
    }
    // West Docking Bays B1-B3 (Cyan-Grey + #14B8A6 dashed border)
    ctx.fillStyle = "#95b2b6"; ctx.strokeStyle = "#14b8a6"; ctx.lineWidth = 5; ctx.setLineDash([14, 10]);
    for (let bz of [-18.5, -13.5, -8.5]) {
      ctx.fillRect(wx(11.4), wz(bz - 1.6), wx(14.0) - wx(11.4), wz(bz + 1.6) - wz(bz - 1.6));
      ctx.strokeRect(wx(11.4), wz(bz - 1.6), wx(14.0) - wx(11.4), wz(bz + 1.6) - wz(bz - 1.6));
    }
    ctx.setLineDash([]);
    // South Safe Pedestrian Lane (Deep Tech Slate-Blue RAL 5008 + White Lines + Zebra Crossings)
    ctx.fillStyle = "#3a5068";
    ctx.fillRect(wx(11.2), wz(-4.3), wx(38.5) - wx(11.2), wz(-3.3) - wz(-4.3));
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 5;
    ctx.strokeRect(wx(11.2), wz(-4.3), wx(38.5) - wx(11.2), wz(-3.3) - wz(-4.3));
    ctx.fillStyle = "#ffffff";
    for (let zx of [15.5, 26.3, 37.1]) {
      for (let s = 0; s < 5; s++) ctx.fillRect(wx(zx - 0.55) + s * 10, wz(-4.2), 5, wz(-3.4) - wz(-4.2));
    }
    // South Sunlit Office/Tally Zone (20.925m x 3.475m Light Cement Grey RAL 7038)
    ctx.fillStyle = "#c8cdd2";
    ctx.fillRect(wx(11.2), wz(-3.2), wx(32.1) - wx(11.2), wz(-0.15) - wz(-3.2));
    ctx.strokeStyle = "#64748b"; ctx.lineWidth = 4;
    ctx.strokeRect(wx(11.2), wz(-3.2), wx(32.1) - wx(11.2), wz(-0.15) - wz(-3.2));
    // Red/White Fire Keep-Clear Hatches
    for (let [fx0, fz0, fx1, fz1] of [[15.0,-22.2,19.2,-20.6], [31.5,-22.2,35.5,-20.6], [38.2,-11.5,39.8,-7.5]]) {
      ctx.fillStyle = "#dc2626"; ctx.fillRect(wx(fx0), wz(fz0), wx(fx1)-wx(fx0), wz(fz1)-wz(fz0));
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 5;
      for (let d = -80; d < 260; d += 22) {
        ctx.beginPath(); ctx.moveTo(wx(fx0)+d, wz(fz0)); ctx.lineTo(wx(fx0)+d-45, wz(fz1)); ctx.stroke();
      }
      ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 4; ctx.strokeRect(wx(fx0), wz(fz0), wx(fx1)-wx(fx0), wz(fz1)-wz(fz0));
    }
    // AGV cyan chevrons along central spine
    ctx.strokeStyle = "#22d3ee"; ctx.lineWidth = 6;
    for (let az = -19; az <= -7; az += 3.0) {
      const cx = wx(26.35), cy = wz(az);
      ctx.beginPath(); ctx.moveTo(cx - 18, cy + 12); ctx.lineTo(cx, cy - 10); ctx.lineTo(cx + 18, cy + 12); ctx.stroke();
    }
  }).tex;
  const whFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(29.4, 27.0),
    new THREE.MeshStandardMaterial({ map: whFloorTex, bumpMap: realSikaBump, bumpScale: 0.012, roughness: 0.84, metalness: 0.03 })
  );
  whFloor.rotation.x = -Math.PI / 2; whFloor.position.set(25.5, 0.014, -13.5); whFloor.receiveShadow = true;
  wingInteriorsGroup.add(whFloor);

  // East Warehouse Perimeter Walls, North Pump/Fire Tank Rooms & South Curtain Wall with Red Columns
  addBox(wingInteriorsGroup, 29.4, 5.2, 0.28, 25.5, 2.6, -27.0, matWhiteWall);
  addBox(wingInteriorsGroup, 0.28, 5.2, 27.0, 40.2, 2.6, -13.5, matWhiteWall);
  addBox(wingInteriorsGroup, 29.4, 5.2, 0.10, 25.5, 2.6, 0.0, matGlassClear, false);
  // North equipment room partitions (Pump/Electrical + Fire Tank)
  addBox(wingInteriorsGroup, 29.0, 4.6, 0.24, 25.5, 2.3, -22.2, matWhiteWall);
  addBox(wingInteriorsGroup, 0.24, 4.6, 4.8, 23.0, 2.3, -24.6, matWhiteWall);
  // Real-site South Red Columns + Interior 6S White/Grey/Hazard Columns
  for (let cx of [18.0, 25.2, 32.4, 39.6]) {
    addBox(wingInteriorsGroup, 0.72, 5.4, 0.72, cx, 2.7, 0.0, matRedCol);
    for (let cz of [-9.0, -18.0]) {
      addBox(wingInteriorsGroup, 0.70, 5.2, 0.70, cx, 2.6, cz, matWhiteWall);
      addBox(wingInteriorsGroup, 0.72, 1.15, 0.72, cx, 0.58, cz, matGunmetal);
      addBox(wingInteriorsGroup, 0.74, 0.16, 0.74, cx, 1.22, cz, new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45 }));
    }
  }
  // 8 Multi-Tier Automated Warehouse Shelving Racks (A1-A8) with Cartons & Blue Logistics Totes!
  const whRackRows = [-18.1, -14.5, -10.9, -7.55];
  const whRackCols = [20.95, 31.75];
  whRackRows.forEach((rz, ri) => {
    whRackCols.forEach((rx, ci) => {
      const rw = 7.2, rd = 2.0, rh = 3.2;
      // Vertical steel rack uprights
      for (let ux of [-rw/2, 0, rw/2]) for (let uz of [-rd/2, rd/2]) {
        addBox(wingInteriorsGroup, 0.08, rh, 0.08, rx + ux, rh / 2, rz + uz, matRackSteel);
      }
      // 3 stocked levels
      for (let ly of [0.85, 1.75, 2.65]) {
        addBox(wingInteriorsGroup, rw, 0.06, rd, rx, ly, rz, matRackSteel);
        for (let bx = -rw/2 + 0.65; bx <= rw/2 - 0.65; bx += 1.35) {
          addBox(wingInteriorsGroup, 1.05, 0.66, 0.85, rx + bx, ly + 0.36, rz - 0.48, (ly === 0.85 ? matBlueTote : matCarton));
          addBox(wingInteriorsGroup, 1.05, 0.66, 0.85, rx + bx, ly + 0.36, rz + 0.48, (ly === 1.75 && ci === 1 ? matBlueTote : matCarton));
        }
      }
      const tag = makeTextSprite(`A${ri * 2 + ci + 1}`, "rgba(15, 23, 42, 0.90)", "#f8fafc", "#38bdf8", 44, true, 256);
      tag.scale.set(1.35, 0.56, 1); tag.position.set(rx, 3.65, rz); wingInteriorsGroup.add(tag);
    });
  });
  // South Sunlit Warehouse Office/Tally Desks
  for (let dx of [14.5, 18.5, 22.5, 26.5, 30.0]) {
    addBox(wingInteriorsGroup, 1.65, 0.74, 0.78, dx, 0.37, -1.65, matWhiteWall);
    addBox(wingInteriorsGroup, 0.56, 0.36, 0.05, dx, 0.96, -1.85, matDarkCharcoal);
  }
  const whHeaderBadge = makeTextSprite("东侧智能仓 (~770㎡) · 哑光水泥灰 RAL7037 6S目视化", "rgba(15, 23, 42, 0.92)", "#67e8f9", "#14b8a6", 30, true, 960);
  whHeaderBadge.scale.set(10.8, 1.35, 1); whHeaderBadge.position.set(25.5, 5.4, -13.5); wingInteriorsGroup.add(whHeaderBadge);

  // === WEST WING DYEING / SHAPING WORKSHOP & WHOLE-BUILDING HEATING PLANT (X = -40.2 .. -10.8, Z = 0 .. -27.0) ===
  addBox(wingInteriorsGroup, 29.4, DROP_H, 27.0, -25.5, -DROP_H / 2, -13.5, matConcrete, false);
  const westFloorTex = makeCanvasTex(1024, 940, (ctx, w, h) => {
    const ux = (x) => ((x + 40.2) / 29.4) * w;
    const uz = (z) => ((z + 27.0) / 27.0) * h;
    ctx.fillStyle = "#9da3aa"; ctx.fillRect(0, 0, w, h); // Matte Cement Grey
    // North 2.0m corridor + South-West 2.5m loading corridor
    ctx.fillStyle = "#68707a";
    ctx.fillRect(ux(-38.0), uz(-23.5), ux(-12.0) - ux(-38.0), uz(-21.2) - uz(-23.5));
    ctx.fillRect(ux(-39.5), uz(-8.0),  ux(-16.0) - ux(-39.5), uz(-5.5) - uz(-8.0));
    ctx.strokeStyle = "#eab308"; ctx.lineWidth = 7;
    ctx.strokeRect(ux(-39.5), uz(-8.0), ux(-16.0) - ux(-39.5), uz(-5.5) - uz(-8.0));
    // Highlighted Whole-Building Heating Plant pad (X=-23..-18, Z=-4.8..-0.5)
    ctx.fillStyle = "#7c2d12"; ctx.fillRect(ux(-23.8), uz(-4.8), ux(-18.2) - ux(-23.8), uz(-0.5) - uz(-4.8));
    ctx.strokeStyle = "#fb923c"; ctx.lineWidth = 6; ctx.strokeRect(ux(-23.8), uz(-4.8), ux(-18.2) - ux(-23.8), uz(-0.5) - uz(-4.8));
  }).tex;
  const westFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(29.4, 27.0),
    new THREE.MeshStandardMaterial({ map: westFloorTex, bumpMap: realSikaBump, bumpScale: 0.012, roughness: 0.85 })
  );
  westFloor.rotation.x = -Math.PI / 2; westFloor.position.set(-25.5, 0.014, -13.5); westFloor.receiveShadow = true;
  wingInteriorsGroup.add(westFloor);
  addBox(wingInteriorsGroup, 29.4, 5.2, 0.28, -25.5, 2.6, -27.0, matWhiteWall);
  addBox(wingInteriorsGroup, 0.28, 5.2, 27.0, -40.2, 2.6, -13.5, matWhiteWall);
  // Confirmed West Insulated Rapid Roll-Up Loading Door (X=-40.05, Z=-6.75) + yellow crash bollards!
  addBox(wingInteriorsGroup, 0.16, 3.2, 2.6, -40.02, 1.6, -6.75, matBrushedSilver);
  addBox(wingInteriorsGroup, 0.22, 0.35, 2.8, -40.00, 3.35, -6.75, matGunmetal);
  addBox(wingInteriorsGroup, 0.12, 1.0, 0.12, -39.75, 0.5, -5.3, new THREE.MeshStandardMaterial({ color: 0xeab308 }));
  addBox(wingInteriorsGroup, 0.12, 1.0, 0.12, -39.75, 0.5, -8.2, new THREE.MeshStandardMaterial({ color: 0xeab308 }));
  const westDoorBadge = makeTextSprite("西上货门(已确认: 改保温快速卷帘门)", "rgba(20, 83, 45, 0.94)", "#bbf7d0", "#22c55e", 28, true, 760);
  westDoorBadge.scale.set(6.8, 1.05, 1); westDoorBadge.position.set(-38.8, 4.3, -6.75); wingInteriorsGroup.add(westDoorBadge);
  addBox(wingInteriorsGroup, 29.4, 5.2, 0.10, -25.5, 2.6, 0.0, matGlassClear, false);
  for (let cx of [-18.0, -25.2, -32.4, -39.6]) {
    addBox(wingInteriorsGroup, 0.72, 5.4, 0.72, cx, 2.7, 0.0, matRedCol);
    for (let cz of [-9.0, -18.0]) {
      addBox(wingInteriorsGroup, 0.70, 5.2, 0.70, cx, 2.6, cz, matWhiteWall);
      addBox(wingInteriorsGroup, 0.72, 1.15, 0.72, cx, 0.58, cz, matGunmetal);
    }
  }
  // 3 Dyeing/Shaping Machine Lines with Stainless Overhead Exhaust Hoods!
  for (let mx of [-33.5, -26.5, -19.5]) {
    addBox(wingInteriorsGroup, 4.2, 1.45, 7.6, mx, 0.725, -14.5, matRackSteel);
    addBox(wingInteriorsGroup, 4.6, 0.65, 8.2, mx, 3.65, -14.5, matHoodSteel); // Overhead exhaust hood
  }
  // South-West Dryers + Whole-Building Heating Plant Manifolds (~10m West of Lobby!)
  for (let dx of [-33.0, -29.5, -26.0]) addBox(wingInteriorsGroup, 2.4, 2.2, 2.2, dx, 1.1, -2.6, matHoodSteel);
  addBox(wingInteriorsGroup, 4.6, 2.4, 3.6, -21.0, 1.2, -2.6, new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.48, metalness: 0.35 }));
  const heatPlantBadge = makeTextSprite("整栋楼供热机房 (距大厅仅10m · DN32独立并联源)", "rgba(154, 52, 18, 0.94)", "#fef08a", "#fb923c", 30, true, 920);
  heatPlantBadge.scale.set(9.8, 1.28, 1); heatPlantBadge.position.set(-21.0, 4.2, -2.6); wingInteriorsGroup.add(heatPlantBadge);
  const westBadge = makeTextSprite("西侧定型/染房车间 · 哑光水泥灰目视化通道", "rgba(15, 23, 42, 0.90)", "#e2e8f0", "#f59e0b", 30, true, 880);
  westBadge.scale.set(9.2, 1.28, 1); westBadge.position.set(-28.0, 5.4, -14.5); wingInteriorsGroup.add(westBadge);

  // ---------- 11. DOUBLE THERMAL AIRLOCK + V4 15–20 SECTION INDEPENDENT HEATING LOOP OVERLAY ----------
  const curtainSheetMat = new THREE.MeshBasicMaterial({ color: 0xff8c24, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false });
  for (let zOff of [-0.15, -2.25]) {
    const c1 = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.2), curtainSheetMat);
    c1.position.set(1.45, 1.6, zOff); winterGroup.add(c1);
    const c2 = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.2), curtainSheetMat);
    c2.position.set(-2.48, 1.6, zOff); winterGroup.add(c2);
  }
  // Glowing Independent DN32 Balanced Hot-Water Loop from West Heating Plant (-21.0) -> Lobby Low Convectors -> East Vertical Radiator!
  const matHeatPipe = new THREE.MeshBasicMaterial({ color: 0xf97316 });
  addBox(winterGroup, 31.6, 0.14, 0.14, -5.2, 0.44, -0.25, matHeatPipe, false); // Continuous thermal loop supply!
  addBox(winterGroup, 0.14, 0.14, 4.2, 10.55, 0.44, -2.35, matHeatPipe, false); // Branch to East vertical radiator!
  // Warm thermal rise plumes above both 20-section curtain-wall convectors & East 18-fin vertical radiator
  const plumeMat = new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  addBox(winterGroup, 6.5, 0.85, 0.16, -7.25, 0.82, -0.25, plumeMat, false);
  addBox(winterGroup, 3.6, 0.85, 0.16,  5.78, 0.82, -0.25, plumeMat, false);
  addBox(winterGroup, 0.16, 1.85, 1.20, 10.50, 1.15, -4.35, plumeMat, false);
  const winterBadgeLock = makeTextSprite("双层互锁门斗 + DN32独立并联20柱供暖环路 (零抢热·零占地)", "rgba(154, 52, 18, 0.95)", "#fef08a", "#fb923c", 30, true, 1024);
  winterBadgeLock.scale.set(9.2, 1.25, 1); winterBadgeLock.position.set(0.0, 4.45, -1.2); winterGroup.add(winterBadgeLock);
  winterGroup.visible = false;

  // ---------- 12. 3D DIMENSIONS ----------
  function addDimensionLine(parent, p1, p2, label, colorHex, labelOffsetY = 0.65, spriteW = 3.8) {
    const pts = [new THREE.Vector3(...p1), new THREE.Vector3(...p2)];
    parent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: colorHex })));
    const tickGeo = new THREE.SphereGeometry(0.11, 8, 8);
    const tickMat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let pt of pts) { const m = new THREE.Mesh(tickGeo, tickMat); m.position.copy(pt); parent.add(m); }
    const mid = new THREE.Vector3().addVectors(pts[0], pts[1]).multiplyScalar(0.5);
    const cw = label.length > 14 ? 768 : 512;
    const sp = makeTextSprite(label, "rgba(10, 18, 30, 0.9)", "#ffffff", "#" + colorHex.toString(16).padStart(6, "0"), 34, true, cw);
    sp.scale.set(spriteW, spriteW * (112 / cw), 1); sp.position.set(mid.x, mid.y + labelOffsetY, mid.z); parent.add(sp);
  }
  addDimensionLine(dimsInteriorGroup, [-10.8, 0.2, 3.8], [10.8, 0.2, 3.8], "大厅总面宽 21.6m (3×7.2m)", 0x38d2dc, 0.65, 5.4);
  addDimensionLine(dimsInteriorGroup, [3.6, 0.2, 6.7], [16.6, -0.5, 6.7], "70cm重载顺墙缓坡 长13m (1:18.5)", 0xf59e0b, 0.85, 6.4);
  addDimensionLine(dimsInteriorGroup, [-11.6, 0.2, 0.0], [-11.6, 0.2, -9.0], "大厅净深 9.0m", 0x38d2dc, 0.65, 3.6);
  addDimensionLine(dimsInteriorGroup, [-3.4, 3.9, 0.5], [-1.5, 3.9, 0.5], "左双层员工门 2.0m", 0x60a5fa, 0.55, 3.6);
  addDimensionLine(dimsInteriorGroup, [-0.5, 3.9, 0.5], [3.4, 3.9, 0.5], "右双层货门 4.0m", 0xf59e0b, 0.55, 3.8);
  addDimensionLine(dimsInteriorGroup, [-1.8, 4.9, -9.0], [1.8, 4.9, -9.0], "电梯口 3.6m (安全导视)", 0x38d2dc, 0.55, 4.4);
  dimsExteriorGroup.visible = false;

  // ---------- 13. TRAFFIC AGENTS ----------
  function createAGVRobot() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.28, 1.08), new THREE.MeshStandardMaterial({ color: 0xeef3f8, roughness: 0.25, metalness: 0.35 }));
    body.position.y = 0.18; body.castShadow = true; g.add(body);
    addBox(g, 0.85, 0.08, 1.11, 0, 0.09, 0, matGunmetal);
    addBox(g, 0.86, 0.04, 1.12, 0, 0.18, 0, matLedCyan, false);
    addBox(g, 0.78, 0.05, 0.96, 0, 0.36, 0, matGunmetal);
    addBox(g, 0.72, 0.68, 0.86, 0, 0.73, 0, matCarton);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.78, 32), new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.025; g.add(ring);
    return g;
  }
  function createPerson(pantsColor, topColor) {
    const g = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), new THREE.MeshStandardMaterial({ color: 0xf1c7a5, roughness: 0.7 }));
    head.position.y = 1.62; g.add(head);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.62, 10), new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.75 }));
    torso.position.y = 1.18; torso.castShadow = true; g.add(torso);
    const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.86, 10), new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.8 }));
    legs.position.y = 0.44; legs.castShadow = true; g.add(legs);
    return g;
  }
  function createManualPalletCart() {
    const g = new THREE.Group();
    addBox(g, 0.95, 0.12, 1.15, 0, 0.12, 0, matWoodPallet);
    addBox(g, 0.90, 0.95, 1.05, 0, 0.66, 0, matCarton);
    addBox(g, 0.55, 0.14, 0.28, 0, 0.14, 0.68, new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }));
    const worker = createPerson(0x1f2937, 0x3b82f6); worker.position.set(0, 0, 1.25); g.add(worker);
    return g;
  }
  function samplePath(pts, t) {
    let total = 0; const segs = [];
    for (let i = 0; i < pts.length - 1; i++) { const len = pts[i].distanceTo(pts[i + 1]); segs.push(len); total += len; }
    let target = (t % 1) * total;
    for (let i = 0; i < segs.length; i++) {
      if (target <= segs[i] || i === segs.length - 1) {
        const f = segs[i] > 0 ? target / segs[i] : 0;
        const pos = new THREE.Vector3().lerpVectors(pts[i], pts[i + 1], f);
        const dir = new THREE.Vector3().subVectors(pts[i + 1], pts[i]).normalize();
        return { pos, angle: Math.atan2(dir.x, dir.z) };
      }
      target -= segs[i];
    }
    return { pos: pts[0].clone(), angle: 0 };
  }

  const agv1 = createAGVRobot(), agv2 = createAGVRobot(), manualCart = createManualPalletCart();
  const emp1 = createPerson(0x1e293b, 0x2563eb), emp2 = createPerson(0x334155, 0x0f766e);
  const whAgv1 = createAGVRobot(), whAgv2 = createAGVRobot();
  animGroup.add(agv1, agv2, manualCart, emp1, emp2);
  wingInteriorsGroup.add(whAgv1, whAgv2);
  const pathWhRing1 = [
    new THREE.Vector3(15.5, 0, -5.3),
    new THREE.Vector3(26.35, 0, -5.3),
    new THREE.Vector3(26.35, 0, -21.0),
    new THREE.Vector3(15.5, 0, -21.0),
    new THREE.Vector3(15.5, 0, -5.3)
  ];
  const pathWhRing2 = [
    new THREE.Vector3(26.35, 0, -21.0),
    new THREE.Vector3(37.2, 0, -21.0),
    new THREE.Vector3(37.2, 0, -5.3),
    new THREE.Vector3(26.35, 0, -5.3),
    new THREE.Vector3(26.35, 0, -21.0)
  ];

  // Collision-free trajectories: ALL 3 lanes smoothly converge inside the 3.6m portal (X=-1.60..+1.60) BEFORE Z=-8.4!
  const pathRobot1 = [
    new THREE.Vector3(0.45, 0, 2.6),
    new THREE.Vector3(0.45, 0, -6.6),
    new THREE.Vector3(0.0,  0, -8.25),
    new THREE.Vector3(0.0,  0, -15.85),
    new THREE.Vector3(-4.2, 0, -15.85)
  ];
  const pathRobot2 = [
    new THREE.Vector3(0.45, 0, 2.6),
    new THREE.Vector3(0.45, 0, -6.6),
    new THREE.Vector3(0.0,  0, -8.25),
    new THREE.Vector3(0.0,  0, -15.85),
    new THREE.Vector3(4.2,  0, -15.85)
  ];
  const pathEmp = [
    new THREE.Vector3(-2.50, 0, 2.6),
    new THREE.Vector3(-2.50, 0, -6.95),
    new THREE.Vector3(-1.20, 0, -8.35),
    new THREE.Vector3(-1.20, 0, -10.5),
    new THREE.Vector3(-1.75, 0, -12.35),
    new THREE.Vector3(-4.1,  0, -12.35)
  ];
  const pathManual = [
    new THREE.Vector3(15.2, -0.62, 5.0),
    new THREE.Vector3(3.6,  0, 5.0),
    new THREE.Vector3(2.45, 0, 5.0),
    new THREE.Vector3(2.45, 0, 2.0),
    new THREE.Vector3(2.45, 0, -6.4),
    new THREE.Vector3(1.10, 0, -8.25),
    new THREE.Vector3(1.10, 0, -10.4),
    new THREE.Vector3(1.85, 0, -12.35),
    new THREE.Vector3(4.1,  0, -12.35)
  ];

  // ---------- 14. CAMERA PRESETS (V4 FULL-FLOOR 80.43m × 27.0m) ----------
  const CAM_PRESETS = {
    cutaway:        { pos: [0.0, 42.0, 44.0],    target: [0.0, 0.5, -12.0],   building: false, ceiling: false, fov: 48 },
    warehouse_east: { pos: [26.5, 19.5, 13.5],   target: [25.0, 1.0, -13.5],  building: false, ceiling: false, fov: 48 },
    workshop_west:  { pos: [-25.5, 19.5, 13.5],  target: [-25.0, 1.0, -13.5], building: false, ceiling: false, fov: 48 },
    exterior:       { pos: [56.0, 36.0, 92.0],   target: [0, 23.0, -10.0],    building: true,  ceiling: true,  fov: 44 },
    entrance:       { pos: [1.8, 2.9, 15.8],     target: [2.8, 1.8, 0.2],     building: true,  ceiling: true,  fov: 52 },
    lobby_in:       { pos: [0.0, 2.25, -2.55],   target: [0.0, 1.95, -9.5],   building: false, ceiling: true,  fov: 96 },
    left_welcome:   { pos: [-2.1, 2.15, -2.35],  target: [-8.1, 1.65, -5.85], building: false, ceiling: true,  fov: 74 },
    right_cargo:    { pos: [1.9, 2.15, -5.65],   target: [9.0, 1.65, -3.25],  building: false, ceiling: true,  fov: 74 },
    elevators:      { pos: [0.0, 2.1, -7.6],     target: [0.0, 1.8, -15.5],   building: false, ceiling: true,  fov: 60 },
  };

  let camLerp = null, isBuildingMode = false, isCeilingVisible = false;
  let isDimsVisible = !isGuideMode, isAnimPlaying = !isGuideMode, isNightMode = false, isWinterMode = false;

  const btnCutaway = document.getElementById("btn-mode-cutaway"), btnBuilding = document.getElementById("btn-mode-building");
  const btnCeiling = document.getElementById("btn-toggle-ceiling"), btnDims = document.getElementById("btn-toggle-dims");
  const btnAnim = document.getElementById("btn-toggle-anim"), btnWinter = document.getElementById("btn-toggle-winter");
  const btnNight = document.getElementById("btn-toggle-night"), liveModeTag = document.getElementById("live-mode-tag");

  function syncSceneVisibility() {
    exteriorWholeGroup.visible = isBuildingMode;
    wingInteriorsGroup.visible = !isBuildingMode;
    ceilingGroup.visible = isCeilingVisible || isBuildingMode;
    dimsExteriorGroup.visible = isDimsVisible && isBuildingMode;
    dimsInteriorGroup.visible = isDimsVisible && !isBuildingMode;
    winterGroup.visible = isWinterMode;
    if (!isGuideMode) {
      btnCutaway.classList.toggle("active", !isBuildingMode);
      btnBuilding.classList.toggle("active", isBuildingMode);
      btnCeiling.classList.toggle("active", ceilingGroup.visible);
      btnDims.classList.toggle("active", isDimsVisible);
      btnAnim.classList.toggle("active", isAnimPlaying);
      btnWinter.classList.toggle("active", isWinterMode);
      btnNight.classList.toggle("active", isNightMode);
      liveModeTag.textContent = isBuildingMode ? "12层整楼" : (isCeilingVisible ? "V4室内含顶棚" : "V4全层剖视");
    }
  }

  function flyTo(presetKey) {
    const p = CAM_PRESETS[presetKey]; if (!p) return;
    isBuildingMode = p.building; isCeilingVisible = p.ceiling;
    if (p.fov) { camera.fov = p.fov; camera.updateProjectionMatrix(); }
    syncSceneVisibility();
    camLerp = { startPos: camera.position.clone(), endPos: new THREE.Vector3(...p.pos), startTarget: controls.target.clone(), endTarget: new THREE.Vector3(...p.target), progress: 0 };
    document.querySelectorAll(".cam-btn").forEach((b) => b.classList.toggle("active", b.dataset.cam === presetKey));
  }

  function applyLightingTheme() {
    if (isGuideMode) return;
    if (isNightMode) {
      scene.background.setHex(0x090f1a); if (scene.fog) scene.fog.color.setHex(0x090f1a);
      hemiLight.intensity = 0.25; sunLight.intensity = 0.16; sunLight.color.setHex(0x8bb8ff); fillLight.intensity = 0.18;
      interiorLights.forEach((o) => (o.light.intensity = o.baseIntensity * 1.95)); renderer.toneMappingExposure = 1.24;
    } else {
      scene.background.setHex(0x162235); if (scene.fog) scene.fog.color.setHex(0x162235);
      hemiLight.intensity = 0.80; sunLight.intensity = 1.15; sunLight.color.setHex(0xfff6e8); fillLight.intensity = 0.35;
      interiorLights.forEach((o) => (o.light.intensity = o.baseIntensity)); renderer.toneMappingExposure = 1.08;
    }
  }

  btnCutaway.addEventListener("click", () => flyTo("cutaway"));
  btnBuilding.addEventListener("click", () => flyTo("exterior"));
  btnCeiling.addEventListener("click", () => { isCeilingVisible = !isCeilingVisible; syncSceneVisibility(); });
  btnDims.addEventListener("click", () => { isDimsVisible = !isDimsVisible; syncSceneVisibility(); });
  btnAnim.addEventListener("click", () => { isAnimPlaying = !isAnimPlaying; syncSceneVisibility(); });
  btnWinter.addEventListener("click", () => { isWinterMode = !isWinterMode; syncSceneVisibility(); if (isWinterMode) flyTo("cutaway"); });
  btnNight.addEventListener("click", () => { isNightMode = !isNightMode; applyLightingTheme(); syncSceneVisibility(); });
  document.querySelectorAll(".cam-btn").forEach((btn) => btn.addEventListener("click", () => flyTo(btn.dataset.cam)));

  const specPanel = document.getElementById("spec-panel"), btnToggleSpecs = document.getElementById("btn-toggle-specs");
  document.getElementById("btn-close-specs").addEventListener("click", () => { specPanel.classList.add("collapsed"); btnToggleSpecs.classList.remove("active"); });
  btnToggleSpecs.addEventListener("click", () => { const c = specPanel.classList.toggle("collapsed"); btnToggleSpecs.classList.toggle("active", !c); });
  document.querySelectorAll(".spec-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".spec-tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".spec-section").forEach((s) => s.classList.remove("active"));
      tab.classList.add("active"); document.getElementById("tab-" + tab.dataset.tab).classList.add("active");
    });
  });

  // Real Purchasable Materials Spec Cards & Live Slab Tone Switcher
  const REAL_MATERIALS = [
    {
      img: "./materials/sw_dongpeng.jpg",
      title: "东鹏 IW 罗马洞石·自然系列岩板",
      sku: "1200×2400×9mm 时光釉哑光 · 东西端墙/F6墙/电梯柱",
      price: "约 ¥220–420 / ㎡（备选：诺贝尔 NRM180900005Y）",
      cam: "left_welcome"
    },
    {
      img: "./materials/sw_sika.jpg",
      title: "西卡 Sikafloor-21N PurCem 地坪",
      sku: "4.5–6mm 哑光聚氨酯砂浆 · RAL7038/7015/7037/1006",
      price: "约 ¥180–300 / ㎡ 包工包料（备选：秀珀 SPC-MF）",
      cam: "lobby_in"
    },
    {
      img: "./materials/sw_g654.jpg",
      title: "福建长泰 G654 芝麻灰火烧拉槽板",
      sku: "30mm 重载防滑花岗岩+锯齿槽 · 13m 顺墙长坡/台阶",
      price: "约 ¥70–120 / ㎡（含防滑拉槽加工）",
      cam: "entrance"
    },
    {
      img: "./materials/sw_steel304.jpg",
      title: "304 纳米抗指纹(AFP)拉丝银灰不锈钢",
      sku: "1.5mm 佛山/太钢 1219×3048 · 门套/包柱/1.2m 防撞",
      price: "约 ¥140–180 / ㎡（深加工折弯另计）",
      cam: "right_cargo"
    },
    {
      img: "./materials/sw_gunmetal.jpg",
      title: "佛山 6063-T5 枪灰氟碳铝方通格栅",
      sku: "40×100mm 壁厚1.5mm PVDF · 端墙装饰+电梯口吊顶",
      price: "约 ¥55–90 / ㎡（含枪灰氟碳喷涂）",
      cam: "elevators"
    },
    {
      img: "./materials/sw_pebbles.jpg",
      title: "南京六合汉白玉小白石子+抛光鹅卵石",
      sku: "9–12mm 雪花白底石 + 6–15cm 灰白鹅卵石 · 软隔断/绿景",
      price: "约 ¥800–1,500 / 吨（或 ¥15–40 / 50斤）",
      cam: "lobby_in"
    },
    {
      img: "./materials/sw_seppes.jpg",
      title: "西朗 SEPPES 涡轮硬质快速保温门",
      sku: "40mm 铝合金发泡断桥·抗11级风 · 右4m双层货门(×2)",
      price: "约 ¥2.5–4.5 万 / 樘（备选：霍曼 HS 高速螺旋门）",
      cam: "entrance"
    },
    {
      img: "./materials/sw_dormakaba.jpg",
      title: "多玛凯拔 ES200 逃生自动门 + 绿岛风热风幕",
      sku: "左 2m 双道 Break-out 紧急推开 + 380V 2m 工业电热风幕",
      price: "自动门 ¥1.5–3.0万/套 · 电热风幕 ¥1,200–2,500/台",
      cam: "entrance"
    }
  ];
  const matListEl = document.getElementById("real-mat-list");
  if (matListEl) {
    REAL_MATERIALS.forEach((m) => {
      const card = document.createElement("div");
      card.className = "mat-card";
      card.title = "点击飞至 3D 对应安装位置查看实材效果";
      card.innerHTML = `<img src="${m.img}" alt="${m.title}"><div class="mat-meta"><div class="mat-title">${m.title}</div><div class="mat-sku">${m.sku}</div><div class="mat-price">${m.price}</div></div>`;
      card.addEventListener("click", () => flyTo(m.cam));
      matListEl.appendChild(card);
    });
  }
  const btnMatWarm = document.getElementById("btn-mat-warm");
  const btnMatCool = document.getElementById("btn-mat-cool");
  if (btnMatWarm && btnMatCool) {
    btnMatWarm.addEventListener("click", () => {
      matTravertineVeined.color.setHex(0xf6f1e8);
      matTravertine.color.setHex(0xeee9e0);
      btnMatWarm.classList.add("active"); btnMatCool.classList.remove("active");
    });
    btnMatCool.addEventListener("click", () => {
      matTravertineVeined.color.setHex(0xd4dce2);
      matTravertine.color.setHex(0xcbd4dc);
      btnMatCool.classList.add("active"); btnMatWarm.classList.remove("active");
    });
  }

  const GALLERY = [
    { src: "./assets/v4_01_smart_warehouse_epoxy_plan.jpg",    title: "★ V4-01｜右侧智能仓水泥灰环氧地坪目视化施工图（RAL 7037/7012/5008色卡+放线规范）" },
    { src: "./assets/v4_03_smart_warehouse_epoxy_render.jpg",  title: "★ V4-02｜东侧智能仓视角①：水泥灰 6S 主干道、AGV 动线与南侧办公区实景" },
    { src: "./assets/v4_07_smart_warehouse_west_docking.jpg",  title: "★ V4-03｜东侧智能仓视角②：西连廊入口 B1–B3 青色 AGV 接驳位与中轴纵深" },
    { src: "./assets/v4_08_smart_warehouse_south_office.jpg",  title: "★ V4-04｜东侧智能仓视角③：南侧 72.7㎡ 采光理货办公与深蓝灰安全人行道全景" },
    { src: "./assets/v4_09_west_dyeing_workshop_6s.jpg",       title: "★ V4-05｜西侧染房/定型车间视角①：水泥灰 6S 地坪 + 3组排风罩机组 + 2.5m黄线货道" },
    { src: "./assets/v4_10_west_heating_plant_door.jpg",       title: "★ V4-06｜西侧供热机房与上货门视角②：DN32独立供暖引出管 + 已确认保温快卷上货门" },
    { src: "./assets/v4_02_full_1f_v4_masterplan.jpg",         title: "★ V4-07｜一层全层 2,079.6㎡ 对称大厅 × 染房供热机房 × 智能仓总平面规划图" },
    { src: "./assets/v4_11_lobby_v4_aerial_cutaway.jpg",       title: "★ V4-08｜V4 对称大厅 45° 鸟瞰剖视全览（对称三跨 + 双层门斗 + 13m顺墙缓坡）" },
    { src: "./assets/v4_04_lobby_v4_hero_interior.jpg",        title: "★ V4-09｜V4 对称大厅正视全景（左茶色屏+浪迪会客 · 鹅卵石软隔断 · 右角半弧监控）" },
    { src: "./assets/v4_12_lobby_v4_reverse_curtainwall.jpg",  title: "★ V4-10｜V4 对称大厅逆向回望南幕墙（双层防寒门斗 + 两侧20柱贴窗暗藏暖气全景）" },
    { src: "./assets/v4_05_lobby_v4_left_langdi_lounge.jpg",   title: "★ V4-11｜V4 左翼大样：茶色玻璃98寸屏 + 浪迪2009创业历程 + 会客沙发 + 室内微水景" },
    { src: "./assets/v4_06_lobby_v4_right_curved_security.jpg",title: "★ V4-12｜V4 右翼大样：半弧形透明玻璃监控收发室 + 18柱立式暖气 + 8大品牌墙" },
    { src: "./assets/09_real_materials_exterior_v3.jpg",       title: "★ V4-13｜主入口实材外观：双层防寒门斗 + 13m 长泰G654火烧拉槽缓坡 + 304包柱" },
    { src: "./assets/07_elevator_hall_v3.jpg",                 title: "★ V4-14｜电梯前室 4 梯镜像实景 + 发光生产安全标识提示语" },
  ];
  let galIdx = 0;
  const galModal = document.getElementById("gallery-modal"), galMainImg = document.getElementById("gal-main-img");
  const galCaption = document.getElementById("gal-caption"), galThumbs = document.getElementById("gallery-thumbs");
  GALLERY.forEach((item, i) => {
    const el = document.createElement("div");
    el.className = "g-thumb" + (i === 0 ? " active" : "");
    el.innerHTML = `<img src="${item.src}" alt="${item.title}"><span>${item.title.split("｜")[0]} ${item.title.split("｜")[1].slice(0, 8)}</span>`;
    el.addEventListener("click", () => showGallery(i));
    galThumbs.appendChild(el);
  });
  function showGallery(idx) {
    galIdx = (idx + GALLERY.length) % GALLERY.length;
    galMainImg.src = GALLERY[galIdx].src; galCaption.textContent = GALLERY[galIdx].title;
    galThumbs.querySelectorAll(".g-thumb").forEach((t, i) => t.classList.toggle("active", i === galIdx));
  }
  document.getElementById("btn-open-gallery").addEventListener("click", () => { showGallery(galIdx); galModal.classList.add("open"); });
  document.getElementById("btn-close-gallery").addEventListener("click", () => galModal.classList.remove("open"));
  document.getElementById("btn-gal-prev").addEventListener("click", () => showGallery(galIdx - 1));
  document.getElementById("btn-gal-next").addEventListener("click", () => showGallery(galIdx + 1));

  const keys = {};
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") galModal.classList.remove("open");
    if (galModal.classList.contains("open")) { if (e.key === "ArrowLeft") showGallery(galIdx - 1); if (e.key === "ArrowRight") showGallery(galIdx + 1); return; }
    keys[e.key.toLowerCase()] = true;
  });
  window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

  const clock = new THREE.Clock();
  let simTime = isGuideMode ? 4.8 : 0, lastTvUpdate = -1;
  function updateSlidingDoor(key, shouldOpen, dt) {
    const ed = elevatorDoors[key]; if (!ed) return;
    ed.openAmt += ((shouldOpen ? 1 : 0) - ed.openAmt) * Math.min(1, dt * 4.5);
    const shift = ed.openAmt * (ed.halfW * 1.45);
    ed.d1.position.z = ed.zCenter - ed.halfW - shift; ed.d2.position.z = ed.zCenter + ed.halfW + shift;
  }
  function updateAgents(t, dt) {
    const t1 = (t * 0.085) % 1; const s1 = samplePath(pathRobot1, t1); agv1.position.copy(s1.pos); agv1.rotation.y = s1.angle;
    const t2 = (t * 0.085 + 0.44) % 1; const s2 = samplePath(pathRobot2, t2); agv2.position.copy(s2.pos); agv2.rotation.y = s2.angle;
    const tm = (t * 0.062 + 0.36) % 1; const sm = samplePath(pathManual, tm); manualCart.position.copy(sm.pos); manualCart.rotation.y = sm.angle;
    const te1 = (t * 0.095 + 0.14) % 1; const se1 = samplePath(pathEmp, te1); emp1.position.copy(se1.pos); emp1.rotation.y = se1.angle;
    const te2 = (t * 0.095 + 0.60) % 1; const se2 = samplePath(pathEmp, te2); emp2.position.copy(se2.pos); emp2.rotation.y = se2.angle;
    const tw1 = (t * 0.055) % 1; const sw1 = samplePath(pathWhRing1, tw1); whAgv1.position.copy(sw1.pos); whAgv1.rotation.y = sw1.angle;
    const tw2 = (t * 0.055 + 0.42) % 1; const sw2 = samplePath(pathWhRing2, tw2); whAgv2.position.copy(sw2.pos); whAgv2.rotation.y = sw2.angle;
    if (waterMesh) waterMesh.position.y = 0.308 + 0.008 * Math.sin(t * 3.2);

    // Proximity-based automatic elevator door opening (zero clipping with closed elevator doors!)
    updateSlidingDoor("robot1", agv1.position.z < -13.5 && agv1.position.x < 0.2, dt);
    updateSlidingDoor("robot2", agv2.position.z < -13.5 && agv2.position.x > -0.2, dt);
    updateSlidingDoor("freight", manualCart.position.z < -10.4 && manualCart.position.x > 0.8, dt);
    updateSlidingDoor("emp", (emp1.position.z < -10.4 && emp1.position.x < -0.8) || (emp2.position.z < -10.4 && emp2.position.x < -0.8), dt);

    // Proximity-based automatic double-layer airlock door opening (zero clipping with glass airlock doors!)
    airlockDoors.forEach((ad) => {
      let trig = false;
      if (ad.type === "staff") {
        trig = Math.abs(emp1.position.z - ad.z) < 1.65 || Math.abs(emp2.position.z - ad.z) < 1.65;
      } else {
        trig = Math.abs(agv1.position.z - ad.z) < 1.85 || Math.abs(agv2.position.z - ad.z) < 1.85 ||
               (manualCart.position.x < 3.6 && Math.abs(manualCart.position.z - ad.z) < 2.25);
      }
      ad.openAmt += ((trig ? 1 : 0) - ad.openAmt) * Math.min(1, dt * 5.0);
      ad.left.position.x  = ad.baseL - ad.openAmt * ad.maxSlide;
      ad.right.position.x = ad.baseR + ad.openAmt * ad.maxSlide;
    });
  }
  updateAgents(simTime, 1.0);

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (camLerp) {
      camLerp.progress = Math.min(1, camLerp.progress + dt * 1.35);
      const ease = 1 - Math.pow(1 - camLerp.progress, 3);
      camera.position.lerpVectors(camLerp.startPos, camLerp.endPos, ease);
      controls.target.lerpVectors(camLerp.startTarget, camLerp.endTarget, ease);
      if (camLerp.progress >= 1) camLerp = null;
    }
    const moveSpeed = 10 * dt;
    if (keys["w"] || keys["s"] || keys["a"] || keys["d"]) {
      camLerp = null;
      const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
      const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
      const delta = new THREE.Vector3();
      if (keys["w"]) delta.addScaledVector(fwd, moveSpeed); if (keys["s"]) delta.addScaledVector(fwd, -moveSpeed);
      if (keys["d"]) delta.addScaledVector(right, moveSpeed); if (keys["a"]) delta.addScaledVector(right, -moveSpeed);
      camera.position.add(delta); controls.target.add(delta);
    }
    if (isAnimPlaying) {
      simTime += dt; updateAgents(simTime, dt);
      if (isWinterMode) curtainSheetMat.opacity = 0.24 + 0.14 * Math.sin(simTime * 4.5);
      if (simTime - lastTvUpdate > 0.12) { redrawTV(simTime); lastTvUpdate = simTime; }
    }
    controls.update(); renderer.render(scene, camera);
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
  if (!isGuideMode && window.innerWidth < 820) { specPanel.classList.add("collapsed"); btnToggleSpecs.classList.remove("active"); }

  const initCam = urlParams.get("cam");
  if (initCam && CAM_PRESETS[initCam]) {
    const p = CAM_PRESETS[initCam];
    isBuildingMode = p.building; isCeilingVisible = p.ceiling;
    if (p.fov) { camera.fov = p.fov; camera.updateProjectionMatrix(); }
    camera.position.set(...p.pos); controls.target.set(...p.target);
    document.querySelectorAll(".cam-btn").forEach((b) => b.classList.toggle("active", b.dataset.cam === initCam));
  }
  syncSceneVisibility(); applyLightingTheme(); animate();
})();
