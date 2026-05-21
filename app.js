/* =========================================================
   SHELF™ — app.js
   Three.js WebGL packaging | GSAP animations | Cart logic
   Web Audio API sound system | Product facts modal
   ========================================================= */

gsap.registerPlugin(ScrollTrigger);

// ── Date stamp ──
document.getElementById('receipt-date').textContent =
  new Date().toLocaleDateString('en-US', { month:'2-digit', day:'2-digit', year:'numeric' });

// ── Product definitions with extended metrics ──
const PRODUCTS = [
  {
    id: 'branding',
    category: 'IDENTITY',
    name: 'Brand Identity',
    desc: 'Logo, palette, type system & full brand guidelines.',
    price: 4800,
    sku: 'SHF-001-BRD',
    color: 0xc8372d,
    accentHex: '#c8372d',
    bgHex: '#fdf0ee',
    labelColor: '#fff',
    shape: 'box',
    emoji: '★',
    delivery: '14–21 Days',
    status: 'IN STOCK',
    benefits: ['Logo Concepts: 3 options', 'Brand Style Guide: 48 pgs', 'Typography System: 1 set', 'Vector Formats: SVG/PDF'],
    photo: 'brand_identity_photo.png',
    promo: 'POPULAR',
    aisle: 'shelf-01'
  },
  {
    id: 'content',
    category: 'CREATIVE',
    name: 'Content Studio',
    desc: 'Photography, copywriting & social content bundles.',
    price: 2600,
    sku: 'SHF-004-CNT',
    color: 0x2d7a3a,
    accentHex: '#2d7a3a',
    bgHex: '#edf7ef',
    labelColor: '#fff',
    shape: 'box',
    emoji: '✦',
    delivery: '7–10 Days',
    status: 'IN STOCK',
    benefits: ['Photo Assets: 30 items', 'Copywriting: 10 posts', 'Content Strategy: 1 serving', 'Revisions: 2 rounds'],
    photo: 'brand_identity_photo.png',
    promo: '',
    aisle: 'shelf-01'
  },
  {
    id: 'webdesign',
    category: 'DIGITAL',
    name: 'Web Design',
    desc: 'Custom UI/UX design + responsive front-end build.',
    price: 7200,
    sku: 'SHF-002-WEB',
    color: 0x2b5fa8,
    accentHex: '#2b5fa8',
    bgHex: '#eef3fc',
    labelColor: '#fff',
    shape: 'box',
    emoji: '⬡',
    delivery: '21–28 Days',
    status: 'LIMITED SLOT',
    benefits: ['Figma UX Design: Included', 'React / HTML Build: High Perf', 'Domain Setup: 1 unit', 'SEO Optimizations: Core'],
    photo: 'web_design_photo.png',
    promo: 'BEST SELLER',
    aisle: 'shelf-02'
  },
  {
    id: 'motion',
    category: 'VIDEO',
    name: 'Motion & Film',
    desc: 'Brand films, reels, animation & motion graphics.',
    price: 5500,
    sku: 'SHF-005-MOT',
    color: 0x6b3fa0,
    accentHex: '#6b3fa0',
    bgHex: '#f5f0fc',
    labelColor: '#fff',
    shape: 'cylinder',
    emoji: '▶',
    delivery: '14–21 Days',
    status: 'LIMITED SLOT',
    benefits: ['Video Editing: Up to 3 mins', 'Custom Animation: 2D/3D', 'Sound Chime Track: 1 unit', '4K High Res Export: Ready'],
    photo: 'web_design_photo.png',
    promo: 'HOT ITEM',
    aisle: 'shelf-02'
  },
  {
    id: 'strategy',
    category: 'PLANNING',
    name: 'Strategy Pack',
    desc: 'Market research, positioning & go-to-market roadmap.',
    price: 3200,
    sku: 'SHF-003-STR',
    color: 0xc9a84c,
    accentHex: '#c9a84c',
    bgHex: '#fdf8ee',
    labelColor: '#1a1710',
    shape: 'cylinder',
    emoji: '◈',
    delivery: '10–14 Days',
    status: 'IN STOCK',
    benefits: ['Competitor Audit: 8 pgs', 'GTM Execution Plan: 1 unit', 'Target Personas: 3 profiles', 'Positioning Statement: Yes'],
    photo: 'strategy_pack_photo.png',
    promo: 'RECOMMENDED',
    aisle: 'shelf-03'
  },
  {
    id: 'seo',
    category: 'GROWTH',
    name: 'SEO & Analytics',
    desc: 'Technical SEO, content strategy & GA4 dashboards.',
    price: 1900,
    sku: 'SHF-006-SEO',
    color: 0xe8750a,
    accentHex: '#e8750a',
    bgHex: '#fdf4ea',
    labelColor: '#fff',
    shape: 'box',
    emoji: '↑',
    delivery: '7 Days',
    status: 'IN STOCK',
    benefits: ['Keywords Tracked: 100 keywords', 'Site Speed Audit: Done', 'Analytics setup: GA4', 'Monthly reports: 3 months'],
    photo: 'strategy_pack_photo.png',
    promo: 'SALE',
    aisle: 'shelf-03'
  }
];

// ── Cart state ──
const cart = [];

// ─────────────────────────────────────────────
//  BARCODE GENERATOR (Code-128 style visual)
// ─────────────────────────────────────────────
function drawBarcode(canvas, text) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, W, H);

  const seed = text.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const barCount = Math.floor(W / 2.2);
  let x = 4;
  const barW = (W - 8) / barCount;

  function seededRand(i) {
    return ((seed * 9301 + i * 49297) % 233280) / 233280;
  }

  ctx.fillStyle = '#1a1710';
  for (let i = 0; i < barCount; i++) {
    const thick = seededRand(i) > 0.55 ? barW * 1.8 : barW * 0.9;
    if (seededRand(i + 100) > 0.35) {
      ctx.fillRect(x, 0, thick, H * 0.82);
    }
    x += barW * 2;
    if (x > W - 4) break;
  }
  // End bars
  ctx.fillRect(0, 0, 2, H * 0.88);
  ctx.fillRect(W - 2, 0, 2, H * 0.88);
}

// ─────────────────────────────────────────────
//  PRODUCT LABEL TEXTURE via Canvas
// ─────────────────────────────────────────────
function makePackagingTexture(p, size = 512) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');

  // Background
  ctx.fillStyle = p.accentHex;
  ctx.fillRect(0, 0, size, size);

  // Diagonal stripe overlay
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = size / 10;
  for (let i = -size; i < size * 2; i += size / 5) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
  }
  ctx.restore();

  // White band
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, size * 0.52, size, size * 0.36);

  // Brand name on top
  ctx.fillStyle = p.labelColor;
  ctx.font = `bold ${size * 0.1}px "Space Grotesk", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('SHELF™', size / 2, size * 0.12);

  // Big emoji / icon
  ctx.font = `${size * 0.28}px serif`;
  ctx.textAlign = 'center';
  ctx.fillText(p.emoji, size / 2, size * 0.45);

  // Service name
  ctx.fillStyle = '#1a1710';
  ctx.font = `bold ${size * 0.11}px "Space Grotesk", sans-serif`;
  ctx.fillText(p.name.toUpperCase(), size / 2, size * 0.63);

  // Category tag
  ctx.fillStyle = p.accentHex;
  ctx.font = `${size * 0.055}px "IBM Plex Mono", monospace`;
  ctx.fillText(p.category, size / 2, size * 0.72);

  // Price
  ctx.fillStyle = '#1a1710';
  ctx.font = `bold ${size * 0.09}px "Space Grotesk", sans-serif`;
  ctx.fillText('$' + p.price.toLocaleString(), size / 2, size * 0.82);

  // SKU
  ctx.fillStyle = '#8a8070';
  ctx.font = `${size * 0.04}px "IBM Plex Mono", monospace`;
  ctx.fillText(p.sku, size / 2, size * 0.9);

  return c;
}

// ─────────────────────────────────────────────
//  PRODUCT CARD + THREE.JS SCENE PER CARD
// ─────────────────────────────────────────────
const productScenes = [];

function buildProductCards() {
  PRODUCTS.forEach((p, idx) => {
    const shelf = document.getElementById(p.aisle);
    if (!shelf) return;

    // Card HTML
    const card = document.createElement('div');
    card.className = 'product-card';
    card.style.setProperty('--card-accent', p.accentHex);
    card.style.setProperty('--card-bg', p.bgHex);
    card.dataset.id = p.id;

    // Sticker
    if (p.promo) {
      const sticker = document.createElement('div');
      sticker.className = 'promo-sticker sticker-top-right';
      sticker.textContent = p.promo;
      card.appendChild(sticker);
    }

    const wrap = document.createElement('div');
    wrap.className = 'product-canvas-wrap';
    wrap.style.background = p.bgHex;

    const cvs = document.createElement('canvas');
    wrap.appendChild(cvs);

    // Barcode strip
    const bcStrip = document.createElement('div');
    bcStrip.className = 'product-barcode-strip';
    const bcCvs = document.createElement('canvas');
    bcCvs.width = 160; bcCvs.height = 40;
    const skuSpan = document.createElement('span');
    skuSpan.className = 'product-sku';
    skuSpan.textContent = p.sku;
    bcStrip.appendChild(bcCvs);
    bcStrip.appendChild(skuSpan);

    const label = document.createElement('div');
    label.className = 'product-label';
    label.innerHTML = `
      <div class="product-category">${p.category}</div>
      <div class="product-name">${p.name}</div>
      <div class="product-desc">${p.desc}</div>
      <div class="inventory-tag ${p.status === 'LIMITED SLOT' ? 'tag-limited' : 'tag-instock'}">
        ${p.status === 'LIMITED SLOT' ? 'Only 2 Slots Left!' : 'Freshly Packed'}
      </div>
    `;

    const footer = document.createElement('div');
    footer.className = 'product-footer';
    footer.innerHTML = `
      <div>
        <div class="product-price">$${p.price.toLocaleString()}</div>
        <span class="product-price-per">PER SERVING</span>
      </div>
      <button class="btn-add-cart" data-id="${p.id}" id="btn-add-${p.id}">ADD TO CART</button>`;

    card.appendChild(wrap);
    card.appendChild(bcStrip);
    card.appendChild(label);
    card.appendChild(footer);
    shelf.appendChild(card);

    drawBarcode(bcCvs, p.sku);

    // Three.js mini-scene
    const scene = buildProductScene(cvs, p);
    productScenes.push(scene);

    // Hover GSAP
    card.addEventListener('mouseenter', () => {
      gsap.to(scene.targetRot, { y: scene.targetRot.y + Math.PI * 0.5, duration: 0.8, ease: 'power2.out' });
      gsap.to(scene.mesh.scale, { x: 1.08, y: 1.08, z: 1.08, duration: 0.4, ease: 'back.out(2)' });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(scene.mesh.scale, { x: 1, y: 1, z: 1, duration: 0.4, ease: 'power2.out' });
    });

    // Modal expand on clicking the card (excluding add to cart button)
    card.addEventListener('click', (e) => {
      if (e.target.closest('.btn-add-cart')) return;
      openProductModal(p);
    });

    // GSAP scroll reveal
    gsap.fromTo(card,
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.6, delay: (idx % 2) * 0.15, ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 85%' }
      }
    );

    // Add to cart button trigger
    footer.querySelector('.btn-add-cart').addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart(p, cvs);
    });
  });
}

function buildProductScene(canvas, p) {
  const W = 250;
  const H = 250;
  canvas.width = W * 2; canvas.height = H * 2;
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(W * 2, H * 2, false);
  renderer.setPixelRatio(1);
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0.4, 3.8);
  camera.lookAt(0, 0, 0);

  // Lighting
  const amb = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(amb);
  const dir = new THREE.DirectionalLight(0xffffff, 1.2);
  dir.position.set(3, 5, 4);
  scene.add(dir);
  const fill = new THREE.DirectionalLight(0xfff8e7, 0.4);
  fill.position.set(-3, -1, 2);
  scene.add(fill);

  // Texture from mockup image
  const loader = new THREE.TextureLoader();
  const tex = loader.load(p.photo);
  tex.encoding = THREE.sRGBEncoding;

  let geo, mat, mesh;
  if (p.shape === 'cylinder') {
    geo = new THREE.CylinderGeometry(0.65, 0.65, 1.7, 48);
    mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.1 });
    mesh = new THREE.Mesh(geo, mat);
    // Cap materials
    const capMat = new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.4, metalness: 0.05 });
    const topCap = new THREE.Mesh(new THREE.CircleGeometry(0.65, 48), capMat);
    topCap.rotation.x = -Math.PI / 2;
    topCap.position.y = 0.85;
    mesh.add(topCap);
    const botCap = new THREE.Mesh(new THREE.CircleGeometry(0.65, 48), capMat);
    botCap.rotation.x = Math.PI / 2;
    botCap.position.y = -0.85;
    mesh.add(botCap);
  } else {
    // Box with label on front
    const sideMat = new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.4, metalness: 0.05 });
    const frontMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3, metalness: 0.08 });
    mat = [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat];
    geo = new THREE.BoxGeometry(1.2, 1.6, 0.7);
    mesh = new THREE.Mesh(geo, mat);
  }

  scene.add(mesh);

  // Ground reflection plane
  const planeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(p.bgHex),
    roughness: 0.9,
    metalness: 0,
    transparent: true,
    opacity: 0.6,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), planeMat);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = p.shape === 'cylinder' ? -0.86 : -0.82;
  scene.add(plane);

  const targetRot = { x: 0, y: 0 };
  let autoY = 0;

  function render() {
    requestAnimationFrame(render);
    autoY += 0.008;
    mesh.rotation.y = targetRot.y + autoY;
    mesh.rotation.x += (targetRot.x - mesh.rotation.x) * 0.05;
    renderer.render(scene, camera);
  }
  render();

  return { mesh, targetRot, renderer };
}

// ─────────────────────────────────────────────
//  HERO SCENE — rotating products on shelf
// ─────────────────────────────────────────────
function buildHeroScene() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const W = canvas.offsetWidth || 420;
  const H = canvas.offsetHeight || 580;
  canvas.width = W * 2; canvas.height = H * 2;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(W * 2, H * 2, false);
  renderer.setPixelRatio(1);
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100);
  camera.position.set(0, 0.5, 7);
  camera.lookAt(0, 0, 0);

  const amb = new THREE.AmbientLight(0xfff8e7, 0.8);
  scene.add(amb);
  const dir = new THREE.DirectionalLight(0xffffff, 1.4);
  dir.position.set(4, 6, 5);
  scene.add(dir);

  // Place 3 products in a row
  const subset = [PRODUCTS[0], PRODUCTS[2], PRODUCTS[4]];
  const meshes = [];

  const loader = new THREE.TextureLoader();
  subset.forEach((p, i) => {
    const x = (i - 1) * 2.2;
    const tex = loader.load(p.photo);
    tex.encoding = THREE.sRGBEncoding;

    let mesh;
    if (p.shape === 'cylinder') {
      const geo = new THREE.CylinderGeometry(0.55, 0.55, 1.5, 48);
      const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.1 });
      mesh = new THREE.Mesh(geo, mat);
    } else {
      const sideMat = new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.4 });
      const frontMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 });
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 1.4, 0.6),
        [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]
      );
    }
    mesh.position.set(x, Math.sin(i * 1.2) * 0.15, 0);
    scene.add(mesh);
    meshes.push({ mesh, speed: 0.006 + i * 0.003, phase: i * 1.1 });
  });

  let t = 0;
  function render() {
    requestAnimationFrame(render);
    t += 0.01;
    meshes.forEach(({ mesh, speed, phase }) => {
      mesh.rotation.y += speed;
      mesh.position.y = Math.sin(t + phase) * 0.12;
    });
    renderer.render(scene, camera);
  }
  render();
}

// ─────────────────────────────────────────────
//  PRODUCT INSPECTION MODAL DRAG-TO-SPIN 3D
// ─────────────────────────────────────────────
let activeModalScene = null;

function openProductModal(p) {
  playScannerBeep();

  const modal = document.getElementById('product-modal');
  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';

  document.getElementById('modal-service-name').textContent = p.name;
  document.getElementById('modal-price').textContent = '$' + p.price.toLocaleString();
  document.getElementById('modal-delivery').textContent = p.delivery;

  const statusEl = document.getElementById('modal-status');
  statusEl.textContent = p.status;
  statusEl.className = 'status-tag ' + (p.status === 'LIMITED SLOT' ? 'tag-limited' : 'tag-instock');

  document.getElementById('modal-photo').src = p.photo;

  const benefitsList = document.getElementById('modal-benefits-list');
  benefitsList.innerHTML = '';
  p.benefits.forEach(b => {
    const parts = b.split(':');
    const row = document.createElement('div');
    row.className = 'nutrition-row benefit-row indent';
    row.innerHTML = `<span>${parts[0]}</span><span style="font-weight:bold;">${parts[1] || '✔'}</span>`;
    benefitsList.appendChild(row);
  });

  const modalAddBtn = document.getElementById('modal-btn-add');
  modalAddBtn.onclick = () => {
    const origCvs = document.querySelector(`.product-card[data-id="${p.id}"] .product-canvas-wrap canvas`);
    addToCart(p, origCvs);
    closeProductModal();
  };

  const inCart = cart.some(item => item.id === p.id);
  if (inCart) {
    modalAddBtn.textContent = '✓ ALREADY IN BASKET';
    modalAddBtn.disabled = true;
  } else {
    modalAddBtn.textContent = 'ADD TO BASKET →';
    modalAddBtn.disabled = false;
  }

  if (activeModalScene) {
    activeModalScene.destroy();
  }
  activeModalScene = buildModalThreeScene(document.getElementById('modal-canvas'), p);
}

function closeProductModal() {
  const modal = document.getElementById('product-modal');
  modal.style.display = 'none';
  document.body.style.overflow = '';
  if (activeModalScene) {
    activeModalScene.destroy();
    activeModalScene = null;
  }
}

document.getElementById('btn-close-modal').addEventListener('click', closeProductModal);
document.getElementById('modal-overlay').addEventListener('click', closeProductModal);

function buildModalThreeScene(canvas, p) {
  const parent = canvas.parentElement;
  const W = parent.offsetWidth || 400;
  const H = W;
  canvas.width = W * 2; canvas.height = H * 2;
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(W * 2, H * 2, false);
  renderer.setPixelRatio(1);
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.4, 3.5);
  camera.lookAt(0, 0, 0);

  const amb = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(amb);
  const dir = new THREE.DirectionalLight(0xffffff, 1.4);
  dir.position.set(3, 5, 4);
  scene.add(dir);
  const fill = new THREE.DirectionalLight(0xfff8e7, 0.5);
  fill.position.set(-3, -1, 2);
  scene.add(fill);

  const loader = new THREE.TextureLoader();
  const tex = loader.load(p.photo);
  tex.encoding = THREE.sRGBEncoding;

  let geo, mat, mesh;
  if (p.shape === 'cylinder') {
    geo = new THREE.CylinderGeometry(0.68, 0.68, 1.8, 48);
    mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.1 });
    mesh = new THREE.Mesh(geo, mat);
    const capMat = new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.4, metalness: 0.05 });
    const topCap = new THREE.Mesh(new THREE.CircleGeometry(0.68, 48), capMat);
    topCap.rotation.x = -Math.PI / 2;
    topCap.position.y = 0.9;
    mesh.add(topCap);
    const botCap = new THREE.Mesh(new THREE.CircleGeometry(0.68, 48), capMat);
    botCap.rotation.x = Math.PI / 2;
    botCap.position.y = -0.9;
    mesh.add(botCap);
  } else {
    const sideMat = new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.4, metalness: 0.05 });
    const frontMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3, metalness: 0.08 });
    mat = [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat];
    geo = new THREE.BoxGeometry(1.2, 1.6, 0.7);
    mesh = new THREE.Mesh(geo, mat);
  }

  scene.add(mesh);

  const planeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(p.bgHex),
    roughness: 0.8,
    transparent: true,
    opacity: 0.4,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), planeMat);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = p.shape === 'cylinder' ? -0.92 : -0.82;
  scene.add(plane);

  let reqId;
  let targetRotY = 0;
  let targetRotX = 0;
  let autoY = 0;
  let isDragging = false;
  let prevMousePos = { x: 0, y: 0 };

  function render() {
    reqId = requestAnimationFrame(render);
    if (!isDragging) {
      autoY += 0.005;
      mesh.rotation.y = targetRotY + autoY;
      mesh.rotation.x += (targetRotX - mesh.rotation.x) * 0.05;
    } else {
      autoY = mesh.rotation.y;
      targetRotY = mesh.rotation.y;
    }
    renderer.render(scene, camera);
  }
  render();

  const onMouseDown = (e) => {
    isDragging = true;
    prevMousePos.x = e.clientX || (e.touches && e.touches[0].clientX);
    prevMousePos.y = e.clientY || (e.touches && e.touches[0].clientY);
  };

  const onMouseMove = (e) => {
    if (!isDragging) return;
    const clientX = e.clientX || (e.touches && e.touches[0].clientX);
    const clientY = e.clientY || (e.touches && e.touches[0].clientY);
    if (clientX === undefined || clientY === undefined) return;

    const deltaX = clientX - prevMousePos.x;
    const deltaY = clientY - prevMousePos.y;
    mesh.rotation.y += deltaX * 0.01;
    mesh.rotation.x += deltaY * 0.01;
    prevMousePos.x = clientX;
    prevMousePos.y = clientY;
  };

  const onMouseUp = () => {
    isDragging = false;
  };

  parent.addEventListener('mousedown', onMouseDown);
  parent.addEventListener('touchstart', onMouseDown, { passive: true });
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('touchmove', onMouseMove, { passive: true });
  window.addEventListener('mouseup', onMouseUp);
  window.addEventListener('touchend', onMouseUp);

  return {
    destroy: () => {
      cancelAnimationFrame(reqId);
      parent.removeEventListener('mousedown', onMouseDown);
      parent.removeEventListener('touchstart', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchend', onMouseUp);
      renderer.dispose();
      geo.dispose();
      if (Array.isArray(mat)) mat.forEach(m => m.dispose());
      else mat.dispose();
      tex.dispose();
    }
  };
}

// ─────────────────────────────────────────────
//  WEB AUDIO SYNTHESIZED SOUND SYSTEM
// ─────────────────────────────────────────────
let audioCtx = null;
let isAudioActive = false;
let ambientHum = null;
let distantBeepInterval = null;

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

function playScannerBeep() {
  initAudio();
  if (!audioCtx) return;
  try {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1450, audioCtx.currentTime); // 1.45 kHz register chirp
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.08);
  } catch (err) {
    console.warn("Audio scanner chime blocked/failed:", err);
  }
}

function playChaChing() {
  initAudio();
  if (!audioCtx) return;
  try {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    // High metal bell chime 1
    const osc1 = audioCtx.createOscillator();
    const gain1 = audioCtx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(987.77, audioCtx.currentTime); // B5
    gain1.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
    osc1.connect(gain1);
    gain1.connect(audioCtx.destination);
    osc1.start();
    osc1.stop(audioCtx.currentTime + 0.4);

    // Chime 2 slightly delayed
    setTimeout(() => {
      if (!audioCtx) return;
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1318.51, audioCtx.currentTime); // E6
      gain2.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      osc2.start();
      osc2.stop(audioCtx.currentTime + 0.5);
    }, 100);
  } catch (err) {
    console.warn("Register chime blocked/failed:", err);
  }
}

function toggleStoreAudio() {
  initAudio();
  const btn = document.getElementById('btn-toggle-audio');
  const light = document.getElementById('intercom-light');

  if (isAudioActive) {
    if (ambientHum) {
      try { ambientHum.stop(); } catch(e){}
      ambientHum = null;
    }
    if (distantBeepInterval) {
      clearInterval(distantBeepInterval);
      distantBeepInterval = null;
    }
    isAudioActive = false;
    btn.textContent = 'PLAY STORE AUDIO';
    light.classList.remove('active');
  } else {
    try {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      // low fluorescent ballast transformer hum
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(60, audioCtx.currentTime); // 60Hz mains hum
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(75, audioCtx.currentTime);
      
      gain.gain.setValueAtTime(0.02, audioCtx.currentTime);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      
      ambientHum = osc;
      isAudioActive = true;
      btn.textContent = 'STOP STORE AUDIO';
      light.classList.add('active');

      startDistantBeeps();
    } catch(err) {
      console.warn("Could not play ambient sound:", err);
    }
  }
}

function startDistantBeeps() {
  distantBeepInterval = setInterval(() => {
    if (!isAudioActive || !audioCtx) return;
    if (Math.random() > 0.65) {
      try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1100 + Math.random() * 500, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.003, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.12);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.12);
      } catch(e){}
    }
  }, 4000);
}

document.getElementById('btn-toggle-audio').addEventListener('click', toggleStoreAudio);

// ─────────────────────────────────────────────
//  CART LOGIC
// ─────────────────────────────────────────────
function addToCart(product, thumbCanvas) {
  const existing = cart.find(i => i.id === product.id);
  if (existing) {
    showToast(`${product.name} already in cart!`);
    return;
  }

  playScannerBeep();

  // Snapshot thumb image
  const thumbData = thumbCanvas ? thumbCanvas.toDataURL() : null;
  cart.push({ ...product, thumbData });

  document.getElementById('nav-cart-count').textContent = cart.length;

  const btn = document.getElementById('btn-add-' + product.id);
  if (btn) {
    btn.textContent = '✓ IN BASKET';
    btn.classList.add('added');
    btn.disabled = true;
  }

  // Reset completed proposal receipt if items change
  document.getElementById('completed-receipt-wrap').style.display = 'none';

  renderCart();
  showToast(`${product.name} added to cart!`);

  // Pulse cart nav
  gsap.fromTo('#nav-cart-count',
    { scale: 1.8, color: '#c8372d' },
    { scale: 1, color: 'inherit', duration: 0.5, ease: 'back.out(2)' }
  );
}

function removeFromCart(id) {
  playScannerBeep();
  const idx = cart.findIndex(i => i.id === id);
  if (idx > -1) cart.splice(idx, 1);
  document.getElementById('nav-cart-count').textContent = cart.length;

  const btn = document.getElementById('btn-add-' + id);
  if (btn) {
    btn.textContent = 'ADD TO CART';
    btn.classList.remove('added');
    btn.disabled = false;
  }
  document.getElementById('completed-receipt-wrap').style.display = 'none';
  renderCart();
}

function renderCart() {
  const itemsEl = document.getElementById('cart-items');
  const totalsEl = document.getElementById('cart-totals');
  const emptyEl = document.getElementById('cart-empty');

  // Clear existing items (keep empty msg)
  Array.from(itemsEl.querySelectorAll('.cart-item')).forEach(el => el.remove());

  if (cart.length === 0) {
    emptyEl.style.display = 'block';
    totalsEl.style.display = 'none';
    return;
  }

  emptyEl.style.display = 'none';
  totalsEl.style.display = 'block';

  cart.forEach(item => {
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.id = 'cart-row-' + item.id;

    // Thumb
    const thumb = document.createElement('div');
    thumb.className = 'cart-item-thumb';
    if (item.thumbData) {
      const img = document.createElement('img');
      img.src = item.thumbData;
      img.style.cssText = 'width:52px;height:52px;object-fit:cover;';
      thumb.appendChild(img);
    }

    // Info
    const info = document.createElement('div');
    info.className = 'cart-item-info';
    info.innerHTML = `
      <div class="cart-item-name">${item.name}</div>
      <div class="cart-item-sku">${item.sku}</div>
      <div class="cart-item-qty">QTY: 1 SERVING</div>
      <div class="cart-item-delivery">DELIVERY: ${item.delivery.toUpperCase()}</div>
    `;

    // Barcode
    const bcWrap = document.createElement('div');
    bcWrap.className = 'cart-item-barcode';
    const bc = document.createElement('canvas');
    bc.width = 100; bc.height = 32;
    drawBarcode(bc, item.sku);
    bcWrap.appendChild(bc);

    // Price
    const price = document.createElement('div');
    price.className = 'cart-item-price';
    price.textContent = '$' + item.price.toLocaleString();

    // Remove
    const rmBtn = document.createElement('button');
    rmBtn.className = 'btn-remove';
    rmBtn.textContent = '✕';
    rmBtn.title = 'Remove';
    rmBtn.addEventListener('click', () => removeFromCart(item.id));

    row.appendChild(thumb);
    row.appendChild(info);
    row.appendChild(bcWrap);
    row.appendChild(price);
    row.appendChild(rmBtn);
    itemsEl.appendChild(row);
  });

  // Totals
  const subtotal = cart.reduce((s, i) => s + i.price, 0);
  const tax = subtotal * 0.085;
  const discount = cart.length >= 3 ? subtotal * 0.05 : 0;
  const total = subtotal + tax - discount;
  const points = Math.floor(total / 10);

  document.getElementById('cart-subtotal').textContent = '$' + subtotal.toLocaleString();
  document.getElementById('cart-tax').textContent = '$' + tax.toFixed(2);
  document.getElementById('cart-total').textContent = '$' + total.toFixed(2);
  document.getElementById('points-earned').textContent = points.toLocaleString();

  const discRow = document.getElementById('discount-row');
  if (discount > 0) {
    discRow.style.display = 'flex';
    document.getElementById('cart-discount').textContent = '-$' + discount.toFixed(2);
  } else {
    discRow.style.display = 'none';
  }

  // Big barcode
  const barcodeNum = 'SHF-' + Date.now().toString(36).toUpperCase();
  document.getElementById('barcode-num').textContent = barcodeNum;
  drawBarcode(document.getElementById('cart-barcode'), barcodeNum);
}

// ─────────────────────────────────────────────
//  TOAST
// ─────────────────────────────────────────────
let toastTimeout;
function showToast(msg) {
  const toast = document.getElementById('cart-toast');
  document.getElementById('toast-text').textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 2400);
}

// ─────────────────────────────────────────────
//  FOOTER BARCODE
// ─────────────────────────────────────────────
function drawFooterBarcode() {
  const c = document.getElementById('footer-barcode');
  if (c) drawBarcode(c, '4920-SHELF-2024-AGENCY');
}

// ─────────────────────────────────────────────
//  CART BUTTON EVENTS & FORM CHECKOUT INTEGRATION
// ─────────────────────────────────────────────
document.getElementById('btn-clear-cart').addEventListener('click', () => {
  playScannerBeep();
  cart.length = 0;
  PRODUCTS.forEach(p => {
    const btn = document.getElementById('btn-add-' + p.id);
    if (btn) { btn.textContent = 'ADD TO CART'; btn.classList.remove('added'); btn.disabled = false; }
  });
  document.getElementById('nav-cart-count').textContent = 0;
  document.getElementById('completed-receipt-wrap').style.display = 'none';
  renderCart();
});

document.getElementById('btn-checkout').addEventListener('click', () => {
  playScannerBeep();
  // Scroll to contact form
  const contact = document.getElementById('contact');
  if (contact) {
    contact.scrollIntoView({ behavior: 'smooth' });
    // Flash form fields
    gsap.fromTo('.contact-form', 
      { backgroundColor: 'rgba(200, 55, 45, 0.08)' },
      { backgroundColor: 'transparent', duration: 1.2 }
    );
  }
});

// Dynamic Receipt Form Compile
document.getElementById('contact-form').addEventListener('submit', e => {
  e.preventDefault();
  
  if (cart.length === 0) {
    showToast('✕ Cannot checkout. Basket is empty!');
    return;
  }

  const nameVal = document.getElementById('f-name').value || 'VALUED CUSTOMER';
  const emailVal = document.getElementById('f-email').value || 'HELLO@BRAND.COM';

  playChaChing();

  // Populate proposal contract info on receipt
  document.getElementById('comp-rec-name').textContent = nameVal.toUpperCase();
  document.getElementById('comp-rec-email').textContent = emailVal.toUpperCase();
  document.getElementById('comp-rec-sig').textContent = nameVal;

  const dateOffset = new Date();
  dateOffset.setDate(dateOffset.getDate() + 21); // 3 weeks delivery
  document.getElementById('comp-rec-date').textContent = 
    dateOffset.toLocaleDateString('en-US', { month:'2-digit', day:'2-digit', year:'numeric' });

  // Show finalized details in cart receipt
  const wrap = document.getElementById('completed-receipt-wrap');
  wrap.style.display = 'block';

  // Smooth slide open
  gsap.fromTo(wrap,
    { height: 0, opacity: 0 },
    { height: 'auto', opacity: 1, duration: 0.6, ease: 'power2.out' }
  );

  // Scroll back to cart receipt to inspect the final proposal
  document.getElementById('cart').scrollIntoView({ behavior: 'smooth' });

  showToast('✓ Order brief submitted & receipt signed!');
  e.target.reset();
});

// ─────────────────────────────────────────────
//  GSAP SCROLL ANIMATIONS
// ─────────────────────────────────────────────
function initScrollAnimations() {
  gsap.fromTo('.hero-content',
    { opacity: 0, x: -40 },
    { opacity: 1, x: 0, duration: 1, ease: 'power3.out', delay: 0.2 }
  );

  gsap.fromTo('.about-title',
    { opacity: 0, y: 30 },
    { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out',
      scrollTrigger: { trigger: '.about-section', start: 'top 75%' } }
  );

  gsap.fromTo('.nutrition-table',
    { opacity: 0, x: 30 },
    { opacity: 1, x: 0, duration: 0.8, ease: 'power2.out',
      scrollTrigger: { trigger: '.nutrition-table', start: 'top 80%' } }
  );

  gsap.fromTo('.cart-section',
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out',
      scrollTrigger: { trigger: '.cart-section', start: 'top 85%' } }
  );
}

// ─────────────────────────────────────────────
//  INIT
// ─────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  buildProductCards();
  buildHeroScene();
  drawFooterBarcode();
  initScrollAnimations();
});
