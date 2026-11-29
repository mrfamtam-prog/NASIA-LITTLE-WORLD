
/* ==========================================
   NASIA SECRET WORLD
   TULIP PARTICLE EXPERIENCE
   FULL IMAGE PARTICLE FIX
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
        particleSize: 1.5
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
    let requestVersion = 0;

    let image = new Image();


    // ======================================
    // 04. CANVAS CREATION
    // ======================================

    function createCanvas() {

        if (canvas && canvas.isConnected) return;

        canvas = document.createElement("canvas");
        canvas.className = "tulip-particle-canvas";

        ctx = canvas.getContext("2d");

        VISUAL.appendChild(canvas);

        resizeCanvas();
    }


    // ======================================
    // 05. CANVAS RESIZE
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
    // 06. FULL IMAGE PARTICLE GENERATION
    // ======================================

    function createParticles() {

        if (!image.complete || !image.naturalWidth) return;

        const width = VISUAL.clientWidth;
        const height = VISUAL.clientHeight;

        if (!width || !height) return;

        const offscreen = document.createElement("canvas");

        offscreen.width = image.naturalWidth;
        offscreen.height = image.naturalHeight;

        const offCtx = offscreen.getContext("2d", {
            willReadFrequently: true
        });

        offCtx.drawImage(image, 0, 0);

        const imageData = offCtx.getImageData(
            0,
            0,
            offscreen.width,
            offscreen.height
        );

        const data = imageData.data;

        // First pass: scan the complete image.
        // Count all visible flower pixels.

        let visiblePixelCount = 0;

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

                const alpha = data[index + 3];

                if (alpha >= 100) {
                    visiblePixelCount++;
                }
            }
        }

        if (!visiblePixelCount) {
            console.error("Tulip image has no visible pixels.");
            return;
        }

        // Automatically adjust sampling distance.
        // This distributes particles across the entire image.

        const densityRatio = Math.sqrt(
            visiblePixelCount / CONFIG.maxParticles
        );

        const adaptiveStep = Math.max(
            CONFIG.sampleStep,
            Math.ceil(CONFIG.sampleStep * densityRatio)
        );

        // Fit the complete image inside the visual area.

        const scale = Math.min(
            (width * 0.88) / image.naturalWidth,
            (height * 0.90) / image.naturalHeight
        );

        const renderedWidth = image.naturalWidth * scale;
        const renderedHeight = image.naturalHeight * scale;

        const offsetX = (width - renderedWidth) / 2;
        const offsetY = (height - renderedHeight) / 2;

        const newParticles = [];

        // Second pass: generate particles throughout the image.
        // No early break at the top or middle of the flower.

        for (
            let y = 0;
            y < image.naturalHeight;
            y += adaptiveStep
        ) {

            for (
                let x = 0;
                x < image.naturalWidth;
                x += adaptiveStep
            ) {

                const index = (
                    y * image.naturalWidth + x
                ) * 4;

                const r = data[index];
                const g = data[index + 1];
                const b = data[index + 2];
                const a = data[index + 3];

                // Ignore transparent background pixels.
                if (a < 100) continue;

                const targetX = offsetX + x * scale;
                const targetY = offsetY + y * scale;

                newParticles.push({

                    x: Math.random() * width,
                    y: Math.random() * height,

                    targetX,
                    targetY,

                    color: `rgba(${r}, ${g}, ${b}, ${a / 255})`,

                    size: CONFIG.particleSize *
                        (0.65 + Math.random() * 0.65),

                    delay: Math.random() * 0.35

                });
            }
        }

        particles = newParticles;

        console.log(
            "Tulip particles generated:",
            particles.length
        );
    }


    // ======================================
    // 07. PARTICLE ANIMATION
    // ======================================

    function animate(timestamp) {

        if (!isRunning || !ctx || !canvas) return;

        if (!startTime) startTime = timestamp;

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

            const eased = localProgress * localProgress *
                (3 - 2 * localProgress);

            const currentX = particle.x +
                (particle.targetX - particle.x) * eased;

            const currentY = particle.y +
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

            animationFrame = null;
        }
    }


    // ======================================
    // 08. FINAL PARTICLE DISPLAY
    // ======================================

    function drawFinalParticles() {

        if (!ctx || !canvas) return;

        ctx.clearRect(
            0,
            0,
            VISUAL.clientWidth,
            VISUAL.clientHeight
        );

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
    // 09. START TULIP EXPERIENCE
    // ======================================

    function startTulipExperience() {

        stopAnimation();

        const thisRequest = requestVersion;

        currentFlower = "tulip";
        isRunning = true;

        EXPERIENCE.classList.add("is-dark-experience");

        if (FLOWER_ASSET) {
            FLOWER_ASSET.hidden = true;
        }

        createCanvas();

        image = new Image();

        image.onload = () => {

            if (
                thisRequest !== requestVersion ||
                currentFlower !== "tulip" ||
                !isRunning ||
                EXPERIENCE.hidden ||
                !canvas ||
                !canvas.isConnected
            ) {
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

                drawFinalParticles();
                return;
            }

            animationFrame = requestAnimationFrame(animate);
        };

        image.onerror = () => {

            if (thisRequest !== requestVersion) return;

            console.error(
                "Tulip image could not be loaded:",
                IMAGE_PATH
            );
        };

        image.src = IMAGE_PATH;
    }


    // ======================================
    // 10. STOP ANIMATION
    // ======================================

    function stopAnimation() {

        requestVersion++;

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
    // 11. FLOWER OPEN EVENT
    // ======================================

    document.addEventListener(
        "flowerExperienceOpened",
        (event) => {

            const flowerName = event.detail?.flower;

            if (flowerName === "tulip") {

                startTulipExperience();

            } else {

                stopAnimation();

                currentFlower = flowerName || null;
            }
        }
    );


    // ======================================
    // 12. RETURN TO FLOWER COLLECTION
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
    // 13. WINDOW RESIZE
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
    // 14. SYSTEM READY
    // ======================================

    console.log("Tulip Particle Engine ready.");

});
