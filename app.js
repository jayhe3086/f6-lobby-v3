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
  const boutiqueEntranceGroup = new THREE.Group();
  const buildingBoutiqueGroup = new THREE.Group();
  const vitrineBladeGroup = new THREE.Group();
  scene.add(groundCoreGroup, wingInteriorsGroup, exteriorWholeGroup, ceilingGroup, dimsExteriorGroup, dimsInteriorGroup, winterGroup, animGroup, boutiqueEntranceGroup);
  exteriorWholeGroup.add(buildingBoutiqueGroup);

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

  // ---------- REALISTIC PROCEDURAL PBR TEXTURES & REAL 3D MODEL BUILDERS (ZERO PLAIN BOXES!) ----------
  const langdiCartonTex = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#c29463"; ctx.fillRect(0, 0, w, h);
    // Subtle corrugated kraft fibers
    ctx.fillStyle = "rgba(110,72,34,0.08)";
    for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);
    // Center brown packing tape
    ctx.fillStyle = "#a67543"; ctx.fillRect(0, h * 0.45, w, h * 0.10);
    ctx.fillRect(w * 0.46, 0, w * 0.08, h);
    ctx.strokeStyle = "rgba(62,40,18,0.35)"; ctx.lineWidth = 4; ctx.strokeRect(4, 4, w - 8, h - 8);
    // White shipping barcode label
    ctx.fillStyle = "#f8fafc"; ctx.fillRect(36, 36, 175, 118);
    ctx.strokeStyle = "#334155"; ctx.lineWidth = 2; ctx.strokeRect(36, 36, 175, 118);
    ctx.fillStyle = "#0f172a"; ctx.font = 'bold 20px "Microsoft YaHei", sans-serif'; ctx.fillText("LANGDI · F6", 48, 66);
    for (let bx = 48; bx < 196; bx += 6) ctx.fillRect(bx, 82, (bx % 12 === 0 ? 4 : 2), 54);
    // Bold Langdi Hosiery Sock Logo
    ctx.fillStyle = "#3e2712"; ctx.font = 'bold 42px "Microsoft YaHei", sans-serif'; ctx.textAlign = "center";
    ctx.fillText("浪迪袜业", w * 0.64, 340);
    ctx.font = 'bold 22px "Microsoft YaHei", sans-serif';
    ctx.fillText("PREMIUM COTTON SOCKS", w * 0.64, 382);
  }).tex;
  const matLangdiCarton = new THREE.MeshStandardMaterial({ map: langdiCartonTex, roughness: 0.84 });
  const matPalletWood = new THREE.MeshStandardMaterial({ color: 0xb68b58, roughness: 0.90 });
  const matRackBlue = new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.42, metalness: 0.55 });
  const matRackOrange = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.40, metalness: 0.35 });
  const matStainless316 = new THREE.MeshStandardMaterial({ color: 0xe4ebf2, map: realSilverMap, metalness: 0.78, roughness: 0.22, envMapIntensity: 1.35 });
  const matPipeRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.25 });
  const matPipeBlue = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.38, metalness: 0.25 });
  const matYellowSafety = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.42, metalness: 0.22 });
  const matSockColors = [
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.88 }),
  ];

  // Real 3D L-Shaped Crew Sock Silhouette Geometry (ExtrudeGeometry — unmistakably a real SOCK!)
  function createSockGeometry(scale = 1.0) {
    const s = new THREE.Shape();
    s.moveTo(-0.045 * scale, 0.30 * scale); // top back cuff
    s.lineTo( 0.045 * scale, 0.30 * scale); // top front cuff
    s.lineTo( 0.048 * scale, 0.09 * scale); // front ankle
    s.quadraticCurveTo(0.055 * scale, 0.055 * scale, 0.155 * scale, 0.048 * scale); // top of foot
    s.quadraticCurveTo(0.205 * scale, 0.042 * scale, 0.195 * scale, 0.008 * scale); // toe curve
    s.quadraticCurveTo(0.185 * scale, -0.012 * scale, 0.015 * scale, -0.010 * scale); // sole
    s.quadraticCurveTo(-0.052 * scale, -0.010 * scale, -0.052 * scale, 0.055 * scale); // heel curve
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.042 * scale, bevelEnabled: true, bevelThickness: 0.012 * scale, bevelSize: 0.010 * scale, bevelSegments: 2
    });
    g.center();
    return g;
  }
  const geoSockDisplay = createSockGeometry(1.0);
  const geoSockBoardForm = createSockGeometry(1.35);

  // Real Slatted Wooden Euro-Pallet (3 runners + 9 blocks + 5 spaced deck planks)
  function createRealSlattedPallet(w = 1.12, d = 1.12) {
    const g = new THREE.Group();
    for (let sx of [-w * 0.42, 0, w * 0.42]) {
      addBox(g, 0.10, 0.025, d, sx, 0.0125, 0, matPalletWood, false);
      for (let sz of [-d * 0.40, 0, d * 0.40]) addBox(g, 0.10, 0.085, 0.12, sx, 0.068, sz, matPalletWood, false);
    }
    for (let i = 0; i < 5; i++) {
      const sz = -d * 0.42 + (i / 4) * (d * 0.84);
      addBox(g, w, 0.024, 0.14, 0, 0.122, sz, matPalletWood, true);
    }
    return g;
  }

  // Real Pallet Loaded with Individual Taped Langdi Sock Shipping Cartons (NOT one giant tan block!)
  function createRealCartonPallet(cols = 2, rows = 2, tiers = 2, boxW = 0.48, boxH = 0.44, boxD = 0.48) {
    const g = new THREE.Group();
    const pw = cols * boxW + 0.14, pd = rows * boxD + 0.14;
    g.add(createRealSlattedPallet(pw, pd));
    const gap = 0.025;
    for (let t = 0; t < tiers; t++) {
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const bx = (c - (cols - 1) / 2) * (boxW + gap);
          const bz = (r - (rows - 1) / 2) * (boxD + gap);
          const by = 0.135 + t * (boxH + 0.012) + boxH / 2;
          const m = addBox(g, boxW, boxH, boxD, bx, by, bz, matLangdiCarton, true);
          m.rotation.y = ((c + r + t) % 2) * 0.018 - 0.009;
        }
      }
    }
    return g;
  }

  // Real Open Ribbed Royal-Blue Plastic Sock Turnover Crate Filled with Rolled Colorful Cotton Socks!
  function createRealSockTote(w = 0.62, h = 0.34, d = 0.46) {
    const g = new THREE.Group();
    const wall = 0.026;
    addBox(g, w, 0.025, d, 0, 0.0125, 0, matBlueTote, false);
    addBox(g, w, h, wall, 0, h / 2, -d / 2 + wall / 2, matBlueTote, true);
    addBox(g, w, h, wall, 0, h / 2,  d / 2 - wall / 2, matBlueTote, true);
    addBox(g, wall, h, d - wall * 2, -w / 2 + wall / 2, h / 2, 0, matBlueTote, true);
    addBox(g, wall, h, d - wall * 2,  w / 2 - wall / 2, h / 2, 0, matBlueTote, true);
    // Top rim lip
    addBox(g, w + 0.025, 0.03, 0.04, 0, h, -d / 2, matBlueTote, false);
    addBox(g, w + 0.025, 0.03, 0.04, 0, h,  d / 2, matBlueTote, false);
    // Inside: Neat bundles of rolled colorful cotton socks visibly peeking over rim!
    const sockCyl = new THREE.CylinderGeometry(0.052, 0.052, 0.16, 10);
    let idx = 0;
    for (let sx = -w * 0.32; sx <= w * 0.33; sx += 0.135) {
      for (let sz = -d * 0.22; sz <= d * 0.23; sz += 0.17) {
        const roll = new THREE.Mesh(sockCyl, matSockColors[(idx++) % matSockColors.length]);
        roll.rotation.z = Math.PI / 2;
        roll.position.set(sx, h - 0.055, sz);
        g.add(roll);
      }
    }
    return g;
  }

  // Real Sculpted Organic Bonsai Tree (Curved Gnarled Tube Trunk + Layered Foliage Clouds — ZERO blocky cones!)
  function addMinimalPotPlant(parent, x, z, scale = 1.0) {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.24 * scale, 0.50 * scale, 22), matTravertineVeined);
    pot.position.y = 0.25 * scale; pot.castShadow = true; g.add(pot);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.29 * scale, 0.29 * scale, 0.04 * scale, 18), matPebbleWhite);
    soil.position.y = 0.49 * scale; g.add(soil);
    const matBark = new THREE.MeshStandardMaterial({ color: 0x523c2a, roughness: 0.9 });
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.48 * scale, 0),
      new THREE.Vector3(0.08 * scale, 0.82 * scale, 0.04 * scale),
      new THREE.Vector3(-0.06 * scale, 1.15 * scale, -0.05 * scale),
      new THREE.Vector3(0.04 * scale, 1.48 * scale, 0.02 * scale),
    ]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.036 * scale, 8, false), matBark);
    trunk.castShadow = true; g.add(trunk);
    const pads = [
      [0.24, 1.12, 0.12, 0.26], [-0.22, 1.28, -0.10, 0.28], [0.16, 1.44, -0.14, 0.24],
      [-0.08, 1.56, 0.12, 0.30], [0.05, 1.66, 0.0, 0.26]
    ];
    pads.forEach(([lx, ly, lz, lr], i) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(lr * scale, 12, 10), i % 2 === 0 ? matPlantDark : matPlantLight);
      leaf.scale.set(1.35, 0.48, 1.15);
      leaf.position.set(lx * scale, ly * scale, lz * scale);
      leaf.castShadow = true; g.add(leaf);
    });
    g.position.set(x, 0, z); parent.add(g);
    return g;
  }

  function addLowClusterPlant(parent, x, y, z, scale = 0.72) {
    const pg = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const h = (0.36 + (i % 3) * 0.11) * scale;
      const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.008 * scale, 0.038 * scale, h, 5), i % 2 === 0 ? matPlantDark : matPlantLight);
      blade.position.set(Math.cos(a) * 0.08 * scale, h * 0.46, Math.sin(a) * 0.08 * scale);
      blade.rotation.z = Math.cos(a) * 0.32; blade.rotation.x = Math.sin(a) * 0.32;
      blade.castShadow = true; pg.add(blade);
    }
    pg.position.set(x, y, z); parent.add(pg);
  }

  // Real Ergonomic Swivel Office Chair (5-star wheeled base + gas column + contoured cushion + curved backrest & armrests!)
  function createRealOfficeChair() {
    const g = new THREE.Group();
    const matChairMesh = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.78 });
    // 5-star caster base
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.30, 6), matBrushedSilver);
      leg.rotation.z = Math.PI / 2; leg.rotation.y = a;
      leg.position.set(Math.cos(a) * 0.14, 0.06, -Math.sin(a) * 0.14); g.add(leg);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.025, 8), matDarkCharcoal);
      wheel.rotation.x = Math.PI / 2; wheel.position.set(Math.cos(a) * 0.27, 0.025, -Math.sin(a) * 0.27); g.add(wheel);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.38, 10), matDarkCharcoal);
    stem.position.y = 0.25; g.add(stem);
    // Contoured seat cushion
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.23, 0.07, 16), matChairMesh);
    seat.scale.set(1.05, 1.0, 1.0); seat.position.y = 0.46; g.add(seat);
    // Curved backrest
    const back = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.48, 16, 1, true, Math.PI * 0.72, Math.PI * 0.56), matChairMesh);
    back.position.set(0, 0.72, -0.02); g.add(back);
    addBox(g, 0.04, 0.24, 0.04, -0.24, 0.58, 0.0, matDarkCharcoal, false);
    addBox(g, 0.04, 0.24, 0.04,  0.24, 0.58, 0.0, matDarkCharcoal, false);
    addBox(g, 0.05, 0.03, 0.26, -0.24, 0.69, 0.02, matDarkCharcoal, false);
    addBox(g, 0.05, 0.03, 0.26,  0.24, 0.69, 0.02, matDarkCharcoal, false);
    return g;
  }

  // Real Modern Office Workstation (Tubular Steel Desk + Drawer Pedestal + Dual Thin Monitors + Keyboard + Swivel Chair!)
  function createRealOfficeWorkstation(parent, dx, dz) {
    const g = new THREE.Group();
    // Slim top & 4 tubular legs
    addBox(g, 1.65, 0.045, 0.78, 0, 0.74, 0, matWhiteWall, true);
    addBox(g, 1.50, 0.36, 0.025, 0, 0.52, -0.34, matConcrete, false);
    for (let lx of [-0.76, 0.76]) for (let lz of [-0.33, 0.33]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 8), matGunmetal);
      leg.position.set(lx, 0.36, lz); g.add(leg);
    }
    // 3-drawer rolling pedestal
    addBox(g, 0.40, 0.60, 0.54, 0.54, 0.32, 0.05, matConcrete, true);
    for (let hy of [0.16, 0.34, 0.52]) addBox(g, 0.14, 0.015, 0.02, 0.54, hy, 0.33, matGunmetal, false);
    // Dual thin monitors on stands + keyboard
    for (let mx of [-0.30, 0.28]) {
      const mon = new THREE.Group();
      addBox(mon, 0.52, 0.31, 0.022, 0, 0.27, 0, matDarkCharcoal, true);
      addBox(mon, 0.49, 0.28, 0.025, 0, 0.27, 0.004, new THREE.MeshBasicMaterial({ color: 0x1e3a5f }), false);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.14, 8), matBrushedSilver);
      neck.position.set(0, 0.08, -0.02); mon.add(neck);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 0.012, 12), matBrushedSilver);
      base.position.set(0, 0.008, -0.01); mon.add(base);
      mon.position.set(mx, 0.76, -0.20); mon.rotation.y = mx < 0 ? 0.14 : -0.14;
      g.add(mon);
    }
    addBox(g, 0.42, 0.014, 0.14, -0.05, 0.77, 0.12, matDarkCharcoal, false); // keyboard
    const chair = createRealOfficeChair();
    chair.position.set(-0.05, 0, 0.58); chair.rotation.y = Math.PI;
    g.add(chair);
    g.position.set(dx, 0, dz); parent.add(g);
  }

  // Real Express Parcel with Packing Tape & White Shipping Label
  function createRealParcel(w, h, d) {
    const g = new THREE.Group();
    addBox(g, w, h, d, 0, h / 2, 0, matLangdiCarton, true);
    return g;
  }

  // ---------- 5. V4 LEFT WING: TRANSLUCENT BRONZE-GLASS SLATTED TV PARTITION + LANGDI 2009–2026 VIP LOUNGE + MICRO WATER FEATURE + LOW RADIATOR ----------
  // West End Wall (Symmetric position X=-10.8: Roman Travertine + Recessed Backlit Sock Product Display Showcase!)
  addBox(groundCoreGroup, 0.25, colH, 9.0, -10.8, colH / 2, -4.5, matTravertineVeined);
  // Recessed illuminated SOCK PRODUCT SHOWCASE on West Wall (REAL 3D L-Shaped Sock Mannequins + Yarn Cones — ZERO plain boxes!)
  addBox(groundCoreGroup, 0.24, 2.55, 3.0, -10.60, 2.15, -4.8, new THREE.MeshStandardMaterial({ color: 0x2c2620, roughness: 0.55 }));
  addBox(groundCoreGroup, 0.06, 2.38, 2.84, -10.64, 2.15, -4.8, new THREE.MeshBasicMaterial({ color: 0xffe8c2 }), false);
  const shelfYs = [1.38, 2.04, 2.70];
  shelfYs.forEach((sy, rowIdx) => {
    addBox(groundCoreGroup, 0.28, 0.045, 2.86, -10.56, sy, -4.8, matTravertineVeined);
    for (let i = 0; i < 4; i++) {
      const sz = -3.72 - i * 0.72;
      if (rowIdx === 0) {
        // Bottom shelf: Colorful combed-cotton textile yarn cones (精梳棉筒子纱!)
        const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.082, 0.26, 16), matSockColors[(i + 1) % matSockColors.length]);
        cone.position.set(-10.50, sy + 0.15, sz); groundCoreGroup.add(cone);
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.30, 12), matWhiteWall);
        core.position.set(-10.50, sy + 0.16, sz); groundCoreGroup.add(core);
      } else {
        // Upper 2 shelves: REAL 3D Sculpted Foot-Form Athletic Crew Sock Mannequins on chrome stands!
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.025, 14), matBrushedSilver);
        stand.position.set(-10.50, sy + 0.035, sz); groundCoreGroup.add(stand);
        const sockMesh = new THREE.Mesh(geoSockDisplay, matSockColors[(rowIdx * 3 + i) % matSockColors.length]);
        sockMesh.position.set(-10.48, sy + 0.22, sz);
        sockMesh.rotation.y = Math.PI / 2;
        groundCoreGroup.add(sockMesh);
      }
    }
  });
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

  // ★ V4 SEMI-PRIVATE VIP LOUNGE SEATING (Sculpted Tufted Curved Sofa with Cushions/Pillows + Pedestal Travertine Tea Table!)
  const matSofa = new THREE.MeshStandardMaterial({ color: 0xdadce0, roughness: 0.86 });
  const matPillowWarm = new THREE.MeshStandardMaterial({ color: 0xb88652, roughness: 0.84 });
  const matRug  = new THREE.MeshStandardMaterial({ color: 0xc8c3ba, roughness: 0.96 });
  addBox(groundCoreGroup, 3.6, 0.02, 2.8, -7.8, 0.022, -6.35, matRug, false);
  // Sculpted modular sofa segments with rounded cushions, bolsters, throw pillows & tapered dark legs
  function addSofaCushion(cx, cz, w, d, rotY = 0) {
    const sg = new THREE.Group();
    // Base frame + 4 tapered bronze legs
    addBox(sg, w, 0.14, d, 0, 0.15, 0, matSofa);
    for (let lx of [-w * 0.42, w * 0.42]) for (let lz of [-d * 0.40, d * 0.40]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.016, 0.09, 8), matDarkCharcoal);
      leg.position.set(lx, 0.045, lz); sg.add(leg);
    }
    // Soft rounded seat pillow
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(d * 0.48, d * 0.48, w * 0.96, 16), matSofa);
    seat.rotation.z = Math.PI / 2; seat.scale.set(1.0, 1.0, 0.36); seat.position.set(0, 0.33, 0.04); sg.add(seat);
    // Soft curved backrest cushion
    const back = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, w * 0.96, 14), matSofa);
    back.rotation.z = Math.PI / 2; back.position.set(0, 0.62, -d * 0.36); sg.add(back);
    sg.position.set(cx, 0, cz); sg.rotation.y = rotY;
    groundCoreGroup.add(sg);
  }
  addSofaCushion(-8.35, -7.28, 1.35, 0.90, 0);
  addSofaCushion(-6.95, -7.28, 1.35, 0.90, 0);
  addSofaCushion(-8.92, -6.12, 1.42, 0.90, Math.PI / 2);
  // Rounded curved corner drum junction + 3 warm throw pillows
  const cornerSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.38, 18), matSofa);
  cornerSeat.position.set(-8.92, 0.24, -7.28); groundCoreGroup.add(cornerSeat);
  for (let [px, pz, ry] of [[-8.65, -7.08, 0.4], [-6.55, -7.12, -0.3], [-8.72, -5.75, 1.2]]) {
    const pil = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), matPillowWarm);
    pil.scale.set(1.0, 0.92, 0.42); pil.position.set(px, 0.56, pz); pil.rotation.y = ry;
    groundCoreGroup.add(pil);
  }
  // Sculpted Travertine Coffee Table (oval slab on twin fluted cylindrical drum pedestals + ceramic tea tray!)
  const tblTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.06, 28), matTravertineVeined);
  tblTop.scale.set(1.25, 1.0, 0.78); tblTop.position.set(-7.45, 0.36, -5.85); tblTop.castShadow = true; groundCoreGroup.add(tblTop);
  for (let px of [-7.78, -7.12]) {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.32, 18), matTravertineVeined);
    ped.position.set(px, 0.17, -5.85); ped.castShadow = true; groundCoreGroup.add(ped);
  }
  const teaTray = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 20), matDarkCharcoal);
  teaTray.position.set(-7.45, 0.40, -5.85); groundCoreGroup.add(teaTray);
  const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), matWhiteWall);
  teapot.scale.set(1, 0.78, 1); teapot.position.set(-7.48, 0.45, -5.84); groundCoreGroup.add(teapot);

  // ★ V4 INDOOR MICRO WATER FEATURE + ORGANIC BONSAI & SMOOTH RIVER STONES
  const wfX = -8.35, wfZ = -1.75;
  addBox(groundCoreGroup, 3.5, 0.06, 1.95, wfX, 0.04, wfZ, matPebbleWhite, false);
  addBox(groundCoreGroup, 2.65, 0.28, 1.25, wfX + 0.12, 0.16, wfZ, matDarkCharcoal);
  const waterMat = new THREE.MeshPhysicalMaterial({ color: 0x3a6a7a, transparent: true, opacity: 0.72, roughness: 0.08, metalness: 0.22 });
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.05), waterMat);
  waterMesh.rotation.x = -Math.PI / 2; waterMesh.position.set(wfX + 0.12, 0.31, wfZ);
  groundCoreGroup.add(waterMesh);
  // Sculpted natural river boulders & stepped cascade rock inside micro water feature
  for (let [rx, ry, rz, rad, scx, scy] of [
    [-0.65, 0.28, -0.10, 0.34, 1.3, 0.65], [-0.45, 0.42, -0.16, 0.22, 1.1, 0.62],
    [ 0.45, 0.24,  0.15, 0.20, 1.4, 0.50], [ 0.85, 0.20, -0.18, 0.16, 1.2, 0.55]
  ]) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), matDarkCharcoal);
    rock.scale.set(scx, scy, 0.95); rock.position.set(wfX + rx, ry, wfZ + rz); groundCoreGroup.add(rock);
  }
  addMinimalPotPlant(groundCoreGroup, -9.85, -1.85, 1.12);
  addLowClusterPlant(groundCoreGroup, -6.85, 0.06, -1.75, 0.82);
  addMinimalPotPlant(groundCoreGroup, -5.75, -0.85, 0.82);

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
  // Real Taped Express Parcels on Curved Counter + Swivel Office Chair + Dual Monitors + Seated Guard inside Curved Glass Pod!
  const p1 = createRealParcel(0.36, 0.22, 0.28); p1.position.set(8.62, 1.03, -1.72); p1.rotation.y = 0.35; groundCoreGroup.add(p1);
  const p2 = createRealParcel(0.28, 0.18, 0.24); p2.position.set(9.18, 1.03, -2.35); p2.rotation.y = -0.25; groundCoreGroup.add(p2);
  const guardChair = createRealOfficeChair();
  guardChair.position.set(9.65, 0, -1.15); guardChair.rotation.y = -Math.PI * 0.72; groundCoreGroup.add(guardChair);
  // Seated uniformed security officer inside pod
  const podGuard = new THREE.Group();
  const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 12), new THREE.MeshStandardMaterial({ color: 0xf1c7a5, roughness: 0.7 }));
  gHead.position.y = 1.24; podGuard.add(gHead);
  const gCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.06, 12), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
  gCap.position.y = 1.32; podGuard.add(gCap);
  const gTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.14, 0.52, 12), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
  gTorso.position.y = 0.86; podGuard.add(gTorso);
  podGuard.position.set(9.62, 0, -1.18); groundCoreGroup.add(podGuard);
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

  // ★ V4 1.8m ULTRA-SLIM 18-COLUMN TUBULAR STEEL VERTICAL RADIATOR (Cylindrical Columns + Manifolds + Thermostatic Valve!)
  const radTop = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.14, 12), matGunmetal);
  radTop.rotation.x = Math.PI / 2; radTop.position.set(10.60, 2.02, -4.35); groundCoreGroup.add(radTop);
  const radBot = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.14, 12), matGunmetal);
  radBot.rotation.x = Math.PI / 2; radBot.position.set(10.60, 0.28, -4.35); groundCoreGroup.add(radBot);
  const colCyl = new THREE.CylinderGeometry(0.018, 0.018, 1.76, 10);
  for (let i = 0; i < 18; i++) {
    const fz = -3.82 - i * 0.062;
    const fin = new THREE.Mesh(colCyl, matDarkCharcoal);
    fin.position.set(10.60, 1.15, fz); groundCoreGroup.add(fin);
  }
  const radValve = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.08, 10), matBrushedSilver);
  radValve.rotation.z = Math.PI / 2; radValve.position.set(10.54, 0.28, -3.74); groundCoreGroup.add(radValve);

  // Neat A1 Staging Real Slatted Euro-Pallets + Individual Taped Langdi Sock Cartons!
  for (let px of [5.35, 6.85, 8.35]) {
    const st = createRealCartonPallet(2, 2, 2, 0.48, 0.46, 0.48);
    st.position.set(px, 0, -5.85);
    groundCoreGroup.add(st);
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
      ctx.fillStyle = (r >= rows - 2) ? "#292e35" : "#4b5563"; ctx.fillRect(0, r * rh + rh * 0.72, w, rh * 0.24);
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

  // ---------- 10A. ★ V5 BUILDING FACADE SIGNS (ORIGINAL FRONT POSITION LD+浪迪袜业MULTI & SIDE 棉小妹®) ----------
  const frontFacadeSignTex = makeCanvasTex(2048, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Subtle dark architectural backing shadow so metallic letters pop razor-sharp from 80m away
    ctx.save();
    ctx.translate(180, 128);
    ctx.shadowColor = "rgba(10,20,35,0.85)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.strokeStyle = "#f4f8fc"; ctx.lineWidth = 26; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-62, -64); ctx.lineTo(-62, 62); ctx.lineTo(14, 62); ctx.stroke();
    ctx.strokeStyle = "#ff7a29"; ctx.lineWidth = 24;
    ctx.beginPath(); ctx.moveTo(-14, -56); ctx.bezierCurveTo(68, -68, 86, 46, -6, 62); ctx.stroke();
    ctx.restore();
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    // Crisp white metallic 浪迪袜业 with subtle dark outline
    ctx.font = '800 132px "Microsoft YaHei", sans-serif';
    ctx.lineWidth = 14; ctx.strokeStyle = "rgba(18,32,48,0.82)"; ctx.strokeText("浪迪袜业", 310, 134);
    ctx.fillStyle = "#ffffff"; ctx.fillText("浪迪袜业", 310, 134);
    // Vibrant warm-orange MULTI
    ctx.font = '900 132px "Inter", "Microsoft YaHei", sans-serif';
    ctx.strokeText("MULTI", 920, 136);
    ctx.fillStyle = "#ff8533"; ctx.fillText("MULTI", 920, 136);
    // 大厦
    ctx.font = '800 108px "Microsoft YaHei", sans-serif';
    ctx.strokeText("大厦", 1410, 136);
    ctx.fillStyle = "#eef4fb"; ctx.fillText("大厦", 1410, 136);
  }).tex;
  const frontFacadeSign = new THREE.Mesh(
    new THREE.PlaneGeometry(19.2, 2.45),
    new THREE.MeshBasicMaterial({ map: frontFacadeSignTex, transparent: true })
  );
  frontFacadeSign.position.set(0, 50.15, 0.28);
  exteriorWholeGroup.add(frontFacadeSign);

  // East Park-Facing Side Wall Rich Vertical 棉小妹® COTTON MOPPET (matching V8 S1/S3!)
  const sideCottonSignTex = makeCanvasTex(512, 1600, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Champagne-gold ring + multi-color sculptural cotton blossom emblem
    ctx.save(); ctx.translate(w / 2, 230);
    ctx.strokeStyle = "#d8b473"; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(0, 0, 148, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#faf6ee";
    for (let [cx, cy, r] of [[0, -48, 62], [-56, 14, 54], [56, 14, 54], [0, 34, 48]]) {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#d8b473"; ctx.lineWidth = 6; ctx.stroke();
    }
    ctx.fillStyle = "#2b7a78";
    ctx.beginPath(); ctx.ellipse(-34, 78, 34, 16, -0.45, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(34, 78, 34, 16, 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Vertical rich peacock-teal + champagne-gold rim lettering: 棉 小 妹 ®
    const chars = ["棉", "小", "妹"];
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    chars.forEach((ch, idx) => {
      const y = 580 + idx * 255;
      ctx.font = '800 206px "Microsoft YaHei", sans-serif';
      ctx.lineWidth = 14; ctx.strokeStyle = "#d8b473";
      ctx.strokeText(ch, w / 2, y);
      ctx.fillStyle = "#1f5e66";
      ctx.fillText(ch, w / 2, y);
    });
    ctx.fillStyle = "#d8b473"; ctx.font = '700 44px sans-serif';
    ctx.fillText("®", w / 2 + 128, 1020);
    ctx.fillStyle = "#d8b473"; ctx.fillRect(w / 2 - 4, 1245, 8, 88);
    ctx.fillStyle = "#225a62"; ctx.font = '700 48px "Inter", sans-serif';
    ctx.fillText("COTTON", w / 2, 1405);
    ctx.fillText("MOPPET", w / 2, 1465);
  }).tex;
  const sideCottonSign = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 21.2),
    new THREE.MeshBasicMaterial({ map: sideCottonSignTex, transparent: true, side: THREE.DoubleSide })
  );
  sideCottonSign.rotation.y = Math.PI / 2;
  sideCottonSign.position.set(40.35, 34.0, -8.5);
  exteriorWholeGroup.add(sideCottonSign);

  // ---------- 10C. ★ V5 JAPANESE / TAIWANESE "小而美" BOUTIQUE ENTRANCE + OUTDOOR 13F–1F TWIN/TRIPLE-BLADE LED TOTEM ----------
  const matHinokiCedar = new THREE.MeshStandardMaterial({ color: 0xc99c6b, roughness: 0.62, metalness: 0.04 });
  const matCreamMatte  = new THREE.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.66, metalness: 0.03 });
  const matChampagne   = new THREE.MeshStandardMaterial({ color: 0xc8b28d, map: realSilverMap, metalness: 0.68, roughness: 0.28, envMapIntensity: 1.2 });
  const matPeacockTeal = new THREE.MeshStandardMaterial({ color: 0x204d57, roughness: 0.44, metalness: 0.18 });
  const matWarmLantern = new THREE.MeshStandardMaterial({ color: 0xfff8eb, emissive: 0xffd596, emissiveIntensity: 0.58, roughness: 0.28 });

  // Helper: Sculpted 3D Wispy Japanese Maple Tree (鸡爪槭) — airy multi-stem boutique silhouette
  function buildJapaneseMaple(parent, x, y, z, scale = 1.0) {
    const g = new THREE.Group();
    const matBark = new THREE.MeshStandardMaterial({ color: 0x5c4c3f, roughness: 0.92 });
    const leafColors = [0x4c7c4a, 0x5f8f54, 0x769f58, 0xb87542];
    const stems = [
      { angX: 0.10, angZ: 0.14, h: 1.75, r: 0.055 },
      { angX: -0.08, angZ: -0.18, h: 1.55, r: 0.045 },
      { angX: 0.14, angZ: -0.06, h: 1.35, r: 0.038 }
    ];
    stems.forEach((s) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(s.r * 0.55, s.r, s.h, 8), matBark);
      trunk.position.set(Math.sin(s.angZ) * s.h * 0.3, s.h * 0.48, Math.sin(s.angX) * s.h * 0.3);
      trunk.rotation.set(s.angX, 0, -s.angZ);
      trunk.castShadow = true; g.add(trunk);
    });
    const canopyPts = [
      [0.0, 2.05, 0.0, 0.68, 0], [-0.55, 1.85, 0.25, 0.54, 1], [0.58, 1.92, -0.18, 0.56, 2],
      [-0.25, 2.38, -0.22, 0.50, 3], [0.35, 2.30, 0.32, 0.48, 1], [0.05, 1.65, -0.45, 0.42, 0],
      [-0.68, 2.18, -0.12, 0.42, 2], [0.68, 1.68, 0.28, 0.40, 3]
    ];
    canopyPts.forEach(([cx, cy, cz, cr, ci]) => {
      const lf = new THREE.Mesh(
        new THREE.IcosahedronGeometry(cr, 1),
        new THREE.MeshStandardMaterial({ color: leafColors[ci], roughness: 0.84 })
      );
      lf.scale.set(1.25, 0.52, 1.15);
      lf.position.set(cx, cy, cz); lf.castShadow = true; g.add(lf);
    });
    g.scale.setScalar(scale);
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }

  // Helper: Draw cute Japanese cotton blossom + tiny sock icon
  function drawCottonMascot(ctx, cx, cy, scale = 1.0) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
    ctx.fillStyle = "#fffcf5"; ctx.strokeStyle = "#3f3831"; ctx.lineWidth = 4.5;
    for (let [ox, oy, r] of [[0, -24, 30], [-28, 2, 26], [28, 2, 26], [-15, 20, 22], [15, 20, 22]]) {
      ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = "#fffcf5";
    ctx.beginPath(); ctx.arc(0, 2, 30, 0, Math.PI * 2); ctx.fill();
    // Cute eyes & smile
    ctx.fillStyle = "#3f3831";
    ctx.beginPath(); ctx.arc(-11, -2, 3.2, 0, Math.PI * 2); ctx.arc(11, -2, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3f3831"; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(0, 4, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    // Tiny sock charm next to cotton
    ctx.fillStyle = "#f2dfd0"; ctx.strokeStyle = "#3f3831"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(22, 6, 16, 26, 5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(24, 33, 14, 8, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // 1) ★ V7 CHOSEN PROJECTING CANOPY ROOF ("大门挑檐雨棚顶", 6d927a12.jpg):
  //    Deep 3.85m projecting Matte-Charcoal Steel Roof Box spanning from glass wall (Z=0.0) ALL THE WAY OUT past front columns (Z=+3.85m)
  //    with a HUGE visible warm hinoki wood-plank ceiling soffit + 6 recessed 2700K warm LED downlights + matte-charcoal square front pillars!
  const matPortalCharcoal = new THREE.MeshStandardMaterial({ color: 0x262b32, roughness: 0.44, metalness: 0.44, envMapIntensity: 0.80 });
  const matPortalTrimLip  = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.36, metalness: 0.55 });
  const matEmeraldPlaque  = new THREE.MeshStandardMaterial({ color: 0x1d5c48, roughness: 0.38, metalness: 0.14 });
  const woodSoffitTex = makeCanvasTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#c89b6a"; ctx.fillRect(0, 0, w, h);
    const planks = 18, ph = h / planks;
    for (let i = 0; i < planks; i++) {
      const shade = (i % 3 === 0) ? 8 : (i % 2 === 0 ? -7 : 2);
      ctx.fillStyle = `rgb(${198 + shade},${154 + shade},${106 + shade})`;
      ctx.fillRect(0, i * ph, w, ph - 2);
      ctx.fillStyle = "rgba(62,38,18,0.42)";
      ctx.fillRect(0, (i + 1) * ph - 2, w, 2);
      // Subtle horizontal wood grain streaks
      ctx.fillStyle = "rgba(255,240,215,0.08)";
      ctx.fillRect(0, i * ph + ph * 0.25, w, 3);
    }
  }).tex;
  const matWoodSoffit = new THREE.MeshStandardMaterial({ map: woodSoffitTex, color: 0xefd8bd, roughness: 0.62, metalness: 0.04 });

  const canopyBotY = 3.88, canopyH = 0.86, canopyMidY = canopyBotY + canopyH / 2; // Y=3.88..4.74
  const canopyZ0 = -0.15, canopyZ1 = 3.92, canopyD = canopyZ1 - canopyZ0, canopyMidZ = (canopyZ0 + canopyZ1) / 2;
  const canopyW = 8.16; // X = -4.08 .. +4.08 cleanly enclosing both front portico columns (X=±3.6)!

  // Main deep projecting matte-charcoal canopy roof slab & perimeter fascia box
  addBox(boutiqueEntranceGroup, canopyW, canopyH, canopyD, 0, canopyMidY, canopyMidZ, matPortalCharcoal);
  // Crisp dark top cornice drip-edge cap + recessed groove line along front & sides (exact 6d927a12.jpg detail!)
  addBox(boutiqueEntranceGroup, canopyW + 0.14, 0.09, canopyD + 0.12, 0, canopyBotY + canopyH + 0.045, canopyMidZ, matPortalTrimLip);
  addBox(boutiqueEntranceGroup, canopyW + 0.06, 0.06, canopyD + 0.06, 0, canopyBotY + 0.03, canopyMidZ, matPortalTrimLip);

  // ★ HUGE VISIBLE WARM HINOKI CEDAR WOOD CEILING SOFFIT covering ENTIRE 7.5m × 3.8m underside of projecting roof!
  const soffitPlane = new THREE.Mesh(new THREE.PlaneGeometry(canopyW - 0.56, canopyD - 0.30), matWoodSoffit);
  soffitPlane.rotation.x = Math.PI / 2;
  soffitPlane.position.set(0, canopyBotY - 0.008, canopyMidZ - 0.04);
  boutiqueEntranceGroup.add(soffitPlane);
  // Recessed perimeter warm cedar soffit trim lip
  addBox(boutiqueEntranceGroup, canopyW - 0.42, 0.08, 0.14, 0, canopyBotY - 0.03, canopyZ1 - 0.16, matHinokiCedar, false);
  // 6 Recessed 2700K Warm Architectural LED Downlights embedded cleanly in the warm wood canopy ceiling!
  const matDownlight = new THREE.MeshBasicMaterial({ color: 0xfff0d0 });
  for (let dlx of [-2.35, 0.0, 2.35]) {
    for (let dlz of [1.15, 2.85]) {
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16), matPortalTrimLip);
      bezel.position.set(dlx, canopyBotY - 0.014, dlz); boutiqueEntranceGroup.add(bezel);
      const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.024, 16), matDownlight);
      bulb.position.set(dlx, canopyBotY - 0.018, dlz); boutiqueEntranceGroup.add(bulb);
    }
  }
  // Hidden warm linear cove wash tucked right behind the front lip + warm grazing point lights under the projecting wood roof!
  addBox(boutiqueEntranceGroup, canopyW - 0.72, 0.03, 0.06, 0, canopyBotY - 0.02, canopyZ1 - 0.24, matLedWarm, false);
  addInteriorLight(-1.8, 3.42, 2.2, 0xffd59c, 0.85, 8.5);
  addInteriorLight( 1.8, 3.42, 2.2, 0xffd59c, 0.85, 8.5);

  // ★ TWO BOLD MATTE-CHARCOAL SQUARE FRONT CANOPY COLUMNS (0.94m cleanly wraps 100% of existing 0.88m portico columns at X=±3.6, Z=3.55!)
  addBox(boutiqueEntranceGroup, 0.94, canopyBotY + 0.02, 0.94, -3.60, canopyBotY / 2, 3.55, matPortalCharcoal);
  addBox(boutiqueEntranceGroup, 0.94, canopyBotY + 0.02, 0.94,  3.60, canopyBotY / 2, 3.55, matPortalCharcoal);
  addBox(boutiqueEntranceGroup, 1.02, 0.14, 1.02, -3.60, 0.07, 3.55, matPortalTrimLip);
  addBox(boutiqueEntranceGroup, 1.02, 0.14, 1.02,  3.60, 0.07, 3.55, matPortalTrimLip);
  addBox(boutiqueEntranceGroup, 0.34, 3.86, 0.84, -3.52, 1.93, 0.36, matPortalCharcoal);
  addBox(boutiqueEntranceGroup, 0.34, 3.86, 0.84,  3.52, 1.93, 0.36, matPortalCharcoal);

  // ★ BOLD WARM-PEARL METALLIC LETTERING CENTERED RIGHT ON THE OUTER PROJECTING CANOPY FASCIA (Z = +3.94, exact 6d927a12.jpg!)
  const boutiquePortalSignTex = makeCanvasTex(2048, 280, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#f4ede2";
    ctx.shadowColor = "rgba(255,222,170,0.72)"; ctx.shadowBlur = 18;
    ctx.font = '700 122px "Inter", "Microsoft YaHei", sans-serif';
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("LD · MULTI   浪迪袜业", w / 2, h / 2 + 4);
  }).tex;
  const boutiquePortalSignMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 0.88),
    new THREE.MeshBasicMaterial({ map: boutiquePortalSignTex, transparent: true })
  );
  boutiquePortalSignMesh.position.set(0.0, canopyMidY + 0.01, canopyZ1 + 0.015);
  boutiqueEntranceGroup.add(boutiquePortalSignMesh);

  // Subtle dark-charcoal architectural spandrel band lining 1F outer bay header cleanly (in building mode)
  addBox(buildingBoutiqueGroup, 21.6, 0.56, 0.14, 0, 5.56, 0.10, matPortalCharcoal);

  // 2) ★ STACKED SIDE SIGN PAIR MOUNTED RIGHT ON THE OUTER-LEFT CHARCOAL CANOPY COLUMN (Top: 棉小妹® | Bottom: 浪迪智慧工厂!)
  const cottonSqTex = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#fdf7ea"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#d9c8a9"; ctx.lineWidth = 10; ctx.strokeRect(12, 12, w - 24, h - 24);
    drawCottonMascot(ctx, w / 2, 185, 2.25);
    ctx.fillStyle = "#2b251f"; ctx.font = '800 88px "Microsoft YaHei", sans-serif';
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("棉小妹®", w / 2 + 6, 365);
    ctx.fillStyle = "#6e6456"; ctx.font = '700 24px "Inter", sans-serif';
    ctx.fillText("COTTON MOPPET", w / 2, 432);
  }).tex;
  const matCottonSq = new THREE.MeshStandardMaterial({ map: cottonSqTex, emissive: 0xffe0ad, emissiveIntensity: 0.44, roughness: 0.30 });

  const emeraldSubTex = makeCanvasTex(512, 148, (ctx, w, h) => {
    ctx.fillStyle = "#1c5a46"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#4fa082"; ctx.lineWidth = 6; ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = "#f2fbf7"; ctx.font = '700 58px "Microsoft YaHei", sans-serif';
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("浪迪智慧工厂", w / 2, h / 2 + 2);
  }).tex;
  const matEmeraldSub = new THREE.MeshStandardMaterial({ map: emeraldSubTex, emissive: 0x268a64, emissiveIntensity: 0.25, roughness: 0.34 });

  function addStackedBoutiqueSideSigns(parent, x, y, z) {
    const fg = new THREE.Group();
    addBox(fg, 0.24, 0.05, 0.05, 0.46, 0.20, 0, matPortalTrimLip, false);
    addBox(fg, 0.24, 0.05, 0.05, 0.46, -0.20, 0, matPortalTrimLip, false);
    addBox(fg, 0.74, 0.74, 0.14, 0, 0.04, 0, [matPortalCharcoal, matPortalCharcoal, matPortalCharcoal, matPortalCharcoal, matCottonSq, matCottonSq]);
    addBox(fg, 0.74, 0.22, 0.11, 0, -0.48, 0, [matEmeraldPlaque, matEmeraldPlaque, matEmeraldPlaque, matEmeraldPlaque, matEmeraldSub, matEmeraldSub]);
    fg.position.set(x, y, z);
    parent.add(fg);
  }
  // Mount cleanly on the outer-left charcoal canopy pillar facing visitors directly!
  addStackedBoutiqueSideSigns(boutiqueEntranceGroup, -4.56, 3.22, 3.60);

  const lanternGrp = new THREE.Group();
  lanternGrp.visible = false;
  boutiqueEntranceGroup.add(lanternGrp);
  addInteriorLight(-4.40, 3.05, 4.05, 0xffd79e, 0.60, 6.5);

  // 3) ★ HERO OUTDOOR ULTRA-SLIM 13F–1F DIRECTORY + LIVE ANIMATED VERTICAL LED + TOGGLEABLE TAIPEI MINI GLASS SOCK VITRINE
  const totemGroup = new THREE.Group();
  // Placed cleanly on -0.70m plaza in front of left ramp curb (Z=7.45) — ZERO collision with ramps (Z<=6.4) or 5 steps!
  totemGroup.position.set(-5.45, -DROP_H, 7.55);
  totemGroup.rotation.y = 0.24;
  boutiqueEntranceGroup.add(totemGroup);

  // White-Pebble Dry Garden Micro-Plinth (白砾石枯山水微花池) + Smooth Kyoto Boulders + Wispy Japanese Maple (shifted clear of 13F blade!)
  addBox(totemGroup, 5.35, 0.16, 1.90, -0.65, 0.08, 0, matG654Granite, false);
  const pebbleBed = new THREE.Mesh(
    new THREE.BoxGeometry(5.12, 0.04, 1.68),
    new THREE.MeshStandardMaterial({ color: 0xf4f2ec, map: realPebbleMap, bumpMap: realPebbleBump, bumpScale: 0.025, roughness: 0.92 })
  );
  pebbleBed.position.set(-0.65, 0.16, 0); pebbleBed.receiveShadow = true; totemGroup.add(pebbleBed);
  for (let [bx, bz, bs] of [[-2.62, 0.42, 0.19], [-1.72, -0.46, 0.14], [1.45, 0.46, 0.13], [-1.18, 0.56, 0.11]]) {
    const bld = new THREE.Mesh(new THREE.DodecahedronGeometry(bs, 1), new THREE.MeshStandardMaterial({ color: 0x9aa2aa, roughness: 0.88 }));
    bld.scale.set(1.3, 0.62, 1.0); bld.position.set(bx, 0.20, bz); bld.castShadow = true; totemGroup.add(bld);
  }
  buildJapaneseMaple(totemGroup, -2.55, 0.18, -0.28, 0.94);

  // High-Res 13F–1F Modular Floor Directory Texture (Blade 1 — Left)
  const FLOORS_13 = [
    ["13F", "贵宾沙龙"], ["12F", "品牌总部"], ["11F", "IP展厅"], ["10F", "海外业务"],
    ["9F", "棉小妹中心"], ["8F", "设计研发"], ["7F", "智慧品控"], ["6F", "精工包装"],
    ["5F", "自动整烫"], ["4F", "织袜车间B"], ["3F", "织袜车间A"], ["2F", "纱线仓储"], ["1F", "大厅/智能立库"]
  ];
  const dirBladeTex = makeCanvasTex(512, 2048, (ctx, w, h) => {
    // Top 22% Crown: Soft Powder-Blue & Cream Cotton Cloud Header
    const sky = ctx.createLinearGradient(0, 0, 0, 440);
    sky.addColorStop(0, "#cfe6f2"); sky.addColorStop(1, "#e8f3f8");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, 440);
    ctx.fillStyle = "#f9f6ef";
    ctx.beginPath(); ctx.ellipse(90, 415, 110, 44, 0, 0, Math.PI * 2); ctx.ellipse(420, 420, 120, 48, 0, 0, Math.PI * 2); ctx.fill();
    drawCottonMascot(ctx, w / 2, 165, 2.0);
    ctx.fillStyle = "#2d353b"; ctx.font = '800 66px "Microsoft YaHei", sans-serif';
    ctx.textAlign = "center"; ctx.fillText("棉小妹®", w / 2 + 8, 336);
    ctx.fillStyle = "#52606b"; ctx.font = '700 24px "Inter", sans-serif';
    ctx.fillText("COTTON MOPPET", w / 2, 382);

    // Middle 60% Slate-Charcoal Modular Magnetic 13F–1F Floor Index
    ctx.fillStyle = "#2d353a"; ctx.fillRect(0, 440, w, 1250);
    const rowH = 1220 / 13;
    FLOORS_13.forEach(([fl, zh], i) => {
      const y = 456 + i * rowH;
      ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.lineWidth = 2;
      if (i > 0) { ctx.beginPath(); ctx.moveTo(26, y); ctx.lineTo(w - 26, y); ctx.stroke(); }
      ctx.fillStyle = "#ffffff"; ctx.font = '800 38px "Inter", sans-serif';
      ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(fl, 32, y + rowH / 2);
      ctx.fillStyle = "#e5ecee"; ctx.font = '600 34px "Microsoft YaHei", sans-serif';
      ctx.fillText(zh, 132, y + rowH / 2);
      // Tiny minimalist circle icon on right
      ctx.strokeStyle = "rgba(230,242,244,0.75)"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(w - 48, y + rowH / 2, 14, 0, Math.PI * 2); ctx.stroke();
    });

    // Bottom 18% Deep Peacock-Teal Calm Brand Base
    ctx.fillStyle = "#204d57"; ctx.fillRect(0, 1690, w, 358);
    ctx.fillStyle = "#f0f5f6"; ctx.font = '700 44px "Inter", sans-serif';
    ctx.textAlign = "center"; ctx.fillText("LD · MULTI", w / 2, 1845);
    ctx.fillStyle = "#b8d5db"; ctx.font = '600 28px "Microsoft YaHei", sans-serif';
    ctx.fillText("1F–13F 楼层导视", w / 2, 1905);
  }).tex;

  // Blade 1 Mesh (Left Narrow Blade: 0.64m × 2.58m × 0.15m ultra-thin!)
  const bladeH = 2.58, bladeD = 0.15;
  addBox(totemGroup, 0.64, bladeH, bladeD, -0.78, 0.16 + bladeH / 2, 0, matBrushedSilver);
  const dirFront = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, bladeH - 0.08),
    new THREE.MeshStandardMaterial({ map: dirBladeTex, emissiveMap: dirBladeTex, emissive: 0xffffff, emissiveIntensity: 0.16, roughness: 0.26 })
  );
  dirFront.position.set(-0.78, 0.16 + bladeH / 2, bladeD / 2 + 0.004);
  totemGroup.add(dirFront);

  // Blade 2 Mesh (Center Wider Blade: LIVE ANIMATED Vertical Outdoor P2.5 LED Screen! 0.94m × 2.58m × 0.15m)
  const ledCanvas = document.createElement("canvas");
  ledCanvas.width = 512; ledCanvas.height = 1024;
  const ledCtx = ledCanvas.getContext("2d");
  const ledTex = new THREE.CanvasTexture(ledCanvas);
  if (THREE.sRGBEncoding) ledTex.encoding = THREE.sRGBEncoding;

  function redrawOutdoorTotemLED(t) {
    const w = 512, h = 1024;
    const slide = Math.floor((t * 0.22) % 3);
    // Upper 74% Editorial Vertical LED Display
    if (slide === 0) {
      const bg = ledCtx.createLinearGradient(0, 0, 0, 760);
      bg.addColorStop(0, "#ede5d8"); bg.addColorStop(1, "#dfd3c1");
      ledCtx.fillStyle = bg; ledCtx.fillRect(0, 0, w, 760);
      ledCtx.fillStyle = "#4b3e32"; ledCtx.font = '800 58px "Inter", sans-serif'; ledCtx.textAlign = "center";
      ledCtx.fillText("MULTI", w / 2, 110);
      ledCtx.fillStyle = "#6e5d4c"; ledCtx.font = '600 30px "Microsoft YaHei", sans-serif';
      ledCtx.fillText("棉小妹® · 精梳棉织造美学", w / 2, 166);
      // Artistic folded cream, sage & terracotta ribbed cotton socks
      const sockDefs = [[-76, 385, "#f7f2e8", -0.22], [6, 430, "#83967c", -0.18], [88, 475, "#b86b4e", -0.16]];
      sockDefs.forEach(([sx, sy, col, rot]) => {
        ledCtx.save(); ledCtx.translate(w / 2 + sx, sy); ledCtx.rotate(rot);
        ledCtx.fillStyle = col; ledCtx.shadowColor = "rgba(40,30,20,0.22)"; ledCtx.shadowBlur = 18;
        ledCtx.beginPath(); ledCtx.roundRect(-42, -110, 84, 210, 26); ledCtx.fill();
        ledCtx.beginPath(); ledCtx.ellipse(18, 95, 58, 34, 0.15, 0, Math.PI * 2); ledCtx.fill();
        ledCtx.strokeStyle = "rgba(255,255,255,0.28)"; ledCtx.lineWidth = 3;
        for (let rx = -26; rx <= 26; rx += 13) { ledCtx.beginPath(); ledCtx.moveTo(rx, -95); ledCtx.lineTo(rx, 75); ledCtx.stroke(); }
        ledCtx.restore();
      });
      drawCottonMascot(ledCtx, w - 95, 290, 0.95);
      ledCtx.fillStyle = "#5b4d40"; ledCtx.font = '600 24px "Inter", sans-serif';
      ledCtx.fillText("CRAFTED COMFORT · SINCE 2009", w / 2, 695);
    } else if (slide === 1) {
      const bg = ledCtx.createLinearGradient(0, 0, 0, 760);
      bg.addColorStop(0, "#d7eaf4"); bg.addColorStop(1, "#f4efe6");
      ledCtx.fillStyle = bg; ledCtx.fillRect(0, 0, w, 760);
      drawCottonMascot(ledCtx, w / 2, 280, 2.5);
      ledCtx.fillStyle = "#264653"; ledCtx.font = '800 68px "Microsoft YaHei", sans-serif'; ledCtx.textAlign = "center";
      ledCtx.fillText("棉小妹®", w / 2 + 8, 470);
      ledCtx.fillStyle = "#486b7a"; ledCtx.font = '700 28px "Inter", sans-serif';
      ledCtx.fillText("COTTON MOPPET", w / 2, 526);
      ledCtx.fillStyle = "#2f5d62"; ledCtx.font = '600 28px "Microsoft YaHei", sans-serif';
      ledCtx.fillText("天然新疆精梳长绒棉 · 柔软日常", w / 2, 625);
    } else {
      const bg = ledCtx.createLinearGradient(0, 0, 0, 760);
      bg.addColorStop(0, "#19353c"); bg.addColorStop(1, "#224a52");
      ledCtx.fillStyle = bg; ledCtx.fillRect(0, 0, w, 760);
      ledCtx.fillStyle = "#34d399";
      ledCtx.beginPath(); ledCtx.arc(w / 2 - 125, 118, 10, 0, Math.PI * 2); ledCtx.fill();
      ledCtx.fillStyle = "#ecfdf5"; ledCtx.font = '700 34px "Microsoft YaHei", sans-serif'; ledCtx.textAlign = "center";
      ledCtx.fillText("浪迪智慧工厂 · LIVE", w / 2 + 22, 128);
      ledCtx.fillStyle = "#f4f7f8"; ledCtx.font = '800 58px "Inter", sans-serif';
      ledCtx.fillText("SMART KNIT", w / 2, 235);
      const pulse = Math.round(98 + Math.sin(t * 2) * 1);
      ledCtx.fillStyle = "rgba(255,255,255,0.09)";
      ledCtx.beginPath(); ledCtx.roundRect(46, 310, w - 92, 165, 22); ledCtx.fill();
      ledCtx.fillStyle = "#6ee7b7"; ledCtx.font = '800 72px "Inter", sans-serif';
      ledCtx.fillText(`${pulse}.6%`, w / 2, 398);
      ledCtx.fillStyle = "#cce6e4"; ledCtx.font = '600 26px "Microsoft YaHei", sans-serif';
      ledCtx.fillText("Lonati 全自动智慧织袜开机率", w / 2, 448);
      ledCtx.fillStyle = "rgba(255,255,255,0.09)";
      ledCtx.beginPath(); ledCtx.roundRect(46, 510, w - 92, 155, 22); ledCtx.fill();
      ledCtx.fillStyle = "#fbbf24"; ledCtx.font = '800 60px "Inter", sans-serif';
      ledCtx.fillText("1F – 13F", w / 2, 588);
      ledCtx.fillStyle = "#cce6e4"; ledCtx.font = '600 26px "Microsoft YaHei", sans-serif';
      ledCtx.fillText("研发 · 智造 · 跨境 · 明星联名总部", w / 2, 636);
    }
    // Lower 26% Calm Peacock-Teal Brand Base
    ledCtx.fillStyle = "#204d57"; ledCtx.fillRect(0, 760, w, 264);
    ledCtx.fillStyle = "#f2f6f7"; ledCtx.font = '700 48px "Inter", sans-serif'; ledCtx.textAlign = "center";
    ledCtx.fillText("LD · MULTI", w / 2, 875);
    ledCtx.fillStyle = "#c8dfe3"; ledCtx.font = '600 32px "Microsoft YaHei", sans-serif';
    ledCtx.fillText("浪迪袜业 · 辽源 F6 总部", w / 2, 938);
    ledTex.needsUpdate = true;
  }
  redrawOutdoorTotemLED(0);

  addBox(totemGroup, 0.94, bladeH, bladeD, 0.08, 0.16 + bladeH / 2, 0, matBrushedSilver);
  const ledFront = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, bladeH - 0.08),
    new THREE.MeshStandardMaterial({ map: ledTex, emissiveMap: ledTex, emissive: 0xffffff, emissiveIntensity: 0.42, roughness: 0.14 })
  );
  ledFront.position.set(0.08, 0.16 + bladeH / 2, bladeD / 2 + 0.005);
  totemGroup.add(ledFront);

  // Blade 3 Mesh (Right: Toggleable Taipei Eslite Mini Glass Sock Museum Showcase Vitrine! 0.62m × 2.58m × 0.15m)
  vitrineBladeGroup.position.set(0.93, 0.16, 0);
  totemGroup.add(vitrineBladeGroup);
  // Lower champagne-titanium cabinet base + top/side hairline frame
  addBox(vitrineBladeGroup, 0.62, 0.68, bladeD, 0, 0.34, 0, matChampagne);
  addBox(vitrineBladeGroup, 0.62, 0.06, bladeD, 0, bladeH - 0.03, 0, matChampagne);
  addBox(vitrineBladeGroup, 0.04, bladeH - 0.72, bladeD, -0.29, 0.68 + (bladeH - 0.72) / 2, 0, matChampagne);
  addBox(vitrineBladeGroup, 0.04, bladeH - 0.72, bladeD,  0.29, 0.68 + (bladeH - 0.72) / 2, 0, matChampagne);
  const matVitrineBack = new THREE.MeshStandardMaterial({ color: 0xc9b597, roughness: 0.78, metalness: 0.02 });
  addBox(vitrineBladeGroup, 0.54, bladeH - 0.74, 0.03, 0, 0.68 + (bladeH - 0.74) / 2, -0.05, matVitrineBack, false);
  // Warm top LED strip inside glass vitrine
  addBox(vitrineBladeGroup, 0.50, 0.025, 0.06, 0, bladeH - 0.075, 0.0, matLedWarm, false);
  // Clear glass front pane
  const vitGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.54, bladeH - 0.74), matGlassClear);
  vitGlass.position.set(0, 0.68 + (bladeH - 0.74) / 2, bladeD / 2 - 0.004);
  vitrineBladeGroup.add(vitGlass);
  // 3 High-Contrast Real Sculpted 3D Designer Ribbed Socks (Oatmeal, Terracotta, Forest Sage) + 2 Yarn Cones floating inside!
  const sockSpecs = [[-0.12, 2.08, 0xf6efe2, 0x3b4d3e], [-0.12, 1.56, 0xb85d3f, 0xf2e8d8], [0.09, 1.05, 0x456b52, 0xe8dcc8]];
  sockSpecs.forEach(([sx, sy, scol, cuffCol]) => {
    const sm = new THREE.MeshStandardMaterial({ color: scol, roughness: 0.85 });
    const cm = new THREE.MeshStandardMaterial({ color: cuffCol, roughness: 0.82 });
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.055, 8), matChampagne);
    peg.rotation.x = Math.PI / 2; peg.position.set(sx, sy + 0.145, -0.01); vitrineBladeGroup.add(peg);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.26, 0.036), sm);
    leg.position.set(sx, sy, 0.005); vitrineBladeGroup.add(leg);
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.036, 0.038), cm);
    cuff.position.set(sx, sy + 0.095, 0.006); vitrineBladeGroup.add(cuff);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.082, 0.036), sm);
    foot.position.set(sx - 0.028, sy - 0.125, 0.005); foot.rotation.z = 0.25; vitrineBladeGroup.add(foot);
  });
  for (let [yx, yy, ycol] of [[0.14, 2.02, 0xf5ecd9], [0.14, 1.54, 0x8a9c83]]) {
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.22, 12), matDarkCharcoal);
    core.position.set(yx, yy, 0.005); vitrineBladeGroup.add(core);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.058, 0.18, 16), new THREE.MeshStandardMaterial({ color: ycol, roughness: 0.84 }));
    cone.position.set(yx, yy - 0.005, 0.005); vitrineBladeGroup.add(cone);
  }
  // Engraved Brass Badge on Lower Vitrine Base: LD · MULTI / 浪迪智慧工厂
  const brassTex = makeCanvasTex(440, 260, (ctx, w, h) => {
    ctx.fillStyle = "#c9b086"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#8a7350"; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = "#3d3020"; ctx.font = '700 64px "Inter", sans-serif'; ctx.textAlign = "center";
    ctx.fillText("LD · MULTI", w / 2, 112);
    ctx.font = '700 44px "Microsoft YaHei", sans-serif';
    ctx.fillText("浪迪智慧工厂", w / 2, 188);
  }).tex;
  const brassPlaque = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.21), new THREE.MeshStandardMaterial({ map: brassTex, metalness: 0.55, roughness: 0.35 }));
  brassPlaque.position.set(0, 0.36, bladeD / 2 + 0.004);
  vitrineBladeGroup.add(brassPlaque);

  // Soft warm accent light illuminating totem & micro-garden at dusk
  addInteriorLight(-5.1, 1.6, 8.6, 0xffe4bc, 0.65, 8.5);

  // 4) Softening the Real 13m Right Heavy-Cargo Ramp with Sleek Low White-Pebble & Japanese Maple Micro-Planters (Z=6.78, ZERO ramp collision!)
  for (let [px, pw] of [[6.8, 4.6], [12.4, 4.4]]) {
    addBox(boutiqueEntranceGroup, pw, 0.36, 0.72, px, -DROP_H + 0.18, 6.82, matG654Granite, false);
    const pTop = new THREE.Mesh(
      new THREE.BoxGeometry(pw - 0.14, 0.04, 0.58),
      new THREE.MeshStandardMaterial({ color: 0xf4f2ec, map: realPebbleMap, roughness: 0.92 })
    );
    pTop.position.set(px, -DROP_H + 0.36, 6.82); boutiqueEntranceGroup.add(pTop);
    for (let gx = px - pw * 0.35; gx <= px + pw * 0.35; gx += 0.72) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 7), new THREE.MeshStandardMaterial({ color: 0x5c8556, roughness: 0.88 }));
      tuft.position.set(gx, -DROP_H + 0.56, 6.82); boutiqueEntranceGroup.add(tuft);
    }
  }
  buildJapaneseMaple(boutiqueEntranceGroup, 14.3, -DROP_H + 0.36, 6.82, 0.85);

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
  // 8 REAL INDUSTRIAL SELECTIVE PALLET RACKS (Blue Uprights + Diagonal Bracing + Safety-Orange Step Beams + Real Slatted Pallets & Open Blue Sock Totes!)
  const whRackRows = [-18.1, -14.5, -10.9, -7.55];
  const whRackCols = [20.95, 31.75];
  whRackRows.forEach((rz, ri) => {
    whRackCols.forEach((rx, ci) => {
      const rw = 7.2, rd = 2.0, rh = 3.25;
      // Blue steel uprights + diagonal X-bracing + yellow column base guards
      for (let ux of [-rw / 2, 0, rw / 2]) {
        for (let uz of [-rd / 2, rd / 2]) {
          addBox(wingInteriorsGroup, 0.09, rh, 0.09, rx + ux, rh / 2, rz + uz, matRackBlue);
          addBox(wingInteriorsGroup, 0.16, 0.24, 0.16, rx + ux, 0.12, rz + uz, matYellowSafety, false);
        }
        // Horizontal & diagonal steel truss bars between front & back uprights
        for (let ty of [0.6, 1.6, 2.6]) {
          addBox(wingInteriorsGroup, 0.04, 0.04, rd, rx + ux, ty, rz, matRackBlue, false);
          const diag = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, Math.hypot(rd, 0.9), 6), matRackBlue);
          diag.position.set(rx + ux, ty + 0.45, rz); diag.rotation.x = 0.62; wingInteriorsGroup.add(diag);
        }
      }
      // Safety-orange horizontal beams + real sock turnover totes (Tier 1) & real slatted pallets with taped Langdi sock cartons (Tiers 2 & 3)!
      for (let ly of [0.10, 1.15, 2.22]) {
        if (ly > 0.2) {
          addBox(wingInteriorsGroup, rw + 0.06, 0.09, 0.06, rx, ly, rz - rd / 2, matRackOrange);
          addBox(wingInteriorsGroup, rw + 0.06, 0.09, 0.06, rx, ly, rz + rd / 2, matRackOrange);
          for (let sx = -rw / 2 + 0.4; sx <= rw / 2 - 0.4; sx += 0.8) {
            addBox(wingInteriorsGroup, 0.04, 0.03, rd - 0.08, rx + sx, ly, rz, matGunmetal, false);
          }
        }
        for (let bx = -rw / 2 + 0.85; bx <= rw / 2 - 0.85; bx += 1.82) {
          for (let bz of [-0.48, 0.48]) {
            if (ly < 0.2) {
              // Tier 1: Paired open blue ventilated plastic sock turnover crates filled with colorful rolled socks!
              for (let off of [-0.34, 0.34]) {
                const tote = createRealSockTote(0.60, 0.34, 0.48);
                tote.position.set(rx + bx + off, 0.02, rz + bz);
                wingInteriorsGroup.add(tote);
                const tote2 = createRealSockTote(0.60, 0.34, 0.48);
                tote2.position.set(rx + bx + off, 0.36, rz + bz);
                wingInteriorsGroup.add(tote2);
              }
            } else {
              // Tiers 2 & 3: Real slatted wooden Euro-pallets loaded with individual taped Langdi sock shipping cartons!
              const pal = createRealCartonPallet(2, 1, 2, 0.56, 0.36, 0.68);
              pal.position.set(rx + bx, ly + 0.04, rz + bz);
              wingInteriorsGroup.add(pal);
            }
          }
        }
      }
      const tag = makeTextSprite(`A${ri * 2 + ci + 1}`, "rgba(15, 23, 42, 0.90)", "#f8fafc", "#38bdf8", 44, true, 256);
      tag.scale.set(1.35, 0.56, 1); tag.position.set(rx, 3.68, rz); wingInteriorsGroup.add(tag);
    });
  });
  // South Sunlit Warehouse Office/Tally Real Workstations (Tubular Steel Desks + Dual Monitors + Swivel Chairs!)
  for (let dx of [14.5, 18.5, 22.5, 26.5, 30.0]) {
    createRealOfficeWorkstation(wingInteriorsGroup, dx, -1.65);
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
  westDoorBadge.scale.set(6.8, 1.05, 1); westDoorBadge.position.set(-36.4, 4.1, -6.75); wingInteriorsGroup.add(westDoorBadge);
  addBox(wingInteriorsGroup, 29.4, 5.2, 0.10, -25.5, 2.6, 0.0, matGlassClear, false);
  for (let cx of [-18.0, -25.2, -32.4, -39.6]) {
    addBox(wingInteriorsGroup, 0.72, 5.4, 0.72, cx, 2.7, 0.0, matRedCol);
    for (let cz of [-9.0, -18.0]) {
      addBox(wingInteriorsGroup, 0.70, 5.2, 0.70, cx, 2.6, cz, matWhiteWall);
      addBox(wingInteriorsGroup, 0.72, 1.15, 0.72, cx, 0.58, cz, matGunmetal);
    }
  }
  // ★ REAL 3D HOSIERY DYEING & ROTARY SOCK BOARDING MACHINERY IN WEST WORKSHOP (ZERO GREY BOXES!)
  const boardingCarousels = [];

  // 1) Real 316L Stainless Rotary Drum Sock Dyeing Machine (滚筒染袜机 BL-200 系列)
  function createRealSockDyeingMachine(parent, x, z) {
    const g = new THREE.Group();
    // Welded stainless frame cradle
    addBox(g, 1.85, 0.24, 1.65, 0, 0.12, 0, matGunmetal, true);
    // Horizontal cylindrical 316L stainless dyeing drum
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 1.55, 28), matStainless316);
    drum.rotation.x = Math.PI / 2; drum.position.set(0, 1.08, 0); drum.castShadow = true; g.add(drum);
    // Front bolted circular glass porthole door + colorful tumbling socks visible inside!
    const flange = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 10, 24), matGunmetal);
    flange.position.set(0, 1.08, 0.79); g.add(flange);
    const glassDoor = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.04, 22), matGlassClear);
    glassDoor.rotation.x = Math.PI / 2; glassDoor.position.set(0, 1.08, 0.79); g.add(glassDoor);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const sk = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), matSockColors[i % matSockColors.length]);
      sk.position.set(Math.cos(a) * 0.20, 1.02 + Math.sin(a) * 0.16, 0.68); g.add(sk);
    }
    const handleWheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 8, 16), matBrushedSilver);
    handleWheel.position.set(0, 1.08, 0.85); g.add(handleWheel);
    // Side cylindrical dye dosing tank + stainless steam pipe + PLC control pedestal
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.05, 18), matStainless316);
    tank.position.set(1.18, 0.72, -0.15); tank.castShadow = true; g.add(tank);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.1, 10), matStainless316);
    pipe.position.set(-0.85, 1.75, -0.45); g.add(pipe);
    addBox(g, 0.42, 1.35, 0.32, -1.15, 0.68, 0.35, matWhiteWall, true);
    addBox(g, 0.32, 0.24, 0.04, -1.15, 1.18, 0.52, new THREE.MeshBasicMaterial({ color: 0x0ea5e9 }), false);
    g.position.set(x, 0, z); parent.add(g);
  }

  // 2) Real Tapered Trapezoidal Stainless Exhaust Hood + Overhead Cylindrical Spiral Duct
  function createRealExhaustHood(parent, x, z) {
    const g = new THREE.Group();
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 2.45, 0.88, 4), matStainless316);
    canopy.rotation.y = Math.PI / 4; canopy.scale.set(1.15, 1.0, 1.75);
    canopy.position.set(0, 3.65, 0); canopy.castShadow = true; g.add(canopy);
    addBox(g, 3.95, 0.12, 6.0, 0, 3.18, 0, matGunmetal, false);
    const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.35, 16), matHoodSteel);
    riser.position.set(0, 4.55, 0); g.add(riser);
    g.position.set(x, 0, z); parent.add(g);
  }

  // 3) Real Automatic Rotary Carousel Hosiery Steam Boarding Machine (星雅 XY-180/240 全自动转盘袜子蒸汽定型机 + 铝袜板!)
  function createRealRotarySockBoardingMachine(parent, x, z) {
    const g = new THREE.Group();
    // Base pedestal & curved rear stainless steam/drying chamber hood
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.72, 24), matWhiteWall);
    base.position.y = 0.36; base.castShadow = true; g.add(base);
    const steamChamber = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.42, 1.25, 24, 1, false, Math.PI * 0.95, Math.PI * 1.1),
      matStainless316
    );
    steamChamber.position.y = 1.35; steamChamber.castShadow = true; g.add(steamChamber);
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.2, 12), matHoodSteel);
    chimney.position.set(0, 2.45, -0.75); g.add(chimney);
    // Rotating carousel deck bristling with 14 REAL 3D foot-shaped aluminum sock boarding forms (袜板)!
    const carousel = new THREE.Group();
    const ringDeck = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.08, 28), matGunmetal);
    ringDeck.position.y = 0.76; carousel.add(ringDeck);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      // Half bare gleaming aluminum sock forms, half dressed in crisp white/black/navy athletic crew socks!
      const isDressed = (i % 3 !== 0);
      const sockMat = isDressed ? matSockColors[i % 4] : matStainless316;
      const form = new THREE.Mesh(geoSockBoardForm, sockMat);
      form.position.set(Math.cos(a) * 1.12, 1.06, Math.sin(a) * 1.12);
      form.rotation.y = -a + Math.PI / 2;
      form.castShadow = true;
      carousel.add(form);
    }
    g.add(carousel);
    boardingCarousels.push(carousel);
    // PLC touchscreen control pillar + rolling blue sock turnover tote cart right beside operator station!
    addBox(g, 0.34, 1.45, 0.28, 1.55, 0.725, 0.65, matWhiteWall, true);
    addBox(g, 0.26, 0.20, 0.04, 1.55, 1.28, 0.80, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), false);
    const tote = createRealSockTote(0.62, 0.34, 0.46);
    tote.position.set(-1.35, 0.12, 1.15); g.add(tote);
    g.position.set(x, 0, z); parent.add(g);
  }

  // 4) Real Industrial Stainless Drum Sock Tumble Dryer (大型滚筒袜子烘干机)
  function createRealSockDryer(parent, x, z) {
    const g = new THREE.Group();
    addBox(g, 1.68, 2.05, 1.75, 0, 1.025, 0, matStainless316, true);
    addBox(g, 1.62, 0.28, 0.06, 0, 1.88, 0.88, matDarkCharcoal, false);
    addBox(g, 0.42, 0.10, 0.08, 0.45, 1.88, 0.89, new THREE.MeshBasicMaterial({ color: 0x22d3ee }), false);
    // Large recessed circular chrome-rimmed front glass porthole door with tumbling socks inside!
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.055, 12, 24), matBrushedSilver);
    rim.position.set(0, 1.08, 0.89); g.add(rim);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.08, 22), matDarkCharcoal);
    inner.rotation.x = Math.PI / 2; inner.position.set(0, 1.08, 0.84); g.add(inner);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.03, 22), matGlassClear);
    glass.rotation.x = Math.PI / 2; glass.position.set(0, 1.08, 0.90); g.add(glass);
    for (let i = 0; i < 5; i++) {
      const sk = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), matSockColors[i % matSockColors.length]);
      sk.position.set((i - 2) * 0.12, 0.86 + (i % 2) * 0.10, 0.85); g.add(sk);
    }
    const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.85, 12), matHoodSteel);
    vent.position.set(0, 2.45, -0.35); g.add(vent);
    g.position.set(x, 0, z); parent.add(g);
  }

  // 5) Real White-Aluminum & Glass Whole-Building Heating Plant Room (整栋楼供热机房 — NO MORE ORANGE BLOCK!)
  function createRealHeatingPlantRoom(parent, cx, cz) {
    const g = new THREE.Group();
    const rw = 4.8, rd = 3.6, rh = 3.0;
    // Lower white solid aluminum panels (1.1m high) + upper clear multi-pane glass windows + white mullions!
    addBox(g, rw, 1.10, 0.08, 0, 0.55, -rd / 2, matWhiteWall, true);
    addBox(g, rw, 1.10, 0.08, 0, 0.55,  rd / 2, matWhiteWall, true);
    addBox(g, 0.08, 1.10, rd, -rw / 2, 0.55, 0, matWhiteWall, true);
    addBox(g, 0.08, 1.10, rd,  rw / 2, 0.55, 0, matWhiteWall, true);
    addBox(g, rw, 1.85, 0.04, 0, 2.02, -rd / 2, matGlassClear, false);
    addBox(g, rw, 1.85, 0.04, 0, 2.02,  rd / 2, matGlassClear, false);
    addBox(g, 0.04, 1.85, rd, -rw / 2, 2.02, 0, matGlassClear, false);
    addBox(g, 0.04, 1.85, rd,  rw / 2, 2.02, 0, matGlassClear, false);
    for (let mx = -rw / 2; mx <= rw / 2 + 0.01; mx += rw / 4) {
      addBox(g, 0.07, rh, 0.07, mx, rh / 2, -rd / 2, matWhiteWall, false);
      addBox(g, 0.07, rh, 0.07, mx, rh / 2,  rd / 2, matWhiteWall, false);
    }
    addBox(g, rw + 0.1, 0.10, 0.10, 0, rh, -rd / 2, matWhiteWall, false);
    addBox(g, rw + 0.1, 0.10, 0.10, 0, rh,  rd / 2, matWhiteWall, false);
    addBox(g, 0.10, 0.10, rd + 0.1, -rw / 2, rh, 0, matWhiteWall, false);
    addBox(g, 0.10, 0.10, rd + 0.1,  rw / 2, rh, 0, matWhiteWall, false);
    // INSIDE: Horizontal cylindrical red supply & blue return main header manifolds + 5 risers + red valve handwheels!
    const supHdr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.6, 16), matPipeRed);
    supHdr.rotation.z = Math.PI / 2; supHdr.position.set(0, 1.95, -0.65); g.add(supHdr);
    const retHdr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.6, 16), matPipeBlue);
    retHdr.rotation.z = Math.PI / 2; retHdr.position.set(0, 1.35, -0.65); g.add(retHdr);
    for (let vx = -1.4; vx <= 1.41; vx += 0.70) {
      const rPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.45, 10), matPipeRed);
      rPipe.position.set(vx, 1.25, -0.65); g.add(rPipe);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 16), matPipeRed);
      wheel.position.set(vx, 1.65, -0.48); g.add(wheel);
    }
    // 2 Blue Circulation Pumps + Vertical Cylindrical Pressure Expansion Tank
    for (let px of [-0.95, 0.25]) {
      const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.56, 14), matPipeBlue);
      pump.rotation.z = Math.PI / 2; pump.position.set(px, 0.45, 0.55); g.add(pump);
    }
    const expTank = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.65, 18), matPipeRed);
    expTank.position.set(1.55, 0.95, 0.55); g.add(expTank);
    const expDome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), matPipeRed);
    expDome.position.set(1.55, 1.78, 0.55); g.add(expDome);
    // Overhead silver aluminum-jacketed DN32 independent pipes with red/blue ID rings exiting EAST toward Lobby!
    const dn32Sup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 12.2, 12), matStainless316);
    dn32Sup.rotation.z = Math.PI / 2; dn32Sup.position.set(5.2, 3.45, 0.6); g.add(dn32Sup);
    const dn32Ret = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 12.2, 12), matStainless316);
    dn32Ret.rotation.z = Math.PI / 2; dn32Ret.position.set(5.2, 3.25, 0.6); g.add(dn32Ret);
    const redRing = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.45, 12), matPipeRed);
    redRing.rotation.z = Math.PI / 2; redRing.position.set(2.5, 3.45, 0.6); g.add(redRing);
    const blueRing = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.45, 12), matPipeBlue);
    blueRing.rotation.z = Math.PI / 2; blueRing.position.set(2.5, 3.25, 0.6); g.add(blueRing);
    g.position.set(cx, 0, cz); parent.add(g);
  }

  // Place 3 Stainless Drum Sock Dyeing Machines under 3 Tapered Overhead Exhaust Hoods + Continuous Overhead Spiral Duct!
  const mainDuct = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 21.0, 16), matHoodSteel);
  mainDuct.rotation.z = Math.PI / 2; mainDuct.position.set(-26.5, 4.95, -18.2); wingInteriorsGroup.add(mainDuct);
  for (let mx of [-33.5, -26.5, -19.5]) {
    createRealSockDyeingMachine(wingInteriorsGroup, mx, -18.2);
    createRealExhaustHood(wingInteriorsGroup, mx, -18.2);
  }
  // Place 6 Real Rotary Carousel Hosiery Steam Boarding Machines (星雅 XY-240 旋转铝袜板定型机!) in the West Boarding Zone!
  for (let bx of [-33.2, -26.8, -20.4]) {
    createRealRotarySockBoardingMachine(wingInteriorsGroup, bx, -12.6);
    createRealRotarySockBoardingMachine(wingInteriorsGroup, bx, -9.8);
  }
  // Place 4 Real Industrial Stainless Drum Sock Tumble Dryers (烘干机) + Real Glass Whole-Building Heating Plant Room!
  for (let dx of [-35.2, -32.4, -29.6, -26.8]) {
    createRealSockDryer(wingInteriorsGroup, dx, -2.5);
  }
  createRealHeatingPlantRoom(wingInteriorsGroup, -21.0, -2.5);

  const heatPlantBadge = makeTextSprite("整栋楼供热机房 (距大厅仅10m · DN32独立并联源)", "rgba(154, 52, 18, 0.94)", "#fef08a", "#fb923c", 30, true, 920);
  heatPlantBadge.scale.set(9.8, 1.28, 1); heatPlantBadge.position.set(-21.0, 4.2, -2.6); wingInteriorsGroup.add(heatPlantBadge);
  const westBadge = makeTextSprite("西侧染袜/转盘定型车间 (BL滚筒染袜机+星雅XY转盘袜板定型机)", "rgba(15, 23, 42, 0.90)", "#e2e8f0", "#f59e0b", 28, true, 1024);
  westBadge.scale.set(11.2, 1.28, 1); westBadge.position.set(-27.0, 5.4, -14.0); wingInteriorsGroup.add(westBadge);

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

  // ---------- 13. REALISTIC TRAFFIC AGENTS (REAL LIDAR AGV + REAL ARTICULATED HUMANS + REAL ELECTRIC PALLET JACK!) ----------
  function createAGVRobot() {
    const g = new THREE.Group();
    const matAgvWhite = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.24, metalness: 0.32 });
    // Sleek rounded-edge low-profile AGV chassis (main deck + 4 rounded corner bumpers + 4 drive wheels)
    addBox(g, 0.80, 0.22, 1.00, 0, 0.16, 0, matAgvWhite, true);
    for (let cx of [-0.39, 0.39]) for (let cz of [-0.48, 0.48]) {
      const cor = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 10), matAgvWhite);
      cor.position.set(cx, 0.16, cz); g.add(cor);
    }
    for (let wx of [-0.36, 0.36]) for (let wz of [-0.32, 0.32]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 12), matDarkCharcoal);
      wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.075, wz); g.add(wh);
    }
    // Recessed front 360-degree LiDAR scanner turret + glowing cyan LED light band!
    const lidar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 14), matDarkCharcoal);
    lidar.position.set(0, 0.22, 0.52); g.add(lidar);
    addBox(g, 0.86, 0.035, 1.06, 0, 0.17, 0, matLedCyan, false);
    // Hydraulic scissor-lift turntable + REAL slatted Euro-pallet + 4 individual taped Langdi sock cartons!
    const liftDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.06, 20), matGunmetal);
    liftDisc.position.y = 0.30; g.add(liftDisc);
    const load = createRealCartonPallet(2, 2, 1, 0.36, 0.48, 0.40);
    load.position.set(0, 0.33, 0); g.add(load);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.78, 32), new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.025; g.add(ring);
    return g;
  }

  function createPerson(pantsColor, topColor) {
    const g = new THREE.Group();
    const matSkin = new THREE.MeshStandardMaterial({ color: 0xf1c7a5, roughness: 0.72 });
    const matHair = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.85 });
    const matTop  = new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.75 });
    const matPant = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.82 });
    const matShoe = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.7 });
    // Sculpted head + hair cap + neck
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), matSkin);
    head.position.y = 1.62; head.castShadow = true; g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), matHair);
    hair.position.set(0, 1.64, -0.01); g.add(hair);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.09, 8), matSkin);
    neck.position.y = 1.49; g.add(neck);
    // Rounded shoulders & tailored workwear jacket + two separate arms
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.135, 0.58, 12), matTop);
    torso.scale.set(1.18, 1.0, 0.72); torso.position.y = 1.18; torso.castShadow = true; g.add(torso);
    for (let sx of [-0.21, 0.21]) {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), matTop);
      sh.position.set(sx, 1.41, 0); g.add(sh);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.54, 8), matTop);
      arm.position.set(sx * 1.06, 1.15, 0.03); arm.rotation.x = -0.14; arm.castShadow = true; g.add(arm);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), matSkin);
      hand.position.set(sx * 1.06, 0.86, 0.08); g.add(hand);
    }
    // Two separate legs + shoes (NOT one cylinder!)
    for (let lx of [-0.095, 0.095]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.82, 10), matPant);
      leg.position.set(lx, 0.45, 0); leg.castShadow = true; g.add(leg);
      const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), matShoe);
      shoe.scale.set(0.85, 0.55, 1.65); shoe.position.set(lx, 0.04, 0.04); g.add(shoe);
    }
    return g;
  }

  function createManualPalletCart() {
    const g = new THREE.Group();
    // REAL Electric Pallet Jack (twin steel forks + front load rollers + yellow battery powerhead + angled steering tiller handle!)
    for (let fx of [-0.28, 0.28]) {
      addBox(g, 0.15, 0.055, 1.18, fx, 0.055, 0, matYellowSafety, true);
      const rol = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.10, 10), matDarkCharcoal);
      rol.rotation.z = Math.PI / 2; rol.position.set(fx, 0.04, -0.52); g.add(rol);
    }
    // Battery powerhead unit + drive wheel
    addBox(g, 0.72, 0.62, 0.36, 0, 0.38, 0.72, matYellowSafety, true);
    addBox(g, 0.68, 0.22, 0.34, 0, 0.74, 0.72, matDarkCharcoal, true);
    const driveWh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), matDarkCharcoal);
    driveWh.rotation.z = Math.PI / 2; driveWh.position.set(0, 0.11, 0.74); g.add(driveWh);
    // Angled ergonomic steering tiller arm + loop grip
    const tiller = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.92, 8), matDarkCharcoal);
    tiller.position.set(0, 0.96, 1.02); tiller.rotation.x = 0.52; g.add(tiller);
    const grip = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 14), matDarkCharcoal);
    grip.position.set(0, 1.32, 1.24); grip.rotation.x = 0.4; g.add(grip);
    // REAL Slatted Euro-Pallet + 2x2x2 Individual Taped Langdi Sock Shipping Cartons!
    const load = createRealCartonPallet(2, 2, 2, 0.44, 0.42, 0.48);
    load.position.set(0, 0.08, 0); g.add(load);
    const worker = createPerson(0x1f2937, 0x2563eb); worker.position.set(0, 0, 1.52); g.add(worker);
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

  // ---------- 14. CAMERA PRESETS (V5 BOUTIQUE ENTRANCE + 13F TOTEM + V4 FULL-FLOOR 80.43m × 27.0m) ----------
  const CAM_PRESETS = {
    boutique_gate:  { pos: [-2.8, 1.78, 16.4],   target: [-1.6, 2.15, 2.4],   building: true,  ceiling: true,  fov: 48 },
    side_left_45:   { pos: [-11.8, 2.05, 11.4],  target: [-0.8, 2.35, 2.4],   building: true,  ceiling: true,  fov: 48 },
    side_right_45:  { pos: [12.4, 2.10, 12.6],   target: [-1.2, 2.25, 2.6],   building: true,  ceiling: true,  fov: 48 },
    side_east_wall: { pos: [78.0, 28.0, 26.0],   target: [32.0, 26.0, -9.0],  building: true,  ceiling: true,  fov: 44 },
    totem_closeup:  { pos: [-4.20, 1.15, 11.75], target: [-5.40, 0.78, 7.55], building: true,  ceiling: true,  fov: 44 },
    cutaway:        { pos: [0.0, 42.0, 44.0],    target: [0.0, 0.5, -12.0],   building: false, ceiling: false, fov: 48 },
    warehouse_east: { pos: [26.5, 19.5, 13.5],   target: [25.0, 1.0, -13.5],  building: false, ceiling: false, fov: 48 },
    workshop_west:  { pos: [-25.5, 19.5, 13.5],  target: [-25.0, 1.0, -13.5], building: false, ceiling: false, fov: 48 },
    exterior:       { pos: [66.0, 34.0, 74.0],   target: [6.0, 24.0, -8.0],   building: true,  ceiling: true,  fov: 44 },
    entrance:       { pos: [1.8, 2.9, 15.8],     target: [2.8, 1.8, 0.2],     building: true,  ceiling: true,  fov: 52 },
    lobby_in:       { pos: [0.0, 2.25, -2.55],   target: [0.0, 1.95, -9.5],   building: false, ceiling: true,  fov: 96 },
    left_welcome:   { pos: [-2.1, 2.15, -2.35],  target: [-8.1, 1.65, -5.85], building: false, ceiling: true,  fov: 74 },
    right_cargo:    { pos: [1.9, 2.15, -5.65],   target: [9.0, 1.65, -3.25],  building: false, ceiling: true,  fov: 74 },
    elevators:      { pos: [0.0, 2.1, -7.6],     target: [0.0, 1.8, -15.5],   building: false, ceiling: true,  fov: 60 },
  };

  let camLerp = null, isBuildingMode = true, isCeilingVisible = true;
  let boutiqueMode = "twin"; // "twin" (选定款双立牌 67304005.jpg) | "triple" (选定款+三片式袜艺橱窗) | "off" (原工业门)
  let isDimsVisible = !isGuideMode, isAnimPlaying = !isGuideMode, isNightMode = false, isWinterMode = false;

  const btnBoutique = document.getElementById("btn-toggle-boutique");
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
    const isBoutiqueOn = boutiqueMode !== "off";
    boutiqueEntranceGroup.visible = isBoutiqueOn;
    buildingBoutiqueGroup.visible = isBoutiqueOn;
    vitrineBladeGroup.visible = boutiqueMode === "triple";
    f6ColSign.visible = !isBoutiqueOn;
    if (!isGuideMode) {
      if (btnBoutique) {
        btnBoutique.classList.toggle("active", isBoutiqueOn);
        btnBoutique.textContent = boutiqueMode === "twin" ? "🏮 选定款双立牌" : (boutiqueMode === "triple" ? "🏮 三片式袜艺橱窗" : "🏭 原工业门");
      }
      btnCutaway.classList.toggle("active", !isBuildingMode);
      btnBuilding.classList.toggle("active", isBuildingMode);
      btnCeiling.classList.toggle("active", ceilingGroup.visible);
      btnDims.classList.toggle("active", isDimsVisible);
      btnAnim.classList.toggle("active", isAnimPlaying);
      btnWinter.classList.toggle("active", isWinterMode);
      btnNight.classList.toggle("active", isNightMode);
      liveModeTag.textContent = isBuildingMode ? (isBoutiqueOn ? "V7悬挑原木大门顶" : "13层整楼") : (isCeilingVisible ? "V4室内含顶棚" : "V4全层剖视");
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

  const savedDayEnv = scene.environment;
  function applyLightingTheme() {
    if (isGuideMode) return;
    if (isNightMode) {
      scene.background.setHex(0x0b1526); if (scene.fog) scene.fog.color.setHex(0x0b1526);
      scene.environment = null;
      hemiLight.intensity = 0.28; sunLight.intensity = 0.14; sunLight.color.setHex(0x7ca6e8); fillLight.intensity = 0.16;
      interiorLights.forEach((o) => (o.light.intensity = o.baseIntensity * 2.55));
      matCottonSq.emissiveIntensity = 0.95; matWarmLantern.emissiveIntensity = 1.35;
      ledFront.material.emissiveIntensity = 0.82; dirFront.material.emissiveIntensity = 0.55;
      renderer.toneMappingExposure = 0.92;
    } else {
      scene.background.setHex(0x162235); if (scene.fog) scene.fog.color.setHex(0x162235);
      scene.environment = savedDayEnv;
      hemiLight.intensity = 0.80; sunLight.intensity = 1.15; sunLight.color.setHex(0xfff6e8); fillLight.intensity = 0.35;
      interiorLights.forEach((o) => (o.light.intensity = o.baseIntensity));
      matCottonSq.emissiveIntensity = 0.32; matWarmLantern.emissiveIntensity = 0.58;
      ledFront.material.emissiveIntensity = 0.42; dirFront.material.emissiveIntensity = 0.16;
      renderer.toneMappingExposure = 1.08;
    }
  }

  if (btnBoutique) {
    btnBoutique.addEventListener("click", () => {
      boutiqueMode = boutiqueMode === "twin" ? "triple" : (boutiqueMode === "triple" ? "off" : "twin");
      syncSceneVisibility();
      if (!isBuildingMode) flyTo("boutique_gate");
    });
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
    { src: "./assets/v13_01_left_day.jpg",   title: "★ V13-01｜【左 45° · 白天】100% 统一炭黑横带 + 3.85m 悬挑原木顶 6 筒灯 + 同款 13F 双立牌" },
    { src: "./assets/v13_02_center_day.jpg", title: "★ V13-02｜【正视中 · 白天】100% 统一炭黑方柱 + 原木雨棚顶 + 叠挂棉小妹®/浪迪智慧工厂 + 双立牌" },
    { src: "./assets/v13_03_right_day.jpg",  title: "★ V13-03｜【右 45° · 白天】沿 13m 黑栏杆缓坡回望 · 100% 统一炭黑横带/原木顶/双立牌" },
    { src: "./assets/v13_04_left_night.jpg", title: "★ V13-04｜【左 45° · 夜晚 17:45】与白天像素级同构 · 2700K 原木顶暖光筒灯 + 发光双立牌" },
    { src: "./assets/v13_05_center_night.jpg",title:"★ V13-05｜【正视中 · 夜晚 17:45】与白天像素级同构 · 暖光大堂透视 + 发光 LD·MULTI 浪迪袜业" },
    { src: "./assets/v13_06_right_night.jpg",title: "★ V13-06｜【右 45° · 夜晚 17:45】与白天像素级同构 · 暖光原木天花筒灯 + 发光 13F 双立牌" },
    { src: "./assets/v10_e4_exact_realgate_kyoto_dusk.jpg",   title: "★ V6-04｜实物厂区大门 1:1（傍晚）：左保安亭+中车道+右实拍米白原楼 · 京都微庭院与发光双立牌" },
    { src: "./assets/v5_01_real_f6_jp_microreno.jpg",         title: "★ V6-05｜实物 F6 侧角原图 1:1 修正版：零虚构街角 · 保连续主楼/蓝绿楼梯间/真实抬杆与 13F 双立牌" },
    { src: "./assets/v5_03_13f_twinblade_closeup.jpg",        title: "★ V6-06｜户外 13F–1F 超薄 15cm 拉丝钛钢双立牌 + P2.5 竖屏 LED 精工打样特写" },
    { src: "./assets/v5_07_facade_front_f1.jpg",              title: "★ V8-01｜F6 实拍正面原位升级：保留原字位换拉丝银+暖橙织带 LD 浪迪袜业 MULTI" },
    { src: "./assets/v5_08_facade_side_s1.jpg",               title: "★ V8-02｜F6 实拍侧面原楼升级：多色立体棉朵 + 孔雀蓝香槟金边竖排 棉小妹®" },
    { src: "./assets/v4_01_smart_warehouse_epoxy_plan.jpg",    title: "★ V4-01｜右侧智能仓水泥灰环氧地坪目视化施工图（RAL 7037/7012/5008色卡+放线规范）" },
    { src: "./assets/v4_03_smart_warehouse_epoxy_render.jpg",  title: "★ V4-02｜东侧智能仓视角①：水泥灰 6S 主干道、AGV 动线与南侧办公区实景" },
    { src: "./assets/v4_07_smart_warehouse_west_docking.jpg",  title: "★ V4-03｜东侧智能仓视角②：西连廊入口 B1–B3 青色 AGV 接驳位与中轴纵深" },
    { src: "./assets/v4_08_smart_warehouse_south_office.jpg",  title: "★ V4-04｜东侧智能仓视角③：南侧 72.7㎡ 采光理货办公与深蓝灰安全人行道全景" },
    { src: "./assets/v4_09_west_dyeing_workshop_6s.jpg",       title: "★ V4-05｜西侧染袜/定型车间①：BL滚筒染袜机 + 星雅XY转盘铝袜板定型机 + 蓝色周转袜筐" },
    { src: "./assets/v4_13_west_sock_boarding_dryers.jpg",     title: "★ V4-06｜西侧定型与烘干特写②：转盘蒸汽定型机铝袜板实景 + 4台滚筒袜子烘干机" },
    { src: "./assets/v4_10_west_heating_plant_door.jpg",       title: "★ V4-07｜西侧供热机房与上货门③：DN32独立供暖引出管 + 已确认保温快卷上货门" },
    { src: "./assets/v4_02_full_1f_v4_masterplan.jpg",         title: "★ V4-08｜一层全层 2,079.6㎡ 对称大厅 × 染袜定型供热机房 × 智能仓总平面规划图" },
    { src: "./assets/v4_11_lobby_v4_aerial_cutaway.jpg",       title: "★ V4-09｜V4 对称大厅 45° 鸟瞰剖视全览（对称三跨 + 双层门斗 + 13m顺墙缓坡）" },
    { src: "./assets/v4_04_lobby_v4_hero_interior.jpg",        title: "★ V4-10｜V4 对称大厅正视全景（左茶色屏+浪迪会客 · 鹅卵石软隔断 · 右角半弧监控）" },
    { src: "./assets/v4_12_lobby_v4_reverse_curtainwall.jpg",  title: "★ V4-11｜V4 对称大厅逆向回望南幕墙（双层防寒门斗 + 两侧20柱贴窗暗藏暖气全景）" },
    { src: "./assets/v4_05_lobby_v4_left_langdi_lounge.jpg",   title: "★ V4-12｜V4 左翼大样：茶色玻璃98寸屏 + 浪迪2009创业历程 + 会客沙发 + 室内微水景" },
    { src: "./assets/v4_14_lobby_sock_showcase_detail.jpg",    title: "★ V4-13｜V4 左翼特写：浪迪精品运动袜脚模陈列柜 + 精梳棉纱筒 + 精密织袜针筒展柜" },
    { src: "./assets/v4_06_lobby_v4_right_curved_security.jpg",title: "★ V4-14｜V4 右翼大样：半弧形透明玻璃监控收发室 + 18柱立式暖气 + 8大品牌墙" },
    { src: "./assets/09_real_materials_exterior_v3.jpg",       title: "★ V4-15｜主入口实材外观：双层防寒门斗 + 13m 长泰G654火烧拉槽缓坡 + 304包柱" },
    { src: "./assets/07_elevator_hall_v3.jpg",                 title: "★ V4-16｜电梯前室 4 梯镜像实景 + 发光生产安全标识提示语" },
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
    boardingCarousels.forEach((c, idx) => { c.rotation.y = t * (0.35 + (idx % 2) * 0.08); });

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
      if (simTime - lastTvUpdate > 0.12) { redrawTV(simTime); redrawOutdoorTotemLED(simTime); lastTvUpdate = simTime; }
    }
    controls.update(); renderer.render(scene, camera);
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
  if (!isGuideMode && window.innerWidth < 820) { specPanel.classList.add("collapsed"); btnToggleSpecs.classList.remove("active"); }

  const initCam = urlParams.get("cam") || "boutique_gate";
  const initNight = urlParams.get("night") === "1";
  const initStyle = urlParams.get("style");
  if (initStyle === "twin" || initStyle === "off" || initStyle === "triple") boutiqueMode = initStyle;
  if (initNight) isNightMode = true;
  if (CAM_PRESETS[initCam]) {
    const p = CAM_PRESETS[initCam];
    isBuildingMode = p.building; isCeilingVisible = p.ceiling;
    if (p.fov) { camera.fov = p.fov; camera.updateProjectionMatrix(); }
    camera.position.set(...p.pos); controls.target.set(...p.target);
    document.querySelectorAll(".cam-btn").forEach((b) => b.classList.toggle("active", b.dataset.cam === initCam));
  }
  syncSceneVisibility(); applyLightingTheme(); animate();
})();
