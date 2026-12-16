
import * as THREE from "three";

document.addEventListener("DOMContentLoaded", () => {

    // SCROLL ANIMATIONS
    const animatedElements = document.querySelectorAll(
        ".info-card, .story-section, .achievements, .quote"
    );

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12
        });

        animatedElements.forEach((element) => {
            element.classList.add("reveal");
            observer.observe(element);
        });
    } else {
        animatedElements.forEach((element) => {
            element.classList.add("visible");
        });
    }


    // DISABLE RIGHT CLICK
    document.addEventListener("contextmenu", (event) => {
        event.preventDefault();
    });

    // DISABLE COPYING
    document.addEventListener("copy", (event) => {
        event.preventDefault();
    });

    document.addEventListener("cut", (event) => {
        event.preventDefault();
    });

    // DISABLE IMAGE DRAGGING
    document.addEventListener("dragstart", (event) => {
        if (event.target.tagName === "IMG") {
            event.preventDefault();
        }
    });


    // INFORMATION PANELS
    const panelOverlay = document.getElementById("panelOverlay");
    const panelClose = document.getElementById("panelClose");

    const panelTitle = document.getElementById("panelTitle");
    const panelDescription = document.getElementById("panelDescription");
    const panelIcon = document.getElementById("panelIcon");

    const panelData = {
        born: {
            title: "Date of Birth",
            icon: "fa-calendar-days",
            description: "Wilfredo León was born on 31 July 1993 in Santiago de Cuba, Cuba. He discovered his passion for volleyball at a young age and quickly became a talented player."
        },

        birthplace: {
            title: "Birthplace",
            icon: "fa-earth-americas",
            description: "Wilfredo León was born in Santiago de Cuba, a city in the southeastern part of Cuba. He began his volleyball journey there before becoming an international star."
        },

        national: {
            title: "National Team",
            icon: "fa-flag",
            description: "León first represented Cuba at international level. Since 2019, he has represented Poland in international volleyball competitions."
        },

        position: {
            title: "Playing Position",
            icon: "fa-volleyball",
            description: "Wilfredo León plays as an outside hitter. This position requires powerful attacks, strong serves, good passing and excellent teamwork."
        }
    };

    function openPanel(panelName) {
        const data = panelData[panelName];

        if (!data || !panelOverlay) return;

        panelTitle.textContent = data.title;
        panelDescription.textContent = data.description;
        panelIcon.innerHTML = `<i class="fa-solid ${data.icon}"></i>`;

        panelOverlay.classList.remove("closing");
        panelOverlay.classList.add("active");

        document.body.style.overflow = "hidden";
    }

    function closePanel() {
        if (!panelOverlay || !panelOverlay.classList.contains("active")) return;

        panelOverlay.classList.add("closing");

        setTimeout(() => {
            panelOverlay.classList.remove("active", "closing");
            document.body.style.overflow = "";
        }, 350);
    }

    document.querySelectorAll(".clickable-card").forEach((card) => {
        card.addEventListener("click", () => {
            openPanel(card.dataset.panel);
        });
    });

    panelClose?.addEventListener("click", closePanel);

    panelOverlay?.addEventListener("click", (event) => {
        if (event.target === panelOverlay) {
            closePanel();
        }
    });


    // FOOTER ABOUT PANEL
    const footerAboutBtn = document.getElementById("footerAboutBtn");
    const footerAboutOverlay = document.getElementById("footerAboutOverlay");
    const footerAboutClose = document.getElementById("footerAboutClose");

    function openFooterAbout() {
        if (!footerAboutOverlay) return;

        footerAboutOverlay.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function closeFooterAbout() {
        if (!footerAboutOverlay) return;

        footerAboutOverlay.classList.remove("active");
        document.body.style.overflow = "";
    }

    footerAboutBtn?.addEventListener("click", openFooterAbout);
    footerAboutClose?.addEventListener("click", closeFooterAbout);

    footerAboutOverlay?.addEventListener("click", (event) => {
        if (event.target === footerAboutOverlay) {
            closeFooterAbout();
        }
    });


    // INTERACTIVE 3D PLAYER
    const image = document.getElementById("playerImage");
    const overlay = document.getElementById("modelOverlay");
    const closeButton = document.getElementById("closeModel");
    const canvasContainer = document.getElementById("modelCanvas");
    const loading = document.getElementById("modelLoading");
    const tabs = document.querySelectorAll(".model-tab");

    let scene;
    let camera;
    let renderer;
    let player;

    let mode = "3d";
    let dragging = false;

    let previousX = 0;
    let previousY = 0;

    let rotationY = 0;
    let rotationX = 0;

    let targetRotationY = 0;
    let targetRotationX = 0;

    let zoom = 7;

    let viewerInitialized = false;
    let animationFrame = null;

    if (image && overlay && closeButton && canvasContainer) {

        image.addEventListener("click", openViewer);
        closeButton.addEventListener("click", closeViewer);

        overlay.addEventListener("click", (event) => {
            if (event.target === overlay) {
                closeViewer();
            }
        });

        function openViewer() {
            overlay.classList.add("active");
            document.body.style.overflow = "hidden";

            if (!viewerInitialized) {
                setTimeout(initViewer, 200);
            } else {
                resizeViewer();
            }
        }

        function closeViewer() {
            overlay.classList.remove("active");
            document.body.style.overflow = "";
        }

        function initViewer() {
            if (viewerInitialized) return;

            const width = canvasContainer.clientWidth;
            const height = canvasContainer.clientHeight;

            if (!width || !height) return;

            scene = new THREE.Scene();

            camera = new THREE.PerspectiveCamera(
                45,
                width / height,
                0.1,
                100
            );

            camera.position.set(0, 1, zoom);
            camera.lookAt(0, 1.1, 0);

            renderer = new THREE.WebGLRenderer({
                antialias: true,
                alpha: true
            });

            renderer.setPixelRatio(
                Math.min(window.devicePixelRatio, 2)
            );

            renderer.setSize(width, height);
            renderer.setClearColor(0x000000, 0);

            canvasContainer.appendChild(renderer.domElement);

            scene.add(new THREE.AmbientLight(0xffffff, 1.5));

            const mainLight = new THREE.DirectionalLight(
                0x55d9ff,
                2
            );

            mainLight.position.set(4, 6, 5);
            scene.add(mainLight);

            const floorLight = new THREE.PointLight(
                0x1683ff,
                30
            );

            floorLight.position.set(-3, -2, 3);
            scene.add(floorLight);

            player = createPlayer();
            scene.add(player);

            loading?.classList.add("hidden");

            renderer.domElement.addEventListener(
                "pointerdown",
                startDrag
            );

            renderer.domElement.addEventListener(
                "pointermove",
                moveDrag
            );

            renderer.domElement.addEventListener(
                "pointerup",
                stopDrag
            );

            renderer.domElement.addEventListener(
                "pointercancel",
                stopDrag
            );

            renderer.domElement.addEventListener(
                "wheel",
                zoomCamera,
                { passive: false }
            );

            window.addEventListener("resize", resizeViewer);

            viewerInitialized = true;
            animate();
        }

        function createPlayer() {
            const group = new THREE.Group();

            const skin = new THREE.MeshStandardMaterial({
                color: 0xb87955,
                roughness: 0.75
            });

            const shirt = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                roughness: 0.65
            });

            const shorts = new THREE.MeshStandardMaterial({
                color: 0x111c35
            });

            const shoes = new THREE.MeshStandardMaterial({
                color: 0x55d9ff
            });

            const hair = new THREE.MeshStandardMaterial({
                color: 0x171717
            });

            const ballMaterial = new THREE.MeshStandardMaterial({
                color: 0xffa52f,
                roughness: 0.5
            });

            function part(geometry, material, x, y, z) {
                const mesh = new THREE.Mesh(geometry, material);

                mesh.position.set(x, y, z);
                group.add(mesh);

                return mesh;
            }

            // HEAD
            part(
                new THREE.SphereGeometry(0.3, 32, 24),
                skin,
                0, 2.35, 0
            );

            // HAIR
            part(
                new THREE.SphereGeometry(
                    0.305, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2
                ),
                hair,
                0, 2.42, 0
            );

            // BODY
            part(
                new THREE.CylinderGeometry(0.35, 0.43, 0.95, 24),
                shirt,
                0, 1.55, 0
            );

            // SHORTS
            part(
                new THREE.BoxGeometry(0.78, 0.42, 0.4),
                shorts,
                0, 0.88, 0
            );

            // ARMS
            const armGeometry = new THREE.CapsuleGeometry(
                0.12, 0.65, 5, 12
            );

            const leftArm = part(
                armGeometry, skin, -0.53, 1.65, 0
            );

            leftArm.rotation.z = 0.55;

            const rightArm = part(
                armGeometry, skin, 0.53, 1.65, 0
            );

            rightArm.rotation.z = -0.55;

            // LEGS
            const legGeometry = new THREE.CapsuleGeometry(
                0.13, 0.75, 5, 12
            );

            const leftLeg = part(
                legGeometry, skin, -0.21, 0.25, 0
            );

            leftLeg.rotation.z = 0.05;

            const rightLeg = part(
                legGeometry, skin, 0.21, 0.25, 0
            );

            rightLeg.rotation.z = -0.05;

            // SHOES
            part(
                new THREE.BoxGeometry(0.35, 0.16, 0.5),
                shoes,
                -0.21, -0.22, 0.08
            );

            part(
                new THREE.BoxGeometry(0.35, 0.16, 0.5),
                shoes,
                0.21, -0.22, 0.08
            );

            // VOLLEYBALL
            part(
                new THREE.SphereGeometry(0.25, 32, 32),
                ballMaterial,
                0.8, 2.35, 0
            );

            return group;
        }

        function animate() {
            animationFrame = requestAnimationFrame(animate);

            if (!dragging) {
                targetRotationY += 0.004;
            }

            rotationY += (targetRotationY - rotationY) * 0.08;
            rotationX += (targetRotationX - rotationX) * 0.08;

            player.rotation.y = rotationY;
            player.rotation.x = mode === "3d" ? rotationX : 0;

            camera.position.z += (zoom - camera.position.z) * 0.1;

            renderer.render(scene, camera);
        }

        function startDrag(event) {
            dragging = true;

            previousX = event.clientX;
            previousY = event.clientY;

            renderer.domElement.setPointerCapture(event.pointerId);
        }

        function moveDrag(event) {
            if (!dragging) return;

            const dx = event.clientX - previousX;
            const dy = event.clientY - previousY;

            targetRotationY += dx * 0.01;

            if (mode === "3d") {
                targetRotationX += dy * 0.006;

                targetRotationX = THREE.MathUtils.clamp(
                    targetRotationX,
                    -0.7,
                    0.7
                );
            }

            previousX = event.clientX;
            previousY = event.clientY;
        }

        function stopDrag() {
            dragging = false;
        }

        function zoomCamera(event) {
            event.preventDefault();

            zoom += event.deltaY * 0.005;

            zoom = THREE.MathUtils.clamp(
                zoom,
                4,
                11
            );
        }

        // 3D / 2D TABS
        tabs.forEach((tab) => {
            tab.addEventListener("click", () => {
                tabs.forEach((item) => {
                    item.classList.remove("active");
                });

                tab.classList.add("active");

                mode = tab.dataset.mode;

                if (mode === "2d") {
                    targetRotationX = 0;
                }
            });
        });

        function resizeViewer() {
            if (!renderer || !camera) return;

            const width = canvasContainer.clientWidth;
            const height = canvasContainer.clientHeight;

            if (!width || !height) return;

            camera.aspect = width / height;
            camera.updateProjectionMatrix();

            renderer.setSize(width, height);
        }
    }


    // FOOTER EXIT BUTTON
    const footerExitBtn = document.getElementById("footerExitBtn");

    footerExitBtn?.addEventListener("click", () => {
        window.location.href = "about:blank";
    });


    // GLOBAL ESCAPE KEY
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closePanel();
            closeFooterAbout();

            if (overlay?.classList.contains("active")) {
                closeViewer();
            }
        }
    });

});
