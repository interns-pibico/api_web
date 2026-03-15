  // Configuración de la escena
        let scene, camera, renderer, bulbGroup, container;
        let mouseX = 0, mouseY = 0;
        let autoRotation = 0;
        
        // Colores del diseño
        const COLORS = {
            steelBlue: 0x4682b4,
            darkBlue: 0x06090e,
            darkRed: 0x8f1402,
            lightGray: 0xd1d1d1,
            white: 0xeff4f9,
            warmOrange: 0xff8c00,
            gold: 0xffd700
        };

        function init() {
            // Obtener contenedor
            container = document.getElementById('bulb-canvas');
            if (!container) return;

            // Escena
            scene = new THREE.Scene();

            // Cámara - más cerca para bombilla más grande
            camera = new THREE.PerspectiveCamera(
                45,
                container.clientWidth / container.clientHeight,
                0.1,
                1000
            );
            camera.position.set(0, 0, 16);

            // Renderer ajustado al contenedor
            renderer = new THREE.WebGLRenderer({
                alpha: true,
                antialias: true
            });
            renderer.setSize(container.clientWidth, container.clientHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.setClearColor(0x000000, 0);
            container.appendChild(renderer.domElement);

            // Crear la bombilla
            createTubularBulb();

            // Iluminación
            const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
            scene.add(ambientLight);

            const pointLight1 = new THREE.PointLight(COLORS.warmOrange, 1.5, 50);
            pointLight1.position.set(0, 2, 0);
            scene.add(pointLight1);

            const pointLight2 = new THREE.PointLight(COLORS.darkRed, 1.2, 40);
            pointLight2.position.set(0, -2, 0);
            scene.add(pointLight2);

            const rimLight = new THREE.PointLight(COLORS.steelBlue, 0.4, 30);
            rimLight.position.set(5, 0, 5);
            scene.add(rimLight);

            // Event Listeners
            window.addEventListener('resize', onWindowResize);
            container.addEventListener('mousemove', onMouseMove);
            container.addEventListener('touchmove', onTouchMove, { passive: true });

            // Iniciar animación
            animate();
        }
        
        function createTubularBulb() {
            bulbGroup = new THREE.Group();
            
            // Crear las partes de la bombilla
            createGlassEnvelope();
            createFilamentStructure();
            createInternalSupports();
            createMetalBase();
            createInnerGlow();
            
            scene.add(bulbGroup);
        }
        
        function createGlassEnvelope() {
            // Envoltorio de vidrio tubular
            const glassGeometry = new THREE.BufferGeometry();
            const particleCount = 50000; // Más partículas para mayor densidad
            const positions = new Float32Array(particleCount * 3);
            const colors = new Float32Array(particleCount * 3);
            const sizes = new Float32Array(particleCount);
            
            const scale = 0.7; // Más pequeña
            
            for (let i = 0; i < particleCount; i++) {
                const i3 = i * 3;
                const angle = Math.random() * Math.PI * 2;
                const heightFactor = Math.random();
                
                let radius, y;
                
                if (heightFactor < 0.08) {
                    // Domo superior redondeado CORREGIDO - cierre completo
                    const domeProgress = heightFactor / 0.08;
                    const domeAngle = domeProgress * Math.PI / 2;
                    radius = 1.8 * Math.cos(domeAngle); // Invertido para cerrar arriba
                    y = 5.0 + 1.8 * Math.sin(domeAngle);
                } else if (heightFactor < 0.85) {
                    // Cilindro principal - más corto
                    radius = 1.8;
                    y = 5.0 - ((heightFactor - 0.08) / 0.77) * 10;
                } else {
                    // Transición al cuello
                    const neckFactor = (heightFactor - 0.85) / 0.15;
                    radius = 1.8 - neckFactor * 0.7;
                    y = -5.0 - neckFactor * 0.8;
                }
                
                // Pequeña variación para efecto de vidrio
                radius += (Math.random() - 0.5) * 0.03;
                
                const x = Math.cos(angle) * radius * scale;
                const z = Math.sin(angle) * radius * scale;
                
                positions[i3] = x;
                positions[i3 + 1] = y * scale;
                positions[i3 + 2] = z;
                
                // Colores del vidrio
                const rand = Math.random();
                let color;
                
                // Reflejos verticales (como en la imagen)
                const verticalStripe = Math.abs(Math.sin(angle * 4));
                
                if (verticalStripe > 0.85 && rand > 0.5) {
                    // Reflejos brillantes verticales
                    color = new THREE.Color(COLORS.white);
                } else if (rand > 0.7) {
                    // Reflejos azules
                    color = new THREE.Color(COLORS.steelBlue);
                } else if (rand > 0.5) {
                    // Tonos grises
                    color = new THREE.Color(COLORS.lightGray);
                    color.lerp(new THREE.Color(COLORS.steelBlue), 0.3);
                } else {
                    // Base más oscura
                    color = new THREE.Color(COLORS.darkBlue);
                    color.lerp(new THREE.Color(COLORS.steelBlue), 0.4);
                }
                
                // Más oscuro en la parte superior del domo
                if (heightFactor < 0.05) {
                    color.lerp(new THREE.Color(COLORS.darkBlue), 0.5);
                }
                
                colors[i3] = color.r;
                colors[i3 + 1] = color.g;
                colors[i3 + 2] = color.b;
                
                sizes[i] = Math.random() * 0.03 + 0.01;
            }
            
            glassGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            glassGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            glassGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
            
            const glassMaterial = new THREE.PointsMaterial({
                size: 0.025,
                vertexColors: true,
                transparent: true,
                opacity: 0.5, // Más transparente para ver el filamento
                blending: THREE.NormalBlending,
                depthWrite: false,
                sizeAttenuation: true
            });
            
            const glass = new THREE.Points(glassGeometry, glassMaterial);
            bulbGroup.add(glass);
        }
        
        function createFilamentStructure() {
            // Filamento en espiral de ancla (como en la imagen)
            const filamentGeometry = new THREE.BufferGeometry();
            const filamentCount = 18000; // Muchas más partículas
            const positions = new Float32Array(filamentCount * 3);
            const colors = new Float32Array(filamentCount * 3);
            const sizes = new Float32Array(filamentCount);
            
            const scale = 0.7; // Más pequeño
            
            for (let i = 0; i < filamentCount; i++) {
                const i3 = i * 3;
                const progress = i / filamentCount;
                
                // Altura del filamento - más corto
                const y = progress * 8.5 - 4;
                
                // Espiral de ancla (squirrel cage)
                const spiralTurns = 18;
                const angle = progress * Math.PI * 2 * spiralTurns;
                const radius = 0.35 + Math.sin(progress * Math.PI * spiralTurns * 2) * 0.08;
                
                const x = Math.cos(angle) * radius * scale;
                const z = Math.sin(angle) * radius * scale;
                
                positions[i3] = x;
                positions[i3 + 1] = y * scale;
                positions[i3 + 2] = z;
                
                // Colores cálidos del filamento - principalmente rojo
                const rand = Math.random();
                let color;
                
                if (rand > 0.9) {
                    // Algunos puntos muy calientes - naranjas
                    color = new THREE.Color(COLORS.warmOrange);
                } else if (rand > 0.7) {
                    // Rojo brillante
                    color = new THREE.Color(COLORS.darkRed);
                    color.lerp(new THREE.Color(COLORS.warmOrange), 0.2);
                } else {
                    // Rojo oscuro predominante
                    color = new THREE.Color(COLORS.darkRed);
                }
                
                colors[i3] = color.r;
                colors[i3 + 1] = color.g;
                colors[i3 + 2] = color.b;
                
                sizes[i] = Math.random() * 0.06 + 0.02;
            }
            
            filamentGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            filamentGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            filamentGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
            
            const filamentMaterial = new THREE.PointsMaterial({
                size: 0.06, // Más grande para ser más visible
                vertexColors: true,
                transparent: true,
                opacity: 1.0, // Completamente opaco
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });
            
            const filament = new THREE.Points(filamentGeometry, filamentMaterial);
            filament.name = 'filament';
            bulbGroup.add(filament);
        }
        
        function createInternalSupports() {
            // Soportes verticales internos (3 varillas como en la imagen)
            const supportGeometry = new THREE.BufferGeometry();
            const supportsCount = 5000; // Más partículas
            const positions = new Float32Array(supportsCount * 3);
            const colors = new Float32Array(supportsCount * 3);
            const sizes = new Float32Array(supportsCount);
            
            const numSupports = 3;
            const scale = 0.7; // Más pequeño
            
            for (let i = 0; i < supportsCount; i++) {
                const i3 = i * 3;
                const supportIndex = i % numSupports;
                const angle = (supportIndex / numSupports) * Math.PI * 2;
                
                const heightProgress = Math.floor(i / numSupports) / Math.floor(supportsCount / numSupports);
                const y = heightProgress * 8.5 - 4.2;
                
                const radius = 0.55;
                const x = Math.cos(angle) * radius * scale;
                const z = Math.sin(angle) * radius * scale;
                
                positions[i3] = x;
                positions[i3 + 1] = y * scale;
                positions[i3 + 2] = z;
                
                // Color metálico plateado
                const color = new THREE.Color(COLORS.lightGray);
                color.lerp(new THREE.Color(COLORS.white), Math.random() * 0.3);
                
                colors[i3] = color.r;
                colors[i3 + 1] = color.g;
                colors[i3 + 2] = color.b;
                
                sizes[i] = 0.025 + Math.random() * 0.015;
            }
            
            supportGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            supportGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            supportGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
            
            const supportMaterial = new THREE.PointsMaterial({
                size: 0.03,
                vertexColors: true,
                transparent: true,
                opacity: 0.8
            });
            
            const supports = new THREE.Points(supportGeometry, supportMaterial);
            bulbGroup.add(supports);
            
            // Conexiones superiores e inferiores
            createSupportConnections();
        }
        
        function createSupportConnections() {
            // Estructura superior e inferior que conecta los soportes
            const connectionGeometry = new THREE.BufferGeometry();
            const connectionCount = 2700; // Más partículas
            const positions = new Float32Array(connectionCount * 3);
            const colors = new Float32Array(connectionCount * 3);
            const sizes = new Float32Array(connectionCount);
            
            const scale = 0.7; // Más pequeño
            
            for (let i = 0; i < connectionCount; i++) {
                const i3 = i * 3;
                const isTop = i < connectionCount / 2;
                const angle = (i % (connectionCount / 2)) / (connectionCount / 2) * Math.PI * 2;
                
                const y = isTop ? 4.2 : -4.2;
                const radiusVariation = Math.random() * 0.3;
                const radius = 0.55 + radiusVariation;
                
                const x = Math.cos(angle) * radius * scale;
                const z = Math.sin(angle) * radius * scale;
                
                positions[i3] = x;
                positions[i3 + 1] = y * scale;
                positions[i3 + 2] = z;
                
                const color = new THREE.Color(COLORS.gold);
                color.lerp(new THREE.Color(COLORS.lightGray), Math.random() * 0.4);
                
                colors[i3] = color.r;
                colors[i3 + 1] = color.g;
                colors[i3 + 2] = color.b;
                
                sizes[i] = 0.04 + Math.random() * 0.03;
            }
            
            connectionGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            connectionGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            connectionGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
            
            const connectionMaterial = new THREE.PointsMaterial({
                size: 0.05,
                vertexColors: true,
                transparent: true,
                opacity: 0.9
            });
            
            const connections = new THREE.Points(connectionGeometry, connectionMaterial);
            bulbGroup.add(connections);
        }
        
        function createMetalBase() {
            // Base metálica dorada (rosca E26/E27)
            const baseGeometry = new THREE.BufferGeometry();
            const baseCount = 18000; // Más partículas para la base
            const positions = new Float32Array(baseCount * 3);
            const colors = new Float32Array(baseCount * 3);
            const sizes = new Float32Array(baseCount);
            
            const scale = 0.7; // Más pequeño
            
            for (let i = 0; i < baseCount; i++) {
                const i3 = i * 3;
                const angle = Math.random() * Math.PI * 2;
                const segment = Math.random();
                
                let radius, y;
                
                if (segment < 0.1) {
                    // Transición superior
                    const transHeight = Math.random() * 0.4;
                    y = -5.8 - transHeight;
                    radius = 1.1 + transHeight * 0.15;
                } else if (segment < 0.75) {
                    // Rosca principal
                    const threadHeight = Math.random() * 2.2;
                    y = -6.2 - threadHeight;
                    const threadPattern = Math.sin(threadHeight * Math.PI * 6);
                    radius = 1.25 + threadPattern * 0.08;
                } else if (segment < 0.9) {
                    // Anillo inferior
                    const ringHeight = Math.random() * 0.25;
                    y = -8.4 - ringHeight;
                    radius = 1.2 - ringHeight * 0.15;
                } else {
                    // Contacto inferior
                    y = -8.65 + Math.random() * 0.1;
                    radius = Math.random() * 1.0;
                }
                
                const x = Math.cos(angle) * radius * scale;
                const z = Math.sin(angle) * radius * scale;
                
                positions[i3] = x;
                positions[i3 + 1] = y * scale;
                positions[i3 + 2] = z;
                
                // Colores dorados y metálicos
                const rand = Math.random();
                let color;
                
                if (rand > 0.7) {
                    color = new THREE.Color(COLORS.gold);
                } else if (rand > 0.4) {
                    color = new THREE.Color(0xb8860b); // Oro oscuro
                } else if (rand > 0.2) {
                    color = new THREE.Color(COLORS.lightGray);
                } else {
                    color = new THREE.Color(COLORS.darkBlue);
                    color.lerp(new THREE.Color(COLORS.gold), 0.3);
                }
                
                colors[i3] = color.r;
                colors[i3 + 1] = color.g;
                colors[i3 + 2] = color.b;
                
                sizes[i] = Math.random() * 0.03 + 0.015;
            }
            
            baseGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            baseGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            baseGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
            
            const baseMaterial = new THREE.PointsMaterial({
                size: 0.025,
                vertexColors: true,
                transparent: true,
                opacity: 0.9
            });
            
            const base = new THREE.Points(baseGeometry, baseMaterial);
            bulbGroup.add(base);
        }
        
        function createInnerGlow() {
            // Brillo cálido interno
            const glowGeometry = new THREE.BufferGeometry();
            const glowCount = 9000; // Más partículas de brillo
            const positions = new Float32Array(glowCount * 3);
            const colors = new Float32Array(glowCount * 3);
            const sizes = new Float32Array(glowCount);
            
            const scale = 0.7; // Más pequeño
            
            for (let i = 0; i < glowCount; i++) {
                const i3 = i * 3;
                
                const angle = Math.random() * Math.PI * 2;
                const height = Math.random();
                const radius = Math.random() * 1.3;
                
                const x = Math.cos(angle) * radius * scale;
                const y = (height * 8 - 4) * scale;
                const z = Math.sin(angle) * radius * scale;
                
                positions[i3] = x;
                positions[i3 + 1] = y;
                positions[i3 + 2] = z;
                
                // Brillo cálido
                const color = new THREE.Color(COLORS.warmOrange);
                color.lerp(new THREE.Color(COLORS.white), Math.random() * 0.5);
                
                colors[i3] = color.r;
                colors[i3 + 1] = color.g;
                colors[i3 + 2] = color.b;
                
                sizes[i] = Math.random() * 0.25 + 0.08;
            }
            
            glowGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            glowGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            glowGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
            
            const glowMaterial = new THREE.PointsMaterial({
                size: 0.2,
                vertexColors: true,
                transparent: true,
                opacity: 0.15, // Más visible
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });
            
            const glow = new THREE.Points(glowGeometry, glowMaterial);
            bulbGroup.add(glow);
        }
        
        function animate() {
            requestAnimationFrame(animate);

            const time = Date.now() * 0.001;

            if (bulbGroup) {
                // Rotación automática continua
                autoRotation += 0.005;
                bulbGroup.rotation.y = autoRotation;

                // Interactividad con mouse - inclina el eje
                bulbGroup.rotation.x += (mouseY * 0.5 - bulbGroup.rotation.x) * 0.05;
                bulbGroup.rotation.z += (mouseX * 0.3 - bulbGroup.rotation.z) * 0.05;
            }

            // Animación de pulsación del filamento
            if (bulbGroup) {
                const filament = bulbGroup.getObjectByName('filament');
                if (filament) {
                    const sizes = filament.geometry.attributes.size.array;
                    for (let i = 0; i < sizes.length; i++) {
                        const baseSize = 0.06;
                        sizes[i] = baseSize + Math.sin(time * 3 + i * 0.05) * 0.012;
                    }
                    filament.geometry.attributes.size.needsUpdate = true;
                }
            }

            renderer.render(scene, camera);
        }
        
        function onMouseMove(event) {
            if (!container) return;
            const rect = container.getBoundingClientRect();
            mouseX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            mouseY = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        }

        function onTouchMove(event) {
            if (!container || event.touches.length === 0) return;
            const touch = event.touches[0];
            const rect = container.getBoundingClientRect();
            mouseX = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
            mouseY = -((touch.clientY - rect.top) / rect.height) * 2 + 1;
        }

        function onWindowResize() {
            if (!container) return;
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        }
        
        // Inicializar
        init();
