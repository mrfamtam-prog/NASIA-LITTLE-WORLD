
/* ==========================================
   NASIA SECRET WORLD
   DAISY PARTICLE GROWTH ENGINE
   VERSION 02 — OLD BLOOM REMOVED
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    // ======================================
    // 01. ELEMENTS & CONFIGURATION
    // ======================================

    const EXPERIENCE = document.getElementById("flower-experience");
    const FLOWER_VISUAL = document.getElementById("flower-visual");
    const FLOWER_ASSET = document.getElementById("flower-asset");

    const DAISY_IMAGE_PATH = "../assets/images/daisy-plant.png";

    const ANIMATION_DURATION = 8500;
    const MAX_PARTICLES = 8500;
    const SAMPLE_STEP = 4;

    let canvas = null;
    let ctx = null;
    let image = null;

    let particles = [];
    let sparkles = [];

    let animationFrame = null;
    let resizeObserver = null;

    let startTime = 0;
    let canvasWidth = 0;
    let canvasHeight = 0;

    let isRunning = false;
    let requestVersion = 0;


    // ======================================
    // 02. REMOVE OLD DAISY ANIMATION
    // ======================================

    function removeOldDaisyAnimation() {

        if (!FLOWER_VISUAL) return;

        FLOWER_VISUAL
            .querySelectorAll(
                '.bloom-scene[data-flower="daisy"], .bloom-head[data-flower="daisy"]'
            )
            .forEach((element) => {
                element.remove();
            });

        FLOWER_VISUAL
            .querySelectorAll(".bloom-petal.petal-daisy")
            .forEach((element) => {
                element.remove();
            });

        FLOWER_VISUAL.dataset.activeFlower = "daisy";

    }


    // ======================================
    // 03. CREATE OR RECONNECT CANVAS
    // ======================================

    function createCanvas() {

        // Reuse the canvas only if it is
        // still connected to the flower visual.

        if (canvas && canvas.isConnected) {
            return;
        }

        if (resizeObserver) {
            resizeObserver.disconnect();
            resizeObserver = null;
        }

        canvas = document.createElement("canvas");

        canvas.className = "daisy-particle-canvas";
        canvas.setAttribute("aria-hidden", "true");

        FLOWER_VISUAL.appendChild(canvas);

        ctx = canvas.getContext("2d", {
            alpha: true
        });

        if ("ResizeObserver" in window) {

            resizeObserver = new ResizeObserver(() => {

                if (isRunning && image && canvas.isConnected) {

                    prepareParticles();

                }

            });

            resizeObserver.observe(FLOWER_VISUAL);

        }

    }


    // ======================================
    // 04. LOAD DAISY IMAGE
    // ======================================

    function loadDaisyImage() {

        return new Promise((resolve, reject) => {

            if (image && image.complete && image.naturalWidth) {

                resolve(image);
                return;

            }

            image = new Image();

            image.onload = () => {
                resolve(image);
            };

            image.onerror = () => {

                console.error(
                    "Daisy Particle: Could not load daisy-plant.png"
                );

                reject(
                    new Error("Daisy image not found.")
                );

            };

            image.src = DAISY_IMAGE_PATH;

        });

    }


    // ======================================
    // 05. RESIZE CANVAS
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
    // 06. CREATE PARTICLES FROM IMAGE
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

        // Sample image from top to bottom.
        // Lower parts receive earlier animation delays.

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

                    color: `rgba(${red}, ${green}, ${blue}, ${alpha / 255})`,

                    size: 0.8 + Math.random() * 1.3,

                    driftX: (Math.random() - 0.5) * 65,

                    driftY: 35 + Math.random() * 140,

                    delay: (
                        1 - y / offscreen.height
                    ) * 0.66

                });

            }

        }

        // Limit particle count for performance.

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
    // 07. AMBIENT SPARKLES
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
    // 08. DRAW AMBIENT SPARKLES
    // ======================================

    function drawAmbientSparkles(time) {

        sparkles.forEach((spark) => {

            const pulse = (
                Math.sin(time * 0.002 + spark.phase) + 1
            ) / 2;

            const opacity = spark.opacity * pulse;

            ctx.beginPath();

            ctx.fillStyle = `rgba(255, 211, 120, ${opacity})`;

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
    // 09. DRAW FINAL FLOWER IMAGE
    // ======================================

    function drawFinalImage() {

        if (!ctx || !image || !canvas.isConnected) return;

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
    // 10. PARTICLE GROWTH ANIMATION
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


        // Gradually reveal the original
        // high-quality flower image.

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
    // 11. STOP ANIMATION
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
    // 12. START DAISY EXPERIENCE
    // ======================================

    async function startDaisyExperience() {

        stopAnimation();

        const currentRequest = requestVersion;

        if (!EXPERIENCE || !FLOWER_VISUAL) {
            return;
        }

        // Remove the old CSS Daisy bloom.
        // This is the main fix.

        removeOldDaisyAnimation();

        EXPERIENCE.classList.add("is-dark-experience");

        if (FLOWER_ASSET) {
            FLOWER_ASSET.hidden = true;
        }

        createCanvas();

        try {

            await loadDaisyImage();

            // Prevent an old loading request
            // from restarting after leaving Daisy.

            if (currentRequest !== requestVersion) {
                return;
            }

            if (EXPERIENCE.hidden || !canvas.isConnected) {
                return;
            }

            prepareParticles();

            isRunning = true;
            startTime = 0;

            animationFrame = requestAnimationFrame(animate);

        } catch (error) {

            console.error(
                "Daisy Particle Engine Error:",
                error
            );

            if (FLOWER_ASSET) {
                FLOWER_ASSET.hidden = false;
            }

        }

    }


    // ======================================
    // 13. FLOWER EXPERIENCE EVENTS
    // ======================================

    document.addEventListener(
        "flowerExperienceOpened",
        (event) => {

            const flowerName = event.detail?.flower;

            if (!flowerName) return;

            EXPERIENCE.classList.add("is-dark-experience");

            if (flowerName === "daisy") {

                startDaisyExperience();

            } else {

                stopAnimation();

                if (FLOWER_ASSET) {
                    FLOWER_ASSET.hidden = false;
                }

            }

        }
    );


    // ======================================
    // 14. RETURN TO FLOWER COLLECTION
    // ======================================

    document.addEventListener(
        "flowerCollectionReturned",
        () => {

            stopAnimation();

            EXPERIENCE.classList.remove("is-dark-experience");

            if (FLOWER_ASSET) {
                FLOWER_ASSET.hidden = false;
            }

        }
    );


    // ======================================
    // 15. SYSTEM READY
    // ======================================

    console.log(
        "NASIA SECRET WORLD: Daisy Particle Engine V02 ready."
    );

});
