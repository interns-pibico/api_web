/**
 * HERO-PARTICLES.JS - pibiCo
 * Three.js particle morphing animation for hero section
 *
 * Features:
 * - 4 shapes cycling: Rotring pen, pibiCo icon, keyboard, pibiCo logo
 * - Smooth page-turn morphing transitions (vertical wave, bottom to top)
 * - Mouse interaction (repel particles)
 * - Auto-recovery with spring physics
 */

'use strict';

// ===========================================
// Helper Functions
// ===========================================

function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

// ===========================================
// pibiCo SVG Path Data & Parser
// ===========================================

const PIBICO_SVG_PATHS = {
    frame: "m 49.359277,29.199827 -9.293673,0 c -12.180087,0 -21.985792,9.805276 -21.985792,21.985362 v 49.938061 c 0,12.18009 9.805705,21.98537 21.985792,21.98537 h 53.205437 c 12.180089,0 21.985789,-9.80528 21.985789,-21.98537 V 51.185189 c 0,-12.180086 -9.8057,-21.985362 -21.985789,-21.985362 l -5.595869,0",
    strawberry: "m 45.83816,38.415381 c -7.909785,2.552864 -13.767274,12.65283 -12.38485,25.875236 0.807509,9.183517 2.59935,45.153493 23.246695,46.418753 C 75.365267,112.07255 106.06304,79.137093 104.33084,58.323334 102.5183,45.779615 91.359149,42.658938 88.600892,40.52124",
    leaves: "m 65.912113,37.533236 c 16.501783,0.457713 21.184053,-7.876513 25.077434,-20.13854 0,0 -10.025224,-1.977006 -13.538297,1.142871 -3.513074,3.11988 -8.396335,10.127492 -8.396335,10.127492 0,0 -3.084037,-6.27542 -7.914513,-10.643249 -4.620149,-3.953005 -18.426255,-9.8526689 -19.491099,-8.047093 1.057421,5.025524 7.808219,26.608804 24.26281,27.558519 z"
};

// Center on the frame (leaves extend above)
const SVG_CENTER_X = 66.2;
const SVG_CENTER_Y = 76.2;
const SVG_SCALE = 1 / 40;

// pibiCo text SVG paths (each letter as separate path)
const TEXT_PATHS = {
    p: "m 435.93813,234.8587 q -14.82758,0 -26.2521,-6.56303 -11.18145,-6.8061 -17.5014,-18.23062 v 74.13787 H 359.61258 V 105.05665 h 28.43977 v 21.87675 q 7.29225,-11.18145 18.4737,-17.5014 11.18145,-6.56303 25.52288,-6.56303 12.88297,0 23.57827,5.10458 10.93838,5.10457 18.95985,14.34142 8.02148,8.99378 12.39683,20.90445 4.61842,11.6676 4.61842,25.2798 0,18.4737 -7.29225,33.54435 -7.04917,15.07065 -19.68907,24.06443 -12.39683,8.7507 -28.68285,8.7507 z m -10.93838,-27.71055 q 7.53533,0 13.6122,-3.15998 6.07688,-3.15997 10.45223,-8.50762 4.61842,-5.59073 6.8061,-12.39683 2.43075,-7.04917 2.43075,-14.5845 0,-8.02147 -2.67383,-14.82757 -2.43075,-6.8061 -7.29225,-11.91068 -4.8615,-5.34765 -11.42452,-8.26455 -6.31995,-2.9169 -13.85528,-2.9169 -4.61842,0 -9.47992,1.70153 -4.61843,1.45845 -8.99378,4.37535 -4.37535,2.9169 -7.7784,6.8061 -3.15997,3.8892 -4.61842,8.50762 v 29.89823 q 2.9169,7.04917 7.7784,12.88297 5.10457,5.8338 11.6676,9.23685 6.56302,3.15998 13.36912,3.15998 z",
    i1: "m 513.72185,232.42795 v -127.3713 h 32.57205 v 127.3713 z m 0,-145.115775 V 54.9832 h 32.57205 v 32.328975 z",
    b: "m 648.14211,234.8587 q -14.5845,0 -26.00902,-6.56303 -11.42453,-6.56302 -17.98755,-17.98755 v 22.11983 H 575.70576 V 54.9832 h 32.57205 v 72.43635 q 6.8061,-11.42453 17.74448,-17.98755 11.18145,-6.56303 26.00902,-6.56303 12.39683,0 22.60598,5.34765 10.20915,5.10458 17.5014,14.34143 7.53532,9.23685 11.42452,21.14752 4.13228,11.91068 4.13228,25.52288 0,13.6122 -4.61843,25.52287 -4.37535,11.91068 -12.39682,21.14753 -8.02148,8.99377 -18.95985,14.09835 -10.6953,4.8615 -23.57828,4.8615 z m -8.99377,-27.71055 q 7.7784,0 14.09835,-2.9169 6.56302,-3.15998 11.18145,-8.26455 4.8615,-5.10458 7.29225,-11.91068 2.67382,-7.04917 2.67382,-14.5845 0,-10.45222 -4.37535,-19.20292 -4.13227,-8.99378 -11.6676,-14.34143 -7.29225,-5.34765 -17.25832,-5.34765 -7.04918,0 -13.6122,3.40305 -6.31995,3.15998 -11.42453,8.7507 -4.8615,5.59073 -7.7784,12.6399 v 30.38438 q 1.45845,4.8615 4.61843,8.7507 3.40305,3.8892 7.7784,6.8061 4.37535,2.67382 8.99377,4.37535 4.8615,1.45845 9.47993,1.45845 z",
    i2: "m 729.81503,232.42795 v -127.3713 h 32.57205 v 127.3713 z m 0,-145.115775 V 54.9832 h 32.57205 v 32.328975 z",
    C: "m 784.02037,144.92095 q 0,-15.79988 5.59073,-30.87053 5.8338,-15.31372 16.77217,-27.710545 10.93838,-12.6399 26.73825,-19.93215 15.79988,-7.535325 35.9751,-7.535325 23.82135,0 41.07967,10.452225 17.5014,10.452225 26.00903,27.2244 L 910.41937,114.2935 q -4.37535,-9.723 -11.42453,-15.313725 -7.04917,-5.8338 -15.07064,-8.021475 -8.02148,-2.43075 -15.79988,-2.43075 -12.6399,0 -22.11982,5.104575 -9.23685,5.104575 -15.5568,13.369125 -6.31995,8.26455 -9.47993,18.4737 -2.9169,10.20915 -2.9169,20.4183 0,11.42452 3.64613,22.11982 3.64612,10.45223 10.20915,18.71678 6.8061,8.02147 16.04295,12.88297 9.47992,4.61843 20.66137,4.61843 8.02148,0 16.28603,-2.67383 8.26454,-2.67382 15.31372,-8.50762 7.04917,-5.8338 10.93837,-15.07065 l 27.46748,15.79987 q -5.10458,12.88298 -16.77218,21.87675 -11.42452,8.99378 -25.76595,13.6122 -14.34142,4.61843 -28.43977,4.61843 -18.4737,0 -33.78742,-7.53533 -15.31373,-7.7784 -26.49518,-20.4183 -10.93837,-12.88297 -17.25832,-28.68285 -6.07688,-16.04295 -6.07688,-32.32897 z",
    o: "m 1016.3996,234.8587 q -15.5568,0 -27.95361,-5.10458 -12.39682,-5.34765 -21.14752,-14.5845 -8.50763,-9.23685 -13.12605,-21.14752 -4.61843,-11.91068 -4.61843,-25.03673 0,-13.36912 4.61843,-25.2798 4.61842,-11.91067 13.12605,-21.14752 8.7507,-9.23685 21.14752,-14.34143 12.39681,-5.34765 27.95361,-5.34765 15.5568,0 27.7106,5.34765 12.3968,5.10458 21.1475,14.34143 8.7507,9.23685 13.126,21.14752 4.6185,11.91068 4.6185,25.2798 0,13.12605 -4.6185,25.03673 -4.3753,11.91067 -13.126,21.14752 -8.5076,9.23685 -20.9045,14.5845 -12.3968,5.10458 -27.9536,5.10458 z m -33.30126,-65.87333 q 0,11.18145 4.37535,19.93215 4.37535,8.50763 11.91068,13.36913 7.53533,4.8615 17.01523,4.8615 9.2369,0 16.7722,-4.8615 7.5353,-5.10458 11.9107,-13.6122 4.6184,-8.7507 4.6184,-19.93215 0,-10.93838 -4.6184,-19.68908 -4.3754,-8.7507 -11.9107,-13.6122 -7.5353,-4.8615 -16.7722,-4.8615 -9.4799,0 -17.01523,5.10458 -7.53533,4.8615 -11.91068,13.6122 -4.37535,8.50762 -4.37535,19.68907 z"
};

// Text coordinate system (bounding box of all letter paths)
const TEXT_CENTER_X = 720;
const TEXT_CENTER_Y = 155;
const TEXT_SCALE = 1 / 400;

/**
 * Parse SVG path 'd' attribute into absolute-coordinate segments.
 * Supports: M, m, L, l, C, c, Q, q, H, h, V, v, Z, z
 */
function parseSVGPath(d) {
    const segments = [];
    const tokens = d.match(/[MmLlCcQqHhVvZz][^MmLlCcQqHhVvZz]*/g);
    if (!tokens) return segments;

    let cx = 0, cy = 0;
    let sx = 0, sy = 0;

    for (const token of tokens) {
        const cmd = token[0];
        const nums = (token.slice(1).match(/-?\d+\.?\d*(?:e[+-]?\d+)?/gi) || []).map(Number);
        const rel = cmd === cmd.toLowerCase();
        const CMD = cmd.toUpperCase();
        let idx = 0;

        do {
            if (CMD === 'M') {
                const x = nums[idx++] + (rel ? cx : 0);
                const y = nums[idx++] + (rel ? cy : 0);
                segments.push({ type: 'M', points: [x, y] });
                cx = x; cy = y; sx = x; sy = y;
                // Remaining pairs after M are implicit lineTo
                while (idx + 1 < nums.length) {
                    const lx = nums[idx++] + (rel ? cx : 0);
                    const ly = nums[idx++] + (rel ? cy : 0);
                    segments.push({ type: 'L', points: [cx, cy, lx, ly] });
                    cx = lx; cy = ly;
                }
            } else if (CMD === 'L') {
                const x = nums[idx++] + (rel ? cx : 0);
                const y = nums[idx++] + (rel ? cy : 0);
                segments.push({ type: 'L', points: [cx, cy, x, y] });
                cx = x; cy = y;
            } else if (CMD === 'H') {
                const x = nums[idx++] + (rel ? cx : 0);
                segments.push({ type: 'L', points: [cx, cy, x, cy] });
                cx = x;
            } else if (CMD === 'V') {
                const y = nums[idx++] + (rel ? cy : 0);
                segments.push({ type: 'L', points: [cx, cy, cx, y] });
                cy = y;
            } else if (CMD === 'C') {
                const x1 = nums[idx++] + (rel ? cx : 0);
                const y1 = nums[idx++] + (rel ? cy : 0);
                const x2 = nums[idx++] + (rel ? cx : 0);
                const y2 = nums[idx++] + (rel ? cy : 0);
                const x  = nums[idx++] + (rel ? cx : 0);
                const y  = nums[idx++] + (rel ? cy : 0);
                segments.push({ type: 'C', points: [cx, cy, x1, y1, x2, y2, x, y] });
                cx = x; cy = y;
            } else if (CMD === 'Q') {
                const cpx = nums[idx++] + (rel ? cx : 0);
                const cpy = nums[idx++] + (rel ? cy : 0);
                const x   = nums[idx++] + (rel ? cx : 0);
                const y   = nums[idx++] + (rel ? cy : 0);
                segments.push({ type: 'Q', points: [cx, cy, cpx, cpy, x, y] });
                cx = x; cy = y;
            } else if (CMD === 'Z') {
                if (cx !== sx || cy !== sy) {
                    segments.push({ type: 'L', points: [cx, cy, sx, sy] });
                }
                cx = sx; cy = sy;
                idx = nums.length;
            }
        } while (idx < nums.length);
    }

    return segments;
}

/**
 * Approximate length of a cubic Bezier curve.
 */
function cubicBezierLength(p0x, p0y, c1x, c1y, c2x, c2y, p1x, p1y) {
    let length = 0;
    let prevX = p0x, prevY = p0y;
    for (let i = 1; i <= 8; i++) {
        const t = i / 8;
        const mt = 1 - t;
        const mt2 = mt * mt;
        const mt3 = mt2 * mt;
        const t2 = t * t;
        const t3 = t2 * t;
        const x = mt3*p0x + 3*mt2*t*c1x + 3*mt*t2*c2x + t3*p1x;
        const y = mt3*p0y + 3*mt2*t*c1y + 3*mt*t2*c2y + t3*p1y;
        length += Math.sqrt((x - prevX)**2 + (y - prevY)**2);
        prevX = x; prevY = y;
    }
    return length;
}

/**
 * Approximate length of a quadratic Bezier curve.
 */
function quadraticBezierLength(p0x, p0y, cpx, cpy, p1x, p1y) {
    let length = 0;
    let prevX = p0x, prevY = p0y;
    for (let i = 1; i <= 8; i++) {
        const t = i / 8;
        const mt = 1 - t;
        const x = mt * mt * p0x + 2 * mt * t * cpx + t * t * p1x;
        const y = mt * mt * p0y + 2 * mt * t * cpy + t * t * p1y;
        length += Math.sqrt((x - prevX) ** 2 + (y - prevY) ** 2);
        prevX = x; prevY = y;
    }
    return length;
}

/**
 * Sample a random point uniformly along parsed SVG path segments.
 * Returns {x, y} in SVG coordinate space.
 */
function samplePointOnSegments(segments) {
    const drawable = [];
    let totalLength = 0;

    for (const seg of segments) {
        let len = 0;
        if (seg.type === 'L') {
            const [x0, y0, x1, y1] = seg.points;
            len = Math.sqrt((x1 - x0)**2 + (y1 - y0)**2);
        } else if (seg.type === 'C') {
            const [p0x, p0y, c1x, c1y, c2x, c2y, p1x, p1y] = seg.points;
            len = cubicBezierLength(p0x, p0y, c1x, c1y, c2x, c2y, p1x, p1y);
        } else if (seg.type === 'Q') {
            const [p0x, p0y, cpx, cpy, p1x, p1y] = seg.points;
            len = quadraticBezierLength(p0x, p0y, cpx, cpy, p1x, p1y);
        }
        if (len > 0) {
            drawable.push({ seg, len });
            totalLength += len;
        }
    }

    let r = Math.random() * totalLength;
    for (const item of drawable) {
        r -= item.len;
        if (r <= 0) {
            const seg = item.seg;
            const t = Math.random();
            if (seg.type === 'L') {
                const [x0, y0, x1, y1] = seg.points;
                return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t };
            } else if (seg.type === 'C') {
                const [p0x, p0y, c1x, c1y, c2x, c2y, p1x, p1y] = seg.points;
                const mt = 1 - t;
                const mt2 = mt * mt;
                const mt3 = mt2 * mt;
                const t2 = t * t;
                const t3 = t2 * t;
                return {
                    x: mt3*p0x + 3*mt2*t*c1x + 3*mt*t2*c2x + t3*p1x,
                    y: mt3*p0y + 3*mt2*t*c1y + 3*mt*t2*c2y + t3*p1y
                };
            } else {
                // Quadratic Bezier
                const [p0x, p0y, cpx, cpy, p1x, p1y] = seg.points;
                const mt = 1 - t;
                return {
                    x: mt*mt*p0x + 2*mt*t*cpx + t*t*p1x,
                    y: mt*mt*p0y + 2*mt*t*cpy + t*t*p1y
                };
            }
        }
    }

    return { x: SVG_CENTER_X, y: SVG_CENTER_Y };
}

// Parse SVG paths once at load time
let _parsedPaths = null;
function getParsedPaths() {
    if (!_parsedPaths) {
        _parsedPaths = {
            frame: parseSVGPath(PIBICO_SVG_PATHS.frame),
            strawberry: parseSVGPath(PIBICO_SVG_PATHS.strawberry),
            leaves: parseSVGPath(PIBICO_SVG_PATHS.leaves)
        };
    }
    return _parsedPaths;
}

// Parse text paths once at load time, combined into single segment array
let _parsedTextSegments = null;
function getParsedTextSegments() {
    if (!_parsedTextSegments) {
        _parsedTextSegments = [
            ...parseSVGPath(TEXT_PATHS.p),
            ...parseSVGPath(TEXT_PATHS.i1),
            ...parseSVGPath(TEXT_PATHS.b),
            ...parseSVGPath(TEXT_PATHS.i2),
            ...parseSVGPath(TEXT_PATHS.C),
            ...parseSVGPath(TEXT_PATHS.o)
        ];
    }
    return _parsedTextSegments;
}

// ===========================================
// Configuration
// ===========================================

// Responsive configuration based on screen size
function getHeroConfig() {
    const width = window.innerWidth;

    if (width <= 480) {
        // Mobile small
        return {
            particleCount: 8000,
            transitionDuration: 2000,
            displayDuration: 5000,
            mouseRadius: 60,
            mouseStrength: 0.2,
            returnSpeed: 0.03,
            rotationSpeed: 0.0008,
            damping: 0.94,
            scale: 1.5,
            cameraZ: 18
        };
    } else if (width <= 768) {
        // Mobile
        return {
            particleCount: 12000,
            transitionDuration: 2200,
            displayDuration: 5000,
            mouseRadius: 70,
            mouseStrength: 0.22,
            returnSpeed: 0.03,
            rotationSpeed: 0.0008,
            damping: 0.94,
            scale: 1.8,
            cameraZ: 16
        };
    } else if (width <= 1024) {
        // Tablet
        return {
            particleCount: 18000,
            transitionDuration: 2500,
            displayDuration: 5000,
            mouseRadius: 75,
            mouseStrength: 0.25,
            returnSpeed: 0.03,
            rotationSpeed: 0.0008,
            damping: 0.94,
            scale: 2.2,
            cameraZ: 15
        };
    } else {
        // Desktop
        return {
            particleCount: 25000,
            transitionDuration: 2500,
            displayDuration: 5000,
            mouseRadius: 80,
            mouseStrength: 0.25,
            returnSpeed: 0.03,
            rotationSpeed: 0.0008,
            damping: 0.94,
            scale: 2.5,
            cameraZ: 15
        };
    }
}

let HERO_CONFIG = getHeroConfig();

// Colors from design
const HERO_COLORS = {
    primary: 0x4682b4,      // --color-primary (steel blue)
    primaryDark: 0x06090e,  // --primary-dark
    background: 0xeff4f9,   // --color-background
    surface: 0xffffff       // --color-surface
};

// ===========================================
// HeroParticles Class
// ===========================================

class HeroParticles {
    constructor() {
        this.container = document.getElementById('hero-particles');
        if (!this.container) return;

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = null;
        this.particleGroup = null;

        this.positions = null;
        this.velocities = null;
        this.targets = null;
        this.colors = null;

        this.shapes = [];
        this.currentShapeIndex = 0;
        this.lastTransitionTime = 0;
        this.isTransitioning = false;

        // Page-turn transition state
        this.transitionDelays = null;
        this.transitionStartTime = 0;
        this.pendingTargets = null;
        this.startPositions = null;

        this.mouse = { x: 0, y: 0, worldX: 1000, worldY: 1000 }; // Start far away to avoid initial focus
        this.animationId = null;

        // Check if Three.js is available
        if (typeof THREE === 'undefined') {
            console.warn('Three.js not loaded for Hero Particles');
            return;
        }

        this.init();
    }

    init() {
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.generateShapes();
        this.createParticleSystem();
        this.setupEventListeners();
        this.animate();

        console.log('Hero Particles initialized');
    }

    setupScene() {
        this.scene = new THREE.Scene();
    }

    setupCamera() {
        const width = this.container.offsetWidth;
        const height = this.container.offsetHeight;

        this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
        this.camera.position.z = HERO_CONFIG.cameraZ;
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

    // ===========================================
    // Shape Generation
    // ===========================================

    generateShapes() {
        const count = HERO_CONFIG.particleCount;
        const scale = HERO_CONFIG.scale;

        // Generate all 4 shapes: Logo → Pen → Icon → Keyboard
        this.shapes = [
            this.generateLogoShape(count, scale),
            this.generatePenShape(count, scale),
            this.generateIconShape(count, scale),
            this.generateKeyboardShape(count, scale)
        ];
    }

    generatePenShape(count, scale) {
        const positions = new Float32Array(count * 3);

        // Rotation angle to tilt pen to the left (negative = left)
        const tiltAngle = -0.35; // radians, about 20 degrees
        const cosT = Math.cos(tiltAngle);
        const sinT = Math.sin(tiltAngle);

        // Smaller scale for pen to fit in frame while rotating
        const penScale = 0.7;

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            const segment = Math.random();

            let x, y, z;

            if (segment < 0.38) {
                // Main body (cylinder) - extended upward
                const angle = Math.random() * Math.PI * 2;
                const height = Math.random() * 6.5 - 0.5; // Extended from 5.5 to 6.5
                const radius = 0.22 + Math.random() * 0.04;

                x = Math.cos(angle) * radius;
                y = height;
                z = Math.sin(angle) * radius;
            } else if (segment < 0.5) {
                // Top cap (rounded end of pen)
                const angle = Math.random() * Math.PI * 2;
                const capProgress = Math.random();
                const baseHeight = 6.0;
                const capRadius = 0.22 * Math.cos(capProgress * Math.PI / 2);
                const capHeight = baseHeight + Math.sin(capProgress * Math.PI / 2) * 0.4;

                x = Math.cos(angle) * capRadius;
                y = capHeight;
                z = Math.sin(angle) * capRadius;
            } else if (segment < 0.62) {
                // Tip (cone)
                const angle = Math.random() * Math.PI * 2;
                const progress = Math.random();
                const height = -0.5 - progress * 1.6;
                const radius = 0.22 * (1 - progress * 0.92);

                x = Math.cos(angle) * radius;
                y = height;
                z = Math.sin(angle) * radius;
            } else if (segment < 0.72) {
                // Grip section (textured cylinder)
                const angle = Math.random() * Math.PI * 2;
                const height = Math.random() * 1.5 + 0.5;
                const gripRadius = 0.26 + Math.sin(height * 12) * 0.02;

                x = Math.cos(angle) * gripRadius;
                y = height;
                z = Math.sin(angle) * gripRadius;
            } else if (segment < 0.78) {
                // Clip
                const clipHeight = Math.random() * 2.5 + 3.5;
                const clipOffset = 0.30;

                x = clipOffset + Math.random() * 0.04;
                y = clipHeight;
                z = (Math.random() - 0.5) * 0.06;
            } else {
                // Handwriting stroke - cursive waves
                const t = Math.random();

                // Starting point (pen tip)
                const startX = 0;
                const startY = -2.1;

                // Create cursive handwriting effect with multiple waves
                const writeLength = 3.5;
                const waveAmplitude = 0.3;
                const waveFrequency = 3.5;

                // Progress along the writing line (going left and slightly down)
                x = startX - t * writeLength;
                y = startY - t * 1.0;

                // Add cursive waves (like letters)
                y += Math.sin(t * Math.PI * waveFrequency) * waveAmplitude;

                // Add smaller secondary wave for more natural look
                y += Math.sin(t * Math.PI * waveFrequency * 2.3) * waveAmplitude * 0.3;

                // Vary the x slightly for more organic feel
                x += Math.sin(t * Math.PI * waveFrequency * 0.7) * 0.12;

                // Add thickness - thicker at start, thinner at end
                const thickness = 0.08 * (1 - t * 0.6);
                x += (Math.random() - 0.5) * thickness;
                y += (Math.random() - 0.5) * thickness;
                z = (Math.random() - 0.5) * 0.04;
            }

            // Apply tilt rotation (rotate around Z axis)
            const rotatedX = x * cosT - y * sinT;
            const rotatedY = x * sinT + y * cosT;

            positions[i3] = rotatedX * scale * penScale;
            positions[i3 + 1] = rotatedY * scale * penScale * 0.6;
            positions[i3 + 2] = z * scale * penScale;
        }

        return positions;
    }

    generateIconShape(count, scale) {
        const positions = new Float32Array(count * 3);
        const paths = getParsedPaths();
        const thickness = 0.06;

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            const part = Math.random();

            // 38% frame, 34% strawberry, 28% leaves
            let pathSegments;
            if (part < 0.38) {
                pathSegments = paths.frame;
            } else if (part < 0.72) {
                pathSegments = paths.strawberry;
            } else {
                pathSegments = paths.leaves;
            }

            const pt = samplePointOnSegments(pathSegments);

            // Normalize: center, scale, flip Y
            let x = (pt.x - SVG_CENTER_X) * SVG_SCALE;
            let y = -(pt.y - SVG_CENTER_Y) * SVG_SCALE;

            // Add stroke thickness
            x += (Math.random() - 0.5) * thickness;
            y += (Math.random() - 0.5) * thickness;
            const z = (Math.random() - 0.5) * 0.06;

            positions[i3] = x * scale;
            positions[i3 + 1] = y * scale;
            positions[i3 + 2] = z * scale;
        }

        return positions;
    }

    generateKeyboardShape(count, scale) {
        const positions = new Float32Array(count * 3);

        const rows = 5;
        const cols = 14;
        const keyWidth = 0.35;
        const keyHeight = 0.35;
        const gap = 0.08;

        const totalWidth = cols * (keyWidth + gap);
        const totalHeight = rows * (keyHeight + gap);

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            const part = Math.random();

            let x, y, z;

            if (part < 0.85) {
                // Individual keys
                const row = Math.floor(Math.random() * rows);
                const col = Math.floor(Math.random() * cols);

                // Special keys (space bar, enter, etc.)
                let localKeyWidth = keyWidth;
                if (row === 4 && col >= 4 && col <= 9) {
                    localKeyWidth = keyWidth * 4; // Space bar
                }

                const keyX = col * (keyWidth + gap) - totalWidth / 2;
                const keyY = -row * (keyHeight + gap) + totalHeight / 2;

                // Distribute particles on key surface
                x = keyX + (Math.random() - 0.5) * localKeyWidth;
                y = keyY + (Math.random() - 0.5) * keyHeight;
                z = Math.random() * 0.1;
            } else {
                // Keyboard base/frame
                const edge = Math.floor(Math.random() * 4);
                const t = Math.random();

                const frameWidth = totalWidth + 0.5;
                const frameHeight = totalHeight + 0.3;

                if (edge === 0) {
                    x = (t - 0.5) * frameWidth;
                    y = frameHeight / 2;
                } else if (edge === 1) {
                    x = (t - 0.5) * frameWidth;
                    y = -frameHeight / 2;
                } else if (edge === 2) {
                    x = -frameWidth / 2;
                    y = (t - 0.5) * frameHeight;
                } else {
                    x = frameWidth / 2;
                    y = (t - 0.5) * frameHeight;
                }
                z = -0.05;
            }

            positions[i3] = x * scale * 0.7;
            positions[i3 + 1] = y * scale * 0.7;
            positions[i3 + 2] = z * scale;
        }

        return positions;
    }

    generateLogoShape(count, scale) {
        const positions = new Float32Array(count * 3);
        const paths = getParsedPaths();

        // Split particles: 55% for icon, 45% for text
        const iconCount = Math.floor(count * 0.55);
        const s = 0.6; // Smaller icon for logo

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            let x, y, z;

            if (i < iconCount) {
                // SVG-based pibiCo icon, scaled down for logo
                const part = Math.random();
                const thickness = 0.05;

                let pathSegments;
                if (part < 0.38) {
                    pathSegments = paths.frame;
                } else if (part < 0.72) {
                    pathSegments = paths.strawberry;
                } else {
                    pathSegments = paths.leaves;
                }

                const pt = samplePointOnSegments(pathSegments);
                x = (pt.x - SVG_CENTER_X) * SVG_SCALE * s;
                y = -(pt.y - SVG_CENTER_Y) * SVG_SCALE * s;

                x += (Math.random() - 0.5) * thickness;
                y += (Math.random() - 0.5) * thickness;

                // Offset icon to top
                y += 0.8;
                z = (Math.random() - 0.5) * 0.04;

            } else {
                // Text "pibiCo" from SVG paths
                const textSegments = getParsedTextSegments();
                const pt = samplePointOnSegments(textSegments);
                const thickness = 0.05;

                x = (pt.x - TEXT_CENTER_X) * TEXT_SCALE;
                y = -(pt.y - TEXT_CENTER_Y) * TEXT_SCALE;

                x += (Math.random() - 0.5) * thickness;
                y += (Math.random() - 0.5) * thickness;

                y -= 0.65;
                z = (Math.random() - 0.5) * 0.04;
            }

            positions[i3] = x * scale;
            positions[i3 + 1] = y * scale;
            positions[i3 + 2] = z * scale;
        }

        return positions;
    }

    // ===========================================
    // Particle System
    // ===========================================

    createParticleSystem() {
        const count = HERO_CONFIG.particleCount;

        // Initialize arrays
        this.positions = new Float32Array(count * 3);
        this.velocities = new Float32Array(count * 3);
        this.targets = new Float32Array(count * 3);
        this.colors = new Float32Array(count * 3);

        // Copy initial shape to positions and targets
        const initialShape = this.shapes[0];
        for (let i = 0; i < count * 3; i++) {
            this.positions[i] = initialShape[i];
            this.targets[i] = initialShape[i];
            this.velocities[i] = 0;
        }

        // Generate colors
        const colorPrimary = new THREE.Color(HERO_COLORS.primary);
        const colorSurface = new THREE.Color(HERO_COLORS.surface);
        const colorBackground = new THREE.Color(HERO_COLORS.background);

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            const rand = Math.random();

            let color;
            if (rand < 0.5) {
                color = colorPrimary;
            } else if (rand < 0.8) {
                color = colorSurface;
            } else {
                color = colorBackground;
            }

            // Add slight variation
            const variation = 0.1;
            this.colors[i3] = color.r + (Math.random() - 0.5) * variation;
            this.colors[i3 + 1] = color.g + (Math.random() - 0.5) * variation;
            this.colors[i3 + 2] = color.b + (Math.random() - 0.5) * variation;
        }

        // Create geometry
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

        // Create material
        const material = new THREE.PointsMaterial({
            size: 0.04,             // Smaller particles
            vertexColors: true,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            sizeAttenuation: true
        });

        // Create points and add to scene
        this.particles = new THREE.Points(geometry, material);

        this.particleGroup = new THREE.Group();
        this.particleGroup.add(this.particles);
        this.scene.add(this.particleGroup);

        this.lastTransitionTime = performance.now();
    }

    // ===========================================
    // Animation & Physics
    // ===========================================

    morphTo(shapeIndex) {
        if (this.isTransitioning) return;

        this.isTransitioning = true;
        const newTargets = this.shapes[shapeIndex];
        const count = HERO_CONFIG.particleCount;

        // Save current positions as start positions for direct interpolation
        this.startPositions = new Float32Array(this.positions);

        // Calculate Y range of current positions
        let minY = Infinity, maxY = -Infinity;
        for (let i = 0; i < count; i++) {
            const y = this.positions[i * 3 + 1];
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
        }
        const rangeY = maxY - minY || 1;

        // Assign delay per particle based on Y position (bottom starts first)
        this.transitionDelays = new Float32Array(count);
        for (let i = 0; i < count; i++) {
            const y = this.positions[i * 3 + 1];
            const normalizedY = (y - minY) / rangeY; // 0 (bottom) to 1 (top)
            this.transitionDelays[i] = normalizedY * HERO_CONFIG.transitionDuration;
        }

        this.transitionStartTime = performance.now();
        this.pendingTargets = newTargets;
    }

    updateParticles() {
        const count = HERO_CONFIG.particleCount;
        const returnSpeed = HERO_CONFIG.returnSpeed;
        const damping = HERO_CONFIG.damping;
        const mouseRadius = HERO_CONFIG.mouseRadius / 100; // Convert to world units
        const mouseStrength = HERO_CONFIG.mouseStrength;

        // Handle page-turn transition - direct interpolation without bounce
        if (this.pendingTargets) {
            const elapsed = performance.now() - this.transitionStartTime;
            const particleTransitionTime = 800; // ms for each particle to transition

            for (let i = 0; i < count; i++) {
                const i3 = i * 3;
                const delay = this.transitionDelays[i];

                if (elapsed > delay) {
                    const progress = Math.min(1, (elapsed - delay) / particleTransitionTime);
                    const eased = easeInOutCubic(progress);

                    // Direct position interpolation - no spring bounce
                    this.positions[i3] = lerp(this.startPositions[i3], this.pendingTargets[i3], eased);
                    this.positions[i3 + 1] = lerp(this.startPositions[i3 + 1], this.pendingTargets[i3 + 1], eased);
                    this.positions[i3 + 2] = lerp(this.startPositions[i3 + 2], this.pendingTargets[i3 + 2], eased);

                    // Reset velocity to avoid bounce after transition
                    this.velocities[i3] = 0;
                    this.velocities[i3 + 1] = 0;
                    this.velocities[i3 + 2] = 0;

                    // Update target when complete
                    if (progress >= 1) {
                        this.targets[i3] = this.pendingTargets[i3];
                        this.targets[i3 + 1] = this.pendingTargets[i3 + 1];
                        this.targets[i3 + 2] = this.pendingTargets[i3 + 2];
                    }
                }
            }

            // Finish transition when all particles have completed
            if (elapsed > HERO_CONFIG.transitionDuration + particleTransitionTime) {
                for (let i = 0; i < count * 3; i++) {
                    this.targets[i] = this.pendingTargets[i];
                }
                this.pendingTargets = null;
                this.startPositions = null;
                this.isTransitioning = false;
            }
        } else {
            // Normal physics when not transitioning
            for (let i = 0; i < count; i++) {
                const i3 = i * 3;

                // Calculate distance to mouse in world space
                const dx = this.positions[i3] - this.mouse.worldX;
                const dy = this.positions[i3 + 1] - this.mouse.worldY;
                const dist = Math.sqrt(dx * dx + dy * dy);

                // Mouse repulsion
                if (dist < mouseRadius && dist > 0.01) {
                    const force = (1 - dist / mouseRadius) * mouseStrength;
                    this.velocities[i3] += (dx / dist) * force;
                    this.velocities[i3 + 1] += (dy / dist) * force;
                }

                // Spring force towards target
                this.velocities[i3] += (this.targets[i3] - this.positions[i3]) * returnSpeed;
                this.velocities[i3 + 1] += (this.targets[i3 + 1] - this.positions[i3 + 1]) * returnSpeed;
                this.velocities[i3 + 2] += (this.targets[i3 + 2] - this.positions[i3 + 2]) * returnSpeed;

                // Apply velocity with damping
                this.positions[i3] += this.velocities[i3];
                this.positions[i3 + 1] += this.velocities[i3 + 1];
                this.positions[i3 + 2] += this.velocities[i3 + 2];

                // Apply damping
                this.velocities[i3] *= damping;
                this.velocities[i3 + 1] *= damping;
                this.velocities[i3 + 2] *= damping;
            }
        }

        // Update geometry
        this.particles.geometry.attributes.position.needsUpdate = true;
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        const currentTime = performance.now();

        // Check if it's time to transition to next shape
        const timeSinceTransition = currentTime - this.lastTransitionTime;
        if (timeSinceTransition > HERO_CONFIG.displayDuration + HERO_CONFIG.transitionDuration) {
            this.currentShapeIndex = (this.currentShapeIndex + 1) % this.shapes.length;
            this.morphTo(this.currentShapeIndex);
            this.lastTransitionTime = currentTime;
        }

        // Update particle physics
        this.updateParticles();

        // Slow rotation
        if (this.particleGroup) {
            this.particleGroup.rotation.y += HERO_CONFIG.rotationSpeed;
        }

        // Render
        this.renderer.render(this.scene, this.camera);
    }

    // ===========================================
    // Event Handling
    // ===========================================

    setupEventListeners() {
        window.addEventListener('resize', () => this.onWindowResize());
        this.container.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.container.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: true });
        this.container.addEventListener('mouseleave', () => this.onMouseLeave());
    }

    onWindowResize() {
        const width = this.container.offsetWidth;
        const height = this.container.offsetHeight;

        // Update config for new screen size
        HERO_CONFIG = getHeroConfig();

        this.camera.aspect = width / height;
        this.camera.position.z = HERO_CONFIG.cameraZ;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    onMouseMove(event) {
        const rect = this.container.getBoundingClientRect();

        // Normalized device coordinates (-1 to 1)
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        // Convert to world coordinates (approximate)
        this.mouse.worldX = this.mouse.x * 10;
        this.mouse.worldY = this.mouse.y * 6;
    }

    onTouchMove(event) {
        if (event.touches.length === 0) return;

        const touch = event.touches[0];
        const rect = this.container.getBoundingClientRect();

        this.mouse.x = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((touch.clientY - rect.top) / rect.height) * 2 + 1;

        this.mouse.worldX = this.mouse.x * 10;
        this.mouse.worldY = this.mouse.y * 6;
    }

    onMouseLeave() {
        // Move mouse far away so it doesn't affect particles
        this.mouse.worldX = 1000;
        this.mouse.worldY = 1000;
    }

    // ===========================================
    // Cleanup
    // ===========================================

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }

        if (this.particles) {
            this.particles.geometry.dispose();
            this.particles.material.dispose();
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

let heroParticles;

document.addEventListener('DOMContentLoaded', () => {
    if (typeof THREE !== 'undefined') {
        heroParticles = new HeroParticles();
    } else {
        console.log('Three.js not loaded for Hero Particles');
    }
});

window.addEventListener('beforeunload', () => {
    if (heroParticles) {
        heroParticles.destroy();
    }
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { HeroParticles };
}
