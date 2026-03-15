/**
 * PRODUCTS-SCENE.JS - pibiCo
 * Three.js 3D scene for products section
 *
 * Features:
 * - 3D server box with tubular frame (closed except front)
 * - Mini-ATX motherboard particles that emerge, form shape, dissolve, return
 * - Mouse tilt interaction (like bulb)
 */

'use strict';

// ===========================================
// Configuration
// ===========================================

// Responsive configuration based on screen size
function getProductsConfig() {
    const width = window.innerWidth;

    if (width <= 480) {
        // Mobile small
        return {
            particleCount: 4000,
            cycleDuration: 6000,
            formDuration: 2000,
            holdDuration: 1500,
            returnDuration: 2000,
            cameraPos: { x: 4, y: 2.5, z: 8 },
            serverScale: 0.6
        };
    } else if (width <= 768) {
        // Mobile
        return {
            particleCount: 6000,
            cycleDuration: 6000,
            formDuration: 2000,
            holdDuration: 1500,
            returnDuration: 2000,
            cameraPos: { x: 4.5, y: 2.8, z: 7.5 },
            serverScale: 0.7
        };
    } else if (width <= 1024) {
        // Tablet
        return {
            particleCount: 8000,
            cycleDuration: 6000,
            formDuration: 2000,
            holdDuration: 1500,
            returnDuration: 2000,
            cameraPos: { x: 5, y: 3, z: 7 },
            serverScale: 0.85
        };
    } else {
        // Desktop
        return {
            particleCount: 10000,
            cycleDuration: 6000,
            formDuration: 2000,
            holdDuration: 1500,
            returnDuration: 2000,
            cameraPos: { x: 5, y: 3, z: 7 },
            serverScale: 1.0
        };
    }
}

let PRODUCTS_CONFIG = getProductsConfig();

const PRODUCTS_COLORS = {
    frame: 0xe0e0e0,          // Light gray for tubular frame
    panel: 0x3a4a5a,          // Dark blue-gray for panels
    accent: 0x4682b4,         // Steel blue accent
    particlePrimary: 0x4682b4,    // Steel blue
    particleText: 0x06090e        // Color text (dark)
};

// ===========================================
// ProductsScene Class
// ===========================================

class ProductsScene {
    constructor() {
        this.container = document.getElementById('productos-threejs');
        if (!this.container) return;

        // Remove placeholder
        const placeholder = this.container.querySelector('.productos__threejs-placeholder');
        if (placeholder) placeholder.remove();

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.serverBox = null;
        this.modemParticles = null;
        this.sceneGroup = null;

        // Mouse interaction
        this.mouseX = 0;
        this.mouseY = 0;

        // Particle animation state
        this.positions = null;
        this.insidePositions = null;    // Positions inside server
        this.modemPositions = null;     // Modem shape positions
        this.cycleStartTime = 0;

        this.animationId = null;
        this.isVisible = false;

        if (typeof THREE === 'undefined') {
            console.warn('Three.js not loaded for Products Scene');
            return;
        }

        this.init();
    }

    init() {
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupLights();
        this.createServerBox();
        this.createModemParticles();
        this.setupEventListeners();
        this.setupIntersectionObserver();

        this.cycleStartTime = performance.now();

        console.log('Products Scene initialized');
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.sceneGroup = new THREE.Group();
        this.scene.add(this.sceneGroup);
    }

    setupCamera() {
        const width = this.container.offsetWidth;
        const height = this.container.offsetHeight;

        this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
        const pos = PRODUCTS_CONFIG.cameraPos;
        this.camera.position.set(pos.x, pos.y, pos.z);
        this.camera.lookAt(0, 0, 0.5);
    }

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true
        });

        const width = this.container.offsetWidth;
        const height = this.container.offsetHeight;

        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);

        this.container.appendChild(this.renderer.domElement);
    }

    setupLights() {
        const ambient = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambient);

        const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
        mainLight.position.set(5, 8, 5);
        this.scene.add(mainLight);

        const fillLight = new THREE.DirectionalLight(0x4682b4, 0.3);
        fillLight.position.set(-3, 2, -3);
        this.scene.add(fillLight);
    }

    // ===========================================
    // Server Box - Closed except front
    // ===========================================

    createServerBox() {
        this.serverBox = new THREE.Group();

        const boxWidth = 2.8;
        const boxHeight = 1.7;
        const boxDepth = 2.2;
        const tubeRadius = 0.07;

        // Materials
        const frameMaterial = new THREE.MeshStandardMaterial({
            color: PRODUCTS_COLORS.frame,
            metalness: 0.3,
            roughness: 0.4
        });

        const panelMaterial = new THREE.MeshStandardMaterial({
            color: PRODUCTS_COLORS.panel,
            metalness: 0.2,
            roughness: 0.6,
            side: THREE.DoubleSide
        });

        // Create tubular frame edges (12 edges of a box)
        const edges = [
            // Bottom rectangle
            { start: [-boxWidth/2, -boxHeight/2, -boxDepth/2], end: [boxWidth/2, -boxHeight/2, -boxDepth/2] },
            { start: [boxWidth/2, -boxHeight/2, -boxDepth/2], end: [boxWidth/2, -boxHeight/2, boxDepth/2] },
            { start: [boxWidth/2, -boxHeight/2, boxDepth/2], end: [-boxWidth/2, -boxHeight/2, boxDepth/2] },
            { start: [-boxWidth/2, -boxHeight/2, boxDepth/2], end: [-boxWidth/2, -boxHeight/2, -boxDepth/2] },
            // Top rectangle
            { start: [-boxWidth/2, boxHeight/2, -boxDepth/2], end: [boxWidth/2, boxHeight/2, -boxDepth/2] },
            { start: [boxWidth/2, boxHeight/2, -boxDepth/2], end: [boxWidth/2, boxHeight/2, boxDepth/2] },
            { start: [boxWidth/2, boxHeight/2, boxDepth/2], end: [-boxWidth/2, boxHeight/2, boxDepth/2] },
            { start: [-boxWidth/2, boxHeight/2, boxDepth/2], end: [-boxWidth/2, boxHeight/2, -boxDepth/2] },
            // Vertical edges
            { start: [-boxWidth/2, -boxHeight/2, -boxDepth/2], end: [-boxWidth/2, boxHeight/2, -boxDepth/2] },
            { start: [boxWidth/2, -boxHeight/2, -boxDepth/2], end: [boxWidth/2, boxHeight/2, -boxDepth/2] },
            { start: [boxWidth/2, -boxHeight/2, boxDepth/2], end: [boxWidth/2, boxHeight/2, boxDepth/2] },
            { start: [-boxWidth/2, -boxHeight/2, boxDepth/2], end: [-boxWidth/2, boxHeight/2, boxDepth/2] }
        ];

        edges.forEach(edge => {
            const tube = this.createTube(edge.start, edge.end, tubeRadius, frameMaterial);
            this.serverBox.add(tube);
        });

        // Corner spheres
        const corners = [
            [-boxWidth/2, -boxHeight/2, -boxDepth/2],
            [boxWidth/2, -boxHeight/2, -boxDepth/2],
            [boxWidth/2, -boxHeight/2, boxDepth/2],
            [-boxWidth/2, -boxHeight/2, boxDepth/2],
            [-boxWidth/2, boxHeight/2, -boxDepth/2],
            [boxWidth/2, boxHeight/2, -boxDepth/2],
            [boxWidth/2, boxHeight/2, boxDepth/2],
            [-boxWidth/2, boxHeight/2, boxDepth/2]
        ];

        const sphereGeom = new THREE.SphereGeometry(tubeRadius * 1.3, 12, 12);
        corners.forEach(pos => {
            const sphere = new THREE.Mesh(sphereGeom, frameMaterial);
            sphere.position.set(...pos);
            this.serverBox.add(sphere);
        });

        // PANELS - All 5 sides closed, FRONT is open (facing +Z)
        const panelInset = 0.02;

        // Back panel (-Z)
        const backPanel = new THREE.Mesh(
            new THREE.PlaneGeometry(boxWidth - 0.1, boxHeight - 0.1),
            panelMaterial
        );
        backPanel.position.set(0, 0, -boxDepth/2 + panelInset);
        this.serverBox.add(backPanel);

        // Left panel (-X) - user's right side
        const leftPanel = new THREE.Mesh(
            new THREE.PlaneGeometry(boxDepth - 0.1, boxHeight - 0.1),
            panelMaterial
        );
        leftPanel.position.set(-boxWidth/2 + panelInset, 0, 0);
        leftPanel.rotation.y = Math.PI / 2;
        this.serverBox.add(leftPanel);

        // Right panel (+X) - user's left side
        const rightPanel = new THREE.Mesh(
            new THREE.PlaneGeometry(boxDepth - 0.1, boxHeight - 0.1),
            panelMaterial
        );
        rightPanel.position.set(boxWidth/2 - panelInset, 0, 0);
        rightPanel.rotation.y = -Math.PI / 2;
        this.serverBox.add(rightPanel);

        // Top panel (+Y)
        const topPanel = new THREE.Mesh(
            new THREE.PlaneGeometry(boxWidth - 0.1, boxDepth - 0.1),
            panelMaterial
        );
        topPanel.position.set(0, boxHeight/2 - panelInset, 0);
        topPanel.rotation.x = -Math.PI / 2;
        this.serverBox.add(topPanel);

        // Bottom panel (-Y)
        const bottomPanel = new THREE.Mesh(
            new THREE.PlaneGeometry(boxWidth - 0.1, boxDepth - 0.1),
            panelMaterial
        );
        bottomPanel.position.set(0, -boxHeight/2 + panelInset, 0);
        bottomPanel.rotation.x = Math.PI / 2;
        this.serverBox.add(bottomPanel);

        // Blue accent strip inside (visible through front opening)
        const accentMaterial = new THREE.MeshStandardMaterial({
            color: PRODUCTS_COLORS.accent,
            emissive: PRODUCTS_COLORS.accent,
            emissiveIntensity: 0.4
        });

        const accentStrip = new THREE.Mesh(
            new THREE.BoxGeometry(boxWidth * 0.7, 0.04, 0.02),
            accentMaterial
        );
        accentStrip.position.set(0, -boxHeight/2 + 0.2, boxDepth/2 - 0.3);
        this.serverBox.add(accentStrip);

        // Position server
        this.serverBox.position.set(0.8, 0.2, -0.3);
        this.sceneGroup.add(this.serverBox);
    }

    createTube(start, end, radius, material) {
        const startVec = new THREE.Vector3(...start);
        const endVec = new THREE.Vector3(...end);
        const direction = new THREE.Vector3().subVectors(endVec, startVec);
        const length = direction.length();

        const geometry = new THREE.CylinderGeometry(radius, radius, length, 10);
        const tube = new THREE.Mesh(geometry, material);

        tube.position.copy(startVec).add(endVec).multiplyScalar(0.5);
        tube.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            direction.normalize()
        );

        return tube;
    }

    // ===========================================
    // Modem Particles
    // ===========================================

    createModemParticles() {
        const count = PRODUCTS_CONFIG.particleCount;

        this.positions = new Float32Array(count * 3);
        this.insidePositions = new Float32Array(count * 3);
        this.modemPositions = new Float32Array(count * 3);

        // Generate inside positions (inside the server)
        this.generateInsidePositions();

        // Generate modem shape positions
        this.generateModemShape();

        // Start particles inside
        for (let i = 0; i < count * 3; i++) {
            this.positions[i] = this.insidePositions[i];
        }

        // Generate colors (mix of primary and text color)
        this.colors = new Float32Array(count * 3);
        const colorPrimary = new THREE.Color(PRODUCTS_COLORS.particlePrimary);
        const colorText = new THREE.Color(PRODUCTS_COLORS.particleText);

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            const color = Math.random() < 0.6 ? colorPrimary : colorText;
            this.colors[i3] = color.r;
            this.colors[i3 + 1] = color.g;
            this.colors[i3 + 2] = color.b;
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

        const material = new THREE.PointsMaterial({
            size: 0.045,
            vertexColors: true,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.modemParticles = new THREE.Points(geometry, material);
        this.sceneGroup.add(this.modemParticles);
    }

    generateInsidePositions() {
        const count = PRODUCTS_CONFIG.particleCount;

        // Inside the server box (matching new dimensions)
        const boxWidth = 2.2;
        const boxHeight = 1.3;
        const boxDepth = 1.8;

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;

            // Random position inside server
            this.insidePositions[i3] = (Math.random() - 0.5) * boxWidth + 0.8;
            this.insidePositions[i3 + 1] = (Math.random() - 0.5) * boxHeight + 0.2;
            this.insidePositions[i3 + 2] = (Math.random() - 0.5) * boxDepth - 0.3;
        }
    }

    generateModemShape() {
        const count = PRODUCTS_CONFIG.particleCount;

        // Mini-PC case (SFF/NUC style) with mini-ATX board inside
        // Case dimensions (slightly larger than board to contain it)
        const caseW = 1.9;    // width (X)
        const caseH = 0.55;   // height (Y) - enough for heatsink + RAM
        const caseD = 1.9;    // depth (Z)
        const offX = -0.8;
        const offY = -0.3;
        const offZ = 2.5;

        // Board sits at bottom of case
        const boardY = -caseH / 2 + 0.04; // small standoff from case floor

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            const part = Math.random();

            let x, y, z;

            if (part < 0.20) {
                // CASE - 5 panels (all except front, which is open/mesh)
                const panel = Math.floor(Math.random() * 5);
                if (panel === 0) {
                    // Top panel
                    x = (Math.random() - 0.5) * caseW;
                    y = caseH / 2;
                    z = (Math.random() - 0.5) * caseD;
                } else if (panel === 1) {
                    // Bottom panel
                    x = (Math.random() - 0.5) * caseW;
                    y = -caseH / 2;
                    z = (Math.random() - 0.5) * caseD;
                } else if (panel === 2) {
                    // Back panel (with I/O cutout area)
                    x = (Math.random() - 0.5) * caseW;
                    y = (Math.random() - 0.5) * caseH;
                    z = -caseD / 2;
                } else if (panel === 3) {
                    // Left panel
                    x = -caseW / 2;
                    y = (Math.random() - 0.5) * caseH;
                    z = (Math.random() - 0.5) * caseD;
                } else {
                    // Right panel
                    x = caseW / 2;
                    y = (Math.random() - 0.5) * caseH;
                    z = (Math.random() - 0.5) * caseD;
                }

            } else if (part < 0.27) {
                // CASE - Front mesh/ventilation (sparse dots in a grid)
                const cols = 12;
                const rows = 4;
                const col = Math.floor(Math.random() * cols);
                const row = Math.floor(Math.random() * rows);
                const spacing = caseW / (cols + 1);
                const vSpacing = caseH / (rows + 1);
                x = -caseW / 2 + spacing * (col + 1) + (Math.random() - 0.5) * 0.02;
                y = -caseH / 2 + vSpacing * (row + 1) + (Math.random() - 0.5) * 0.02;
                z = caseD / 2;

            } else if (part < 0.30) {
                // CASE - Power button (small circle, front top-right)
                const btnX = caseW / 2 - 0.2;
                const btnY = caseH / 2 - 0.1;
                const btnZ = caseD / 2;
                const angle = Math.random() * Math.PI * 2;
                const r = Math.random() * 0.04;
                x = btnX + Math.cos(angle) * r;
                y = btnY + Math.sin(angle) * r;
                z = btnZ + 0.01;

            } else if (part < 0.34) {
                // CASE - Edges/chamfers (12 edges of the box)
                const edgeIdx = Math.floor(Math.random() * 12);
                const t = Math.random();
                if (edgeIdx < 4) {
                    // Vertical edges
                    const ex = (edgeIdx % 2 === 0) ? -caseW/2 : caseW/2;
                    const ez = (edgeIdx < 2) ? -caseD/2 : caseD/2;
                    x = ex; y = (t - 0.5) * caseH; z = ez;
                } else if (edgeIdx < 8) {
                    // Top horizontal edges
                    const idx = edgeIdx - 4;
                    y = caseH / 2;
                    if (idx < 2) { x = (t - 0.5) * caseW; z = (idx === 0) ? -caseD/2 : caseD/2; }
                    else { z = (t - 0.5) * caseD; x = (idx === 2) ? -caseW/2 : caseW/2; }
                } else {
                    // Bottom horizontal edges
                    const idx = edgeIdx - 8;
                    y = -caseH / 2;
                    if (idx < 2) { x = (t - 0.5) * caseW; z = (idx === 0) ? -caseD/2 : caseD/2; }
                    else { z = (t - 0.5) * caseD; x = (idx === 2) ? -caseW/2 : caseW/2; }
                }

            } else if (part < 0.40) {
                // INTERNAL - PCB board surface
                const boardW = 1.6;
                const boardD = 1.6;
                x = (Math.random() - 0.5) * boardW;
                y = boardY + (Math.random() - 0.5) * 0.01;
                z = (Math.random() - 0.5) * boardD;

            } else if (part < 0.49) {
                // INTERNAL - CPU + heatsink (center of board)
                const cpuSize = 0.3;
                const cpuX = 0.0;
                const cpuZ = -0.1;
                const sub = Math.random();
                if (sub < 0.3) {
                    // CPU die (flat square)
                    x = cpuX + (Math.random() - 0.5) * cpuSize;
                    y = boardY + 0.06;
                    z = cpuZ + (Math.random() - 0.5) * cpuSize;
                } else {
                    // Heatsink fins
                    const hsW = 0.28;
                    const hsD = 0.28;
                    const hsH = 0.2;
                    const finCount = 7;
                    const finIdx = Math.floor(Math.random() * finCount);
                    const finZ = cpuZ - hsD/2 + (finIdx + 0.5) * (hsD / finCount);
                    x = cpuX + (Math.random() - 0.5) * hsW;
                    y = boardY + 0.07 + Math.random() * hsH;
                    z = finZ + (Math.random() - 0.5) * 0.015;
                }

            } else if (part < 0.56) {
                // INTERNAL - RAM (2 modules, right of CPU)
                const slotIdx = Math.floor(Math.random() * 2);
                const ramX = 0.4 + slotIdx * 0.1;
                const ramH = 0.18;
                const ramD = 0.5;
                const ramThick = 0.02;
                x = ramX + (Math.random() - 0.5) * ramThick;
                y = boardY + Math.random() * ramH;
                z = (Math.random() - 0.5) * ramD;

            } else if (part < 0.62) {
                // INTERNAL - SSD / storage (flat rectangle, bottom-left)
                const ssdW = 0.5;
                const ssdD = 0.35;
                const ssdH = 0.05;
                const ssdX = -0.45;
                const ssdZ = 0.45;
                const face = Math.random();
                if (face < 0.6) {
                    // Top face
                    x = ssdX + (Math.random() - 0.5) * ssdW;
                    y = boardY + ssdH;
                    z = ssdZ + (Math.random() - 0.5) * ssdD;
                } else {
                    // Side
                    x = ssdX + (Math.random() - 0.5) * ssdW;
                    y = boardY + Math.random() * ssdH;
                    z = ssdZ + ((Math.random() < 0.5) ? ssdD/2 : -ssdD/2);
                }

            } else if (part < 0.66) {
                // INTERNAL - I/O shield (back panel cutout, flush with case back)
                const ioW = 0.4;
                const ioH = 0.2;
                const ioX = -0.4;
                x = ioX + (Math.random() - 0.5) * ioW;
                y = boardY + Math.random() * ioH;
                z = -caseD / 2 - 0.01;

            } else if (part < 0.70) {
                // INTERNAL - Chipset (small square)
                const chipSize = 0.15;
                const chipX = -0.1;
                const chipZ = 0.2;
                const chipH = 0.04;
                x = chipX + (Math.random() - 0.5) * chipSize;
                y = boardY + Math.random() * chipH;
                z = chipZ + (Math.random() - 0.5) * chipSize;

            } else if (part < 0.74) {
                // INTERNAL - VRM / capacitors (scattered near CPU)
                const capAngle = Math.random() * Math.PI * 2;
                const capDist = 0.25 + Math.random() * 0.1;
                const capH = 0.03 + Math.random() * 0.05;
                x = Math.cos(capAngle) * capDist;
                y = boardY + Math.random() * capH;
                z = -0.1 + Math.sin(capAngle) * capDist;

            } else if (part < 0.78) {
                // INTERNAL - Fan (circle on top, left side)
                const fanX = -0.35;
                const fanZ = -0.2;
                const fanR = 0.2;
                const angle = Math.random() * Math.PI * 2;
                const sub = Math.random();
                if (sub < 0.5) {
                    // Fan blades (radiating lines)
                    const bladeAngle = (Math.floor(Math.random() * 7) / 7) * Math.PI * 2;
                    const dist = Math.random() * fanR;
                    x = fanX + Math.cos(bladeAngle) * dist;
                    y = caseH / 2 - 0.03;
                    z = fanZ + Math.sin(bladeAngle) * dist;
                } else {
                    // Fan ring
                    x = fanX + Math.cos(angle) * fanR;
                    y = caseH / 2 - 0.03;
                    z = fanZ + Math.sin(angle) * fanR;
                }

            } else if (part < 0.82) {
                // CASE - Rubber feet (4 small pads on bottom)
                const footIdx = Math.floor(Math.random() * 4);
                const margin = 0.15;
                const fx = (footIdx % 2 === 0) ? -caseW/2 + margin : caseW/2 - margin;
                const fz = (footIdx < 2) ? -caseD/2 + margin : caseD/2 - margin;
                const angle = Math.random() * Math.PI * 2;
                const r = Math.random() * 0.04;
                x = fx + Math.cos(angle) * r;
                y = -caseH / 2 - 0.02;
                z = fz + Math.sin(angle) * r;

            } else if (part < 0.85) {
                // CASE - Back panel ports (USB, HDMI, ethernet outlines)
                const portIdx = Math.floor(Math.random() * 5);
                const portSpacing = caseW / 6;
                const px = -caseW / 2 + portSpacing * (portIdx + 1);
                const portW = 0.08;
                const portH = 0.06;
                x = px + (Math.random() - 0.5) * portW;
                y = boardY + 0.05 + (Math.random() - 0.5) * portH;
                z = -caseD / 2 - 0.01;

            } else {
                // INTERNAL - Cables (4 types, curving between components)
                const cableType = Math.floor(Math.random() * 4);
                const t = Math.random();
                const thickness = 0.015;
                const tx = (Math.random() - 0.5) * thickness;
                const ty = (Math.random() - 0.5) * thickness;
                const tz = (Math.random() - 0.5) * thickness;

                if (cableType === 0) {
                    // Power cable: PSU area (back-right) → CPU (center)
                    // Curves up then across, with sag
                    const startX = 0.7, startY = boardY + 0.02, startZ = -0.7;
                    const endX = 0.15, endY = boardY + 0.08, endZ = -0.1;
                    const ctrlX = 0.6, ctrlY = boardY + 0.3, ctrlZ = -0.4;
                    const mt = 1 - t;
                    x = mt*mt*startX + 2*mt*t*ctrlX + t*t*endX + tx;
                    y = mt*mt*startY + 2*mt*t*ctrlY + t*t*endY + ty;
                    z = mt*mt*startZ + 2*mt*t*ctrlZ + t*t*endZ + tz;

                } else if (cableType === 1) {
                    // SATA cable: SSD (bottom-left) → board connector (center-left)
                    // Flat ribbon style with slight arc
                    const startX = -0.45, startY = boardY + 0.05, startZ = 0.45;
                    const endX = -0.3, endY = boardY + 0.03, endZ = 0.1;
                    const ctrlX = -0.55, ctrlY = boardY + 0.12, ctrlZ = 0.28;
                    const mt = 1 - t;
                    x = mt*mt*startX + 2*mt*t*ctrlX + t*t*endX + tx;
                    y = mt*mt*startY + 2*mt*t*ctrlY + t*t*endY + ty;
                    z = mt*mt*startZ + 2*mt*t*ctrlZ + t*t*endZ + tz;

                } else if (cableType === 2) {
                    // Fan cable: fan (top-left) → board header (near chipset)
                    // Drops down from fan, hugs the wall, connects to board
                    const startX = -0.35, startY = caseH/2 - 0.05, startZ = -0.2;
                    const endX = -0.2, endY = boardY + 0.04, endZ = 0.15;
                    const ctrlX = -0.6, ctrlY = boardY + 0.15, ctrlZ = -0.05;
                    const mt = 1 - t;
                    x = mt*mt*startX + 2*mt*t*ctrlX + t*t*endX + tx;
                    y = mt*mt*startY + 2*mt*t*ctrlY + t*t*endY + ty;
                    z = mt*mt*startZ + 2*mt*t*ctrlZ + t*t*endZ + tz;

                } else {
                    // Front panel cable: front-bottom → board header (front-center)
                    // Thin bundle running along the floor
                    const startX = 0.3, startY = boardY + 0.01, startZ = 0.8;
                    const endX = 0.1, endY = boardY + 0.03, endZ = 0.3;
                    const ctrlX = 0.4, ctrlY = boardY + 0.08, ctrlZ = 0.55;
                    const mt = 1 - t;
                    x = mt*mt*startX + 2*mt*t*ctrlX + t*t*endX + tx;
                    y = mt*mt*startY + 2*mt*t*ctrlY + t*t*endY + ty;
                    z = mt*mt*startZ + 2*mt*t*ctrlZ + t*t*endZ + tz;
                }
            }

            this.modemPositions[i3] = x + offX;
            this.modemPositions[i3 + 1] = y + offY;
            this.modemPositions[i3 + 2] = z + offZ;
        }
    }

    updateParticles() {
        const count = PRODUCTS_CONFIG.particleCount;
        const now = performance.now();
        const cycleTime = (now - this.cycleStartTime) % PRODUCTS_CONFIG.cycleDuration;

        const formEnd = PRODUCTS_CONFIG.formDuration;
        const holdEnd = formEnd + PRODUCTS_CONFIG.holdDuration;
        const returnEnd = holdEnd + PRODUCTS_CONFIG.returnDuration;

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;

            let progress;

            if (cycleTime < formEnd) {
                // Phase 1: Forming modem (inside -> modem shape)
                progress = this.easeInOutCubic(cycleTime / formEnd);
                this.positions[i3] = this.lerp(this.insidePositions[i3], this.modemPositions[i3], progress);
                this.positions[i3 + 1] = this.lerp(this.insidePositions[i3 + 1], this.modemPositions[i3 + 1], progress);
                this.positions[i3 + 2] = this.lerp(this.insidePositions[i3 + 2], this.modemPositions[i3 + 2], progress);
            } else if (cycleTime < holdEnd) {
                // Phase 2: Holding modem shape
                this.positions[i3] = this.modemPositions[i3];
                this.positions[i3 + 1] = this.modemPositions[i3 + 1];
                this.positions[i3 + 2] = this.modemPositions[i3 + 2];
            } else {
                // Phase 3: Returning inside (modem -> inside)
                progress = this.easeInOutCubic((cycleTime - holdEnd) / PRODUCTS_CONFIG.returnDuration);
                this.positions[i3] = this.lerp(this.modemPositions[i3], this.insidePositions[i3], progress);
                this.positions[i3 + 1] = this.lerp(this.modemPositions[i3 + 1], this.insidePositions[i3 + 1], progress);
                this.positions[i3 + 2] = this.lerp(this.modemPositions[i3 + 2], this.insidePositions[i3 + 2], progress);
            }
        }

        this.modemParticles.geometry.attributes.position.needsUpdate = true;
    }

    easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    lerp(a, b, t) {
        return a + (b - a) * t;
    }

    // ===========================================
    // Animation
    // ===========================================

    animate() {
        if (!this.isVisible) return;

        this.animationId = requestAnimationFrame(() => this.animate());

        // Mouse tilt interaction (like bulb)
        if (this.sceneGroup) {
            this.sceneGroup.rotation.x += (this.mouseY * 0.3 - this.sceneGroup.rotation.x) * 0.05;
            this.sceneGroup.rotation.y += (this.mouseX * 0.4 - this.sceneGroup.rotation.y) * 0.05;
        }

        // Update modem particles
        this.updateParticles();

        this.renderer.render(this.scene, this.camera);
    }

    // ===========================================
    // Event Handling
    // ===========================================

    setupEventListeners() {
        window.addEventListener('resize', () => this.onWindowResize());
        this.container.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.container.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: true });
    }

    setupIntersectionObserver() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.isVisible = true;
                    this.cycleStartTime = performance.now();
                    this.animate();
                } else {
                    this.isVisible = false;
                    if (this.animationId) {
                        cancelAnimationFrame(this.animationId);
                    }
                }
            });
        }, { threshold: 0.1 });

        observer.observe(this.container);
    }

    onWindowResize() {
        const width = this.container.offsetWidth;
        const height = this.container.offsetHeight;

        // Update config for new screen size
        PRODUCTS_CONFIG = getProductsConfig();
        const pos = PRODUCTS_CONFIG.cameraPos;

        this.camera.aspect = width / height;
        this.camera.position.set(pos.x, pos.y, pos.z);
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    onMouseMove(event) {
        const rect = this.container.getBoundingClientRect();
        this.mouseX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouseY = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    }

    onTouchMove(event) {
        if (event.touches.length === 0) return;
        const touch = event.touches[0];
        const rect = this.container.getBoundingClientRect();
        this.mouseX = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouseY = -((touch.clientY - rect.top) / rect.height) * 2 + 1;
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }

        if (this.renderer) {
            this.renderer.dispose();
            this.container.removeChild(this.renderer.domElement);
        }
    }
}

// ===========================================
// Initialization
// ===========================================

let productsScene;

document.addEventListener('DOMContentLoaded', () => {
    if (typeof THREE !== 'undefined') {
        productsScene = new ProductsScene();
    }
});

window.addEventListener('beforeunload', () => {
    if (productsScene) {
        productsScene.destroy();
    }
});
