
/* ==========================================
   NASIA SECRET WORLD
   TULIP PARTICLE EXPERIENCE
   SOFT BOTANICAL ILLUSTRATION
   EVENT CONFLICT FIX
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // 01. ELEMENTS
    // ======================================

    const EXPERIENCE = document.getElementById("flower-experience");
    const VISUAL = document.getElementById("flower-visual");
    const FLOWER_ASSET = document.getElementById("flower-asset");

    if (!EXPERIENCE || !VISUAL) return;


    // ======================================
    // 02. CONFIGURATION
    // ======================================

    const IMAGE_PATH = "../assets/images/tulip-plant.png";

    const CONFIG = {
        maxParticles: 4500,
        sampleStep: 3,
        animationDuration: 6500,
        particleSize: 1.5,
        backgroundThreshold: 32
    };


    // ======================================
    // 03. STATE
    // ======================================

    let canvas = null;
    let ctx = null;

    let particles = [];

    let animationFrame = null;
    let startTime = 0;

    let currentFlower = null;
    let isRunning = false;

    let image = new Image();


    // ======================================
    // 04. CANVAS CREATION
    // ======================================

    function createCanvas() {

        if (canvas && canvas.isConnected) {
            return;
        }

        canvas = document.createElement("canvas");
        canvas.className = "tulip-particle-canvas";

        ctx = canvas.getContext("2d", {
            alpha: true
        });

        VISUAL.appendChild(canvas);

        resizeCanvas();
    }


    // ======================================
    // 05. CANVAS SIZE
    // ======================================

    function resizeCanvas() {

        if (!canvas || !ctx) return;

        const rect = VISUAL.getBoundingClientRect();

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        canvas.width = Math.max(1, rect.width * dpr);
        canvas.height = Math.max(1, rect.height * dpr);

        canvas.style.width = rect.width + "px";
        canvas.style.height = rect.height + "px";

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (image.complete && image.naturalWidth) {
            createParticles();
        }
    }


    // ======================================
    // 06. BACKGROUND COLOR DETECTION
    // ======================================

    function isFlowerPixel(r, g, b, a, bg) {

        if (a < 100) return false;

        const distance = Math.sqrt(
            Math.pow(r - bg.r, 2) +
            Math.pow(g - bg.g, 2) +
            Math.pow(b - bg.b, 2)
        );

        return distance > CONFIG.backgroundThreshold;
    }


    // ======================================
    // 07. PARTICLE GENERATION
    // ======================================

    function createParticles() {

        if (!image.complete || !image.naturalWidth) return;
        if (!canvas || !ctx) return;

        const width = VISUAL.clientWidth;
        const height = VISUAL.clientHeight;

        if (!width || !height) return;

        const offscreen = document.createElement("canvas");

        const offCtx = offscreen.getContext("2d", {
            willReadFrequently: true
        });

        offscreen.width = image.naturalWidth;
        offscreen.height = image.naturalHeight;

        offCtx.drawImage(image, 0, 0);

        const imageData = offCtx.getImageData(
            0,
            0,
            offscreen.width,
            offscreen.height
        );

        const data = imageData.data;

        // Original image background color
        const bg = {
            r: data[0],
            g: data[1],
            b: data[2]
        };

        // Fit image inside the animation area
        const scale = Math.min(
            (width * 0.88) / image.naturalWidth,
            (height * 0.90) / image.naturalHeight
        );

        const renderedWidth = image.naturalWidth * scale;
        const renderedHeight = image.naturalHeight * scale;

        const offsetX = (width - renderedWidth) / 2;
        const offsetY = (height - renderedHeight) / 2;

        const newParticles = [];

        for (
            let y = 0;
            y < image.naturalHeight;
            y += CONFIG.sampleStep
        ) {

            for (
                let x = 0;
                x < image.naturalWidth;
                x += CONFIG.sampleStep
            ) {

                const index = (
                    y * image.naturalWidth + x
                ) * 4;

                const r = data[index];
                const g = data[index + 1];
                const b = data[index + 2];
                const a = data[index + 3];

                if (!isFlowerPixel(r, g, b, a, bg)) {
                    continue;
                }

                if (newParticles.length >= CONFIG.maxParticles) {
                    break;
                }

                const targetX = offsetX + x * scale;
                const targetY = offsetY + y * scale;

                newParticles.push({

                    x: Math.random() * width,
                    y: Math.random() * height,

                    targetX,
                    targetY,

                    color: `rgba(${r}, ${g}, ${b}, ${a / 255})`,

                    size: CONFIG.particleSize * (
                        0.65 + Math.random() * 0.65
                    ),

                    delay: Math.random() * 0.35

                });
            }

            if (newParticles.length >= CONFIG.maxParticles) {
                break;
            }
        }

        particles = newParticles;
    }


    // ======================================
    // 08. PARTICLE ANIMATION
    // ======================================

    function animate(timestamp) {

        if (!isRunning || !ctx || !canvas) return;

        if (!startTime) {
            startTime = timestamp;
        }

        const elapsed = timestamp - startTime;

        const progress = Math.min(
            elapsed / CONFIG.animationDuration,
            1
        );

        const width = VISUAL.clientWidth;
        const height = VISUAL.clientHeight;

        ctx.clearRect(0, 0, width, height);

        particles.forEach((particle) => {

            const localProgress = Math.max(
                0,
                Math.min(
                    1,
                    (progress - particle.delay * 0.45) / 0.75
                )
            );

            // Smooth movement toward final position
            const eased = localProgress * localProgress *
                (3 - 2 * localProgress);

            const currentX =
                particle.x +
                (particle.targetX - particle.x) * eased;

            const currentY =
                particle.y +
                (particle.targetY - particle.y) * eased;

            ctx.fillStyle = particle.color;

            ctx.beginPath();

            ctx.arc(
                currentX,
                currentY,
                particle.size,
                0,
                Math.PI * 2
            );

            ctx.fill();

        });

        if (progress < 1) {

            animationFrame = requestAnimationFrame(animate);

        } else {

            // Keep the completed illustration visible
            animationFrame = null;

        }
    }


    // ======================================
    // 09. START EXPERIENCE
    // ======================================

    function startTulipExperience() {

        stopAnimation();

        currentFlower = "tulip";
        isRunning = true;

        EXPERIENCE.classList.add("is-dark-experience");

        if (FLOWER_ASSET) {
            FLOWER_ASSET.hidden = true;
        }

        createCanvas();

        image = new Image();

        image.onload = () => {

            // Prevent an old image load from starting
            // after the user has selected another flower.

            if (currentFlower !== "tulip" || !isRunning) {
                return;
            }

            resizeCanvas();
            createParticles();

            startTime = 0;

            if (
                window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches
            ) {

                particles.forEach((particle) => {
                    particle.x = particle.targetX;
                    particle.y = particle.targetY;
                });

                drawFinalParticles();

                return;
            }

            animationFrame = requestAnimationFrame(animate);
        };

        image.onerror = () => {
            console.error(
                "Tulip image could not be loaded:",
                IMAGE_PATH
            );
        };

        image.src = IMAGE_PATH;
    }


    // ======================================
    // 10. FINAL PARTICLE DISPLAY
    // ======================================

    function drawFinalParticles() {

        if (!ctx || !canvas) return;

        const width = VISUAL.clientWidth;
        const height = VISUAL.clientHeight;

        ctx.clearRect(0, 0, width, height);

        particles.forEach((particle) => {

            ctx.fillStyle = particle.color;

            ctx.beginPath();

            ctx.arc(
                particle.targetX,
                particle.targetY,
                particle.size,
                0,
                Math.PI * 2
            );

            ctx.fill();

        });
    }


    // ======================================
    // 11. STOP EXPERIENCE
    // ======================================

    function stopAnimation() {

        isRunning = false;

        if (animationFrame !== null) {

            cancelAnimationFrame(animationFrame);

            animationFrame = null;
        }

        startTime = 0;
        particles = [];

        if (ctx && canvas) {

            ctx.clearRect(
                0,
                0,
                canvas.width,
                canvas.height
            );
        }
    }


    // ======================================
    // 12. FLOWER OPEN EVENT
    // ======================================

    document.addEventListener(
        "flowerExperienceOpened",
        (event) => {

            const flowerName = event.detail?.flower;

            if (flowerName === "tulip") {

                startTulipExperience();

            } else {

                // Stop Tulip only.
                // Do not change the shared flower image
                // or dark theme used by another flower.

                stopAnimation();

                currentFlower = flowerName || null;

            }
        }
    );


    // ======================================
    // 13. RETURN TO FLOWER COLLECTION
    // ======================================

    document.addEventListener(
        "flowerCollectionReturned",
        () => {

            stopAnimation();

            currentFlower = null;

            EXPERIENCE.classList.remove(
                "is-dark-experience"
            );

            if (FLOWER_ASSET) {
                FLOWER_ASSET.hidden = false;
            }
        }
    );


    // ======================================
    // 14. RESIZE EVENT
    // ======================================

    window.addEventListener("resize", () => {

        if (currentFlower !== "tulip" || !isRunning) {
            return;
        }

        resizeCanvas();

        if (animationFrame === null && particles.length) {
            drawFinalParticles();
        }
    });


    // ======================================
    // 15. SYSTEM READY
    // ======================================

    console.log(
        "NASIA SECRET WORLD: Tulip Particle Engine ready."
    );

});
