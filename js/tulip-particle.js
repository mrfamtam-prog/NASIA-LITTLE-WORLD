
/* ==========================================
   NASIA SECRET WORLD
   TULIP PARTICLE GROWTH ENGINE
   VERSION 02 — ROSE ENGINE ADAPTATION
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    // ======================================
    // 01. GET WEBSITE ELEMENTS
    // ======================================

    const EXPERIENCE = document.getElementById("flower-experience");
    const FLOWER_VISUAL = document.getElementById("flower-visual");
    const FLOWER_ASSET = document.getElementById("flower-asset");

    const TULIP_IMAGE_PATH = "../assets/images/tulip-plant.png";

    if (!EXPERIENCE || !FLOWER_VISUAL) return;

    let canvas = null;
    let ctx = null;
    let image = null;

    let particles = [];
    let sparkles = [];

    let animationFrame = null;
    let startTime = 0;

    let canvasWidth = 0;
    let canvasHeight = 0;

    let isRunning = false;
    let resizeObserver = null;
    let requestVersion = 0;

    const ANIMATION_DURATION = 8500;
    const MAX_PARTICLES = 8500;
    const SAMPLE_STEP = 4;


    // ======================================
    // 02. CREATE PARTICLE CANVAS
    // ======================================

    function createCanvas() {

        if (canvas && canvas.isConnected) return;

        canvas = document.createElement("canvas");

        canvas.className = "tulip-particle-canvas";
        canvas.setAttribute("aria-hidden", "true");

        FLOWER_VISUAL.appendChild(canvas);

        ctx = canvas.getContext("2d", {
            alpha: true
        });

        if ("ResizeObserver" in window) {

            if (resizeObserver) {
                resizeObserver.disconnect();
            }

            resizeObserver = new ResizeObserver(() => {

                if (isRunning && image && canvas.isConnected) {
                    prepareParticles();
                }

            });

            resizeObserver.observe(FLOWER_VISUAL);
        }

    }


    // ======================================
    // 03. LOAD TULIP IMAGE
    // ======================================

    function loadTulipImage() {

        return new Promise((resolve, reject) => {

            if (image && image.complete && image.naturalWidth) {
                resolve(image);
                return;
            }

            image = new Image();

            image.onload = () => resolve(image);

            image.onerror = () => {

                console.error(
                    "Tulip Particle: Could not load tulip-plant.png"
                );

                reject(new Error("Tulip image not found."));

            };

            image.src = TULIP_IMAGE_PATH;

        });

    }


    // ======================================
    // 04. RESIZE CANVAS
    // ======================================

    function resizeCanvas() {

        const bounds = FLOWER_VISUAL.getBoundingClientRect();

        const ratio = Math.min(
            window.devicePixelRatio || 1,
            1.5
        );

        canvasWidth = Math.max(1, bounds.width);
        canvasHeight = Math.max(1, bounds.height);

        canvas.width = Math.round(canvasWidth * ratio);
        canvas.height = Math.round(canvasHeight * ratio);

        canvas.style.width = canvasWidth + "px";
        canvas.style.height = canvasHeight + "px";

        ctx.setTransform(
            ratio,
            0,
            0,
            ratio,
            0,
            0
        );

    }


    // ======================================
    // 05. CREATE PARTICLES FROM TULIP IMAGE
    // ======================================

    function prepareParticles() {

        if (!image || !canvas || !ctx) return;

        resizeCanvas();

        const offscreen = document.createElement("canvas");

        const offCtx = offscreen.getContext("2d", {
            willReadFrequently: true
        });

        const maxWidth = canvasWidth * 0.88;
        const maxHeight = canvasHeight * 0.94;

        const scale = Math.min(
            maxWidth / image.naturalWidth,
            maxHeight / image.naturalHeight
        );

        const imageWidth = image.naturalWidth * scale;
        const imageHeight = image.naturalHeight * scale;

        const offsetX = (canvasWidth - imageWidth) / 2;
        const offsetY = (canvasHeight - imageHeight) / 2;

        offscreen.width = Math.ceil(imageWidth);
        offscreen.height = Math.ceil(imageHeight);

        offCtx.clearRect(
            0,
            0,
            offscreen.width,
            offscreen.height
        );

        offCtx.drawImage(
            image,
            0,
            0,
            imageWidth,
            imageHeight
        );

        const pixels = offCtx.getImageData(
            0,
            0,
            offscreen.width,
            offscreen.height
        ).data;

        particles = [];

        for (
            let y = 0;
            y < offscreen.height;
            y += SAMPLE_STEP
        ) {

            for (
                let x = 0;
                x < offscreen.width;
                x += SAMPLE_STEP
            ) {

                const index = (
                    y * offscreen.width + x
                ) * 4;

                const red = pixels[index];
                const green = pixels[index + 1];
                const blue = pixels[index + 2];
                const alpha = pixels[index + 3];

                if (alpha < 75) continue;

                const brightness = red + green + blue;

                if (brightness < 65) continue;

                particles.push({

                    x: offsetX + x,
                    y: offsetY + y,

                    color: `rgba(
                        ${red},
                        ${green},
                        ${blue},
                        ${alpha / 255}
                    )`,

                    size: 0.8 + Math.random() * 1.3,

                    driftX: (Math.random() - 0.5) * 65,
                    driftY: 35 + Math.random() * 140,

                    delay: (
                        1 - y / offscreen.height
                    ) * 0.66

                });

            }

        }

        if (particles.length > MAX_PARTICLES) {

            const stride = Math.ceil(
                particles.length / MAX_PARTICLES
            );

            particles = particles.filter(
                (_, index) => index % stride === 0
            );

        }

        createAmbientSparkles();

    }


    // ======================================
    // 06. CREATE AMBIENT SPARKLES
    // ======================================

    function createAmbientSparkles() {

        sparkles = [];

        for (let i = 0; i < 65; i++) {

            sparkles.push({

                x: Math.random() * canvasWidth,
                y: Math.random() * canvasHeight,

                size: 0.5 + Math.random() * 2,

                speed: 0.15 + Math.random() * 0.55,

                opacity: 0.2 + Math.random() * 0.65,

                phase: Math.random() * Math.PI * 2

            });

        }

    }


    // ======================================
    // 07. DRAW AMBIENT SPARKLES
    // ======================================

    function drawAmbientSparkles(time) {

        sparkles.forEach((spark) => {

            const pulse = (
                Math.sin(time * 0.002 + spark.phase) + 1
            ) / 2;

            const opacity = spark.opacity * pulse;

            ctx.beginPath();

            ctx.fillStyle = `rgba(
                255,
                211,
                120,
                ${opacity}
            )`;

            ctx.arc(
                spark.x,
                spark.y,
                spark.size,
                0,
                Math.PI * 2
            );

            ctx.fill();

            spark.y -= spark.speed;

            if (spark.y < -5) {

                spark.y = canvasHeight + 5;
                spark.x = Math.random() * canvasWidth;

            }

        });

    }


    // ======================================
    // 08. PARTICLE GROWTH ANIMATION
    // ======================================

    function animate(timestamp) {

        if (!isRunning || !canvas || !canvas.isConnected) return;

        if (!startTime) {
            startTime = timestamp;
        }

        const elapsed = timestamp - startTime;

        const progress = Math.min(
            elapsed / ANIMATION_DURATION,
            1
        );

        ctx.clearRect(
            0,
            0,
            canvasWidth,
            canvasHeight
        );

        drawAmbientSparkles(timestamp);

        particles.forEach((particle) => {

            const localProgress = Math.max(
                0,
                Math.min(
                    1,
                    (progress - particle.delay) / 0.34
                )
            );

            const eased = (
                1 - Math.pow(1 - localProgress, 3)
            );

            const startX = (
                particle.x + particle.driftX
            );

            const startY = (
                canvasHeight + particle.driftY
            );

            const currentX = (
                startX +
                (particle.x - startX) * eased
            );

            const currentY = (
                startY +
                (particle.y - startY) * eased
            );

            ctx.beginPath();

            ctx.fillStyle = particle.color;

            ctx.arc(
                currentX,
                currentY,
                particle.size,
                0,
                Math.PI * 2
            );

            ctx.fill();

        });


        // GRADUALLY REVEAL THE COMPLETE TULIP IMAGE

        if (progress > 0.82) {

            const imageOpacity = Math.min(
                1,
                (progress - 0.82) / 0.18
            );

            ctx.save();

            ctx.globalAlpha = imageOpacity * 0.96;

            const maxWidth = canvasWidth * 0.88;
            const maxHeight = canvasHeight * 0.94;

            const scale = Math.min(
                maxWidth / image.naturalWidth,
                maxHeight / image.naturalHeight
            );

            const width = image.naturalWidth * scale;
            const height = image.naturalHeight * scale;

            ctx.drawImage(
                image,
                (canvasWidth - width) / 2,
                (canvasHeight - height) / 2,
                width,
                height
            );

            ctx.restore();

        }


        if (progress < 1) {

            animationFrame = requestAnimationFrame(animate);

        } else {

            drawFinalImage();

            animationFrame = null;

        }

    }


    // ======================================
    // 09. FINAL TULIP IMAGE
    // ======================================

    function drawFinalImage() {

        if (!ctx || !image || !canvas || !canvas.isConnected) return;

        ctx.clearRect(
            0,
            0,
            canvasWidth,
            canvasHeight
        );

        const maxWidth = canvasWidth * 0.88;
        const maxHeight = canvasHeight * 0.94;

        const scale = Math.min(
            maxWidth / image.naturalWidth,
            maxHeight / image.naturalHeight
        );

        const width = image.naturalWidth * scale;
        const height = image.naturalHeight * scale;

        ctx.drawImage(
            image,
            (canvasWidth - width) / 2,
            (canvasHeight - height) / 2,
            width,
            height
        );

    }


    // ======================================
    // 10. STOP ANIMATION
    // ======================================

    function stopAnimation() {

        isRunning = false;
        startTime = 0;

        requestVersion++;

        if (animationFrame !== null) {

            cancelAnimationFrame(animationFrame);

            animationFrame = null;

        }

        if (ctx && canvas && canvas.isConnected) {

            ctx.clearRect(
                0,
                0,
                canvasWidth,
                canvasHeight
            );

        }

    }


    // ======================================
    // 11. START TULIP EXPERIENCE
    // ======================================

    async function startTulipExperience() {

        stopAnimation();

        if (!EXPERIENCE || !FLOWER_VISUAL) {
            return;
        }

        const currentRequest = requestVersion;

        EXPERIENCE.classList.add("is-dark-experience");

        if (FLOWER_ASSET) {
            FLOWER_ASSET.hidden = true;
        }

        createCanvas();

        try {

            await loadTulipImage();

            // Ignore an old image-loading request
            // if another flower has been selected.

            if (currentRequest !== requestVersion) {
                return;
            }

            if (
                EXPERIENCE.hidden ||
                !canvas ||
                !canvas.isConnected
            ) {
                return;
            }

            prepareParticles();

            isRunning = true;
            startTime = 0;

            animationFrame = requestAnimationFrame(animate);

        } catch (error) {

            console.error(
                "Tulip Particle Engine Error:",
                error
            );

            if (currentRequest === requestVersion && FLOWER_ASSET) {
                FLOWER_ASSET.hidden = false;
            }

        }

    }


    // ======================================
    // 12. FLOWER EXPERIENCE EVENTS
    // ======================================

    document.addEventListener(
        "flowerExperienceOpened",
        (event) => {

            const flowerName = event.detail?.flower;

            if (!flowerName) return;

            if (flowerName === "tulip") {

                startTulipExperience();

            } else {

                // Stop only the Tulip animation.
                // Never change the shared image or
                // dark theme owned by another flower.

                stopAnimation();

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

            if (EXPERIENCE) {
                EXPERIENCE.classList.remove(
                    "is-dark-experience"
                );
            }

            if (FLOWER_ASSET) {
                FLOWER_ASSET.hidden = false;
            }

        }
    );


    // ======================================
    // 14. SYSTEM READY
    // ======================================

    console.log(
        "NASIA SECRET WORLD: Tulip Particle Engine ready."
    );

});
