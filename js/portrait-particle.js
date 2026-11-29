
/* ==========================================
   NASIA SECRET WORLD
   FRIEND PORTRAIT PARTICLE EXPERIENCE
   VERSION 01 — MONOCHROME DOT REVEAL
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // ======================================
    // 01. REQUIRED HTML ELEMENTS
    // ======================================

    const COLLECTION = document.getElementById("flower-collection");
    const PORTRAIT_SECTION = document.getElementById("portrait-experience");
    const PORTRAIT_VISUAL = document.getElementById("portrait-visual");
    const PORTRAIT_CARD = document.querySelector(".portrait-card");
    const BACK_BUTTON = document.getElementById("back-to-collection");

    const IMAGE_PATH = "../assets/images/portrait-source-upscaled-3x.png";

    if (!PORTRAIT_SECTION || !PORTRAIT_VISUAL || !PORTRAIT_CARD) {
        console.warn(
            "Portrait Particle: Required HTML elements are missing. " +
            "Add the portrait section and .portrait-card before enabling this script."
        );
        return;
    }

    // ======================================
    // 02. CONFIGURATION
    // ======================================

    const CONFIG = {
        sampleStep: 2,
        maxParticles: 28000,
        particleSizeMin: 0.65,
        particleSizeMax: 1.65,
        animationDuration: 8500,
        imageWidthRatio: 0.82,
        imageHeightRatio: 0.84,
        backgroundParticleCount: 170,
        shimmerAmount: 0.22
    };

    // ======================================
    // 03. STATE
    // ======================================

    let canvas = null;
    let ctx = null;
    let sourceImage = null;
    let particles = [];
    let ambientParticles = [];

    let animationFrame = null;
    let startTime = 0;
    let isRunning = false;
    let isOpen = false;
    let requestVersion = 0;

    let canvasWidth = 0;
    let canvasHeight = 0;
    let pixelRatio = 1;

    // ======================================
    // 04. CREATE CANVAS
    // ======================================

    function createCanvas() {
        if (canvas && canvas.isConnected) return;

        canvas = document.createElement("canvas");
        canvas.className = "portrait-particle-canvas";
        canvas.setAttribute("aria-hidden", "true");

        ctx = canvas.getContext("2d", { alpha: true });

        if (!ctx) {
            console.error("Portrait Particle: Canvas 2D is not supported.");
            return;
        }

        PORTRAIT_VISUAL.appendChild(canvas);
        resizeCanvas();
    }

    // ======================================
    // 05. RESIZE CANVAS
    // ======================================

    function resizeCanvas() {
        if (!canvas || !ctx) return;

        const bounds = PORTRAIT_VISUAL.getBoundingClientRect();

        canvasWidth = Math.max(1, bounds.width);
        canvasHeight = Math.max(1, bounds.height);
        pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.round(canvasWidth * pixelRatio);
        canvas.height = Math.round(canvasHeight * pixelRatio);

        canvas.style.width = `${canvasWidth}px`;
        canvas.style.height = `${canvasHeight}px`;

        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    // ======================================
    // 06. LOAD ORIGINAL PORTRAIT
    // ======================================

    function loadPortraitImage() {
        if (sourceImage && sourceImage.complete && sourceImage.naturalWidth) {
            return Promise.resolve(sourceImage);
        }

        return new Promise((resolve, reject) => {
            const image = new Image();

            image.onload = () => {
                sourceImage = image;
                resolve(image);
            };

            image.onerror = () => {
                reject(new Error(`Could not load portrait image: ${IMAGE_PATH}`));
            };

            image.src = IMAGE_PATH;
        });
    }

    // ======================================
    // 07. CREATE PARTICLES FROM IMAGE PIXELS
    // ======================================

    function createParticles() {
        if (!sourceImage || !sourceImage.naturalWidth) return;

        resizeCanvas();

        const offscreen = document.createElement("canvas");
        const offCtx = offscreen.getContext("2d", {
            willReadFrequently: true
        });

        if (!offCtx) return;

        const scale = Math.min(
            (canvasWidth * CONFIG.imageWidthRatio) / sourceImage.naturalWidth,
            (canvasHeight * CONFIG.imageHeightRatio) / sourceImage.naturalHeight
        );

        const drawWidth = Math.max(1, Math.round(sourceImage.naturalWidth * scale));
        const drawHeight = Math.max(1, Math.round(sourceImage.naturalHeight * scale));

        offscreen.width = drawWidth;
        offscreen.height = drawHeight;

        offCtx.drawImage(sourceImage, 0, 0, drawWidth, drawHeight);

        const imageData = offCtx.getImageData(0, 0, drawWidth, drawHeight);
        const pixels = imageData.data;

        const offsetX = (canvasWidth - drawWidth) / 2;
        const offsetY = (canvasHeight - drawHeight) / 2;

        const generated = [];

        for (let y = 0; y < drawHeight; y += CONFIG.sampleStep) {
            for (let x = 0; x < drawWidth; x += CONFIG.sampleStep) {
                const index = (y * drawWidth + x) * 4;

                const red = pixels[index];
                const green = pixels[index + 1];
                const blue = pixels[index + 2];
                const alpha = pixels[index + 3];

                if (alpha < 24) continue;

                const luminance = (
                    0.2126 * red +
                    0.7152 * green +
                    0.0722 * blue
                );

                const shade = Math.round(
                    Math.max(150, Math.min(255, 105 + luminance * 0.62))
                );

                generated.push({
                    targetX: offsetX + x,
                    targetY: offsetY + y,
                    shade,
                    alpha: alpha / 255,
                    size: CONFIG.particleSizeMin +
                        Math.random() * (
                            CONFIG.particleSizeMax - CONFIG.particleSizeMin
                        ),
                    startX: Math.random() * canvasWidth,
                    startY: Math.random() * canvasHeight,
                    phase: Math.random() * Math.PI * 2,
                    drift: 0.4 + Math.random() * 1.2
                });
            }
        }

        if (generated.length > CONFIG.maxParticles) {
            const stride = Math.ceil(generated.length / CONFIG.maxParticles);
            particles = generated.filter((_, index) => index % stride === 0);
        } else {
            particles = generated;
        }

        createAmbientParticles();
    }

    // ======================================
    // 08. AMBIENT BACKGROUND DOTS
    // ======================================

    function createAmbientParticles() {
        ambientParticles = [];

        for (let i = 0; i < CONFIG.backgroundParticleCount; i++) {
            ambientParticles.push({
                x: Math.random() * canvasWidth,
                y: Math.random() * canvasHeight,
                size: 0.35 + Math.random() * 0.9,
                alpha: 0.08 + Math.random() * 0.24,
                phase: Math.random() * Math.PI * 2
            });
        }
    }

    function drawAmbientParticles(time) {
        ambientParticles.forEach((dot) => {
            const pulse = (
                Math.sin(time * 0.0015 + dot.phase) + 1
            ) / 2;

            ctx.beginPath();
            ctx.fillStyle = `rgba(220, 225, 235, ${dot.alpha * pulse})`;
            ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // ======================================
    // 09. DRAW PARTICLE PORTRAIT
    // ======================================

    function drawPortrait(progress, timestamp) {
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        drawAmbientParticles(timestamp);

        const easedProgress = 1 - Math.pow(1 - progress, 3);

        particles.forEach((particle) => {
            const x = particle.startX +
                (particle.targetX - particle.startX) * easedProgress;
            const y = particle.startY +
                (particle.targetY - particle.startY) * easedProgress;

            const shimmer = 1 +
                Math.sin(timestamp * 0.002 + particle.phase) *
                CONFIG.shimmerAmount;

            const size = particle.size * (
                progress >= 1 ? shimmer : 1
            );

            const opacity = particle.alpha * (
                progress >= 1 ? 0.82 + shimmer * 0.12 : 0.94
            );

            ctx.beginPath();
            ctx.fillStyle = `rgba(${particle.shade}, ${particle.shade}, ${particle.shade}, ${opacity})`;
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // ======================================
    // 10. ANIMATION LOOP
    // ======================================

    function animate(timestamp) {
        if (!isRunning || !canvas || !canvas.isConnected) return;

        if (!startTime) startTime = timestamp;

        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / CONFIG.animationDuration, 1);

        drawPortrait(progress, timestamp);

        animationFrame = requestAnimationFrame(animate);
    }

    // ======================================
    // 11. OPEN PORTRAIT EXPERIENCE
    // ======================================

    async function openPortraitExperience() {
        if (isOpen) return;

        isOpen = true;
        isRunning = false;
        requestVersion++;

        const thisRequest = requestVersion;

        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }

        if (COLLECTION) COLLECTION.hidden = true;

        const flowerExperience = document.getElementById("flower-experience");
        if (flowerExperience) flowerExperience.hidden = true;

        PORTRAIT_SECTION.hidden = false;
        PORTRAIT_SECTION.classList.add("is-portrait-active");

        createCanvas();

        try {
            await loadPortraitImage();

            if (thisRequest !== requestVersion || !isOpen) return;

            createParticles();

            isRunning = true;
            startTime = 0;
            animationFrame = requestAnimationFrame(animate);

        } catch (error) {
            console.error("Portrait Particle Engine:", error);
            PORTRAIT_VISUAL.textContent =
                "The portrait image could not be loaded. Please check the image filename and path.";
        }
    }

    // ======================================
    // 12. CLOSE PORTRAIT EXPERIENCE
    // ======================================

    function closePortraitExperience() {
        isOpen = false;
        isRunning = false;
        requestVersion++;

        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }

        if (ctx && canvas && canvas.isConnected) {
            ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        }

        particles = [];
        ambientParticles = [];
        startTime = 0;

        PORTRAIT_SECTION.hidden = true;
        PORTRAIT_SECTION.classList.remove("is-portrait-active");

        if (COLLECTION) COLLECTION.hidden = false;
    }

    // ======================================
    // 13. EVENTS
    // ======================================

    PORTRAIT_CARD.addEventListener("click", openPortraitExperience);

    if (BACK_BUTTON) {
        BACK_BUTTON.addEventListener("click", closePortraitExperience);
    }

    window.addEventListener("resize", () => {
        if (!isOpen || !sourceImage) return;

        resizeCanvas();
        createParticles();

        if (isRunning) {
            drawPortrait(1, performance.now());
        }
    });

    console.log("NASIA SECRET WORLD: Portrait Particle Engine ready.");
});
