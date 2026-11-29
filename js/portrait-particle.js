
/* ==========================================
   NASIA SECRET WORLD
   PORTRAIT PARTICLE EXPERIENCE
   VERSION 03 — CLEAR PHOTO + PARTICLES
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const visual = document.getElementById("portrait-visual");
    const siteContent = document.getElementById("site-content");

    if (!visual || !siteContent) {
        console.warn("Portrait elements were not found.");
        return;
    }

    const IMAGE_PATH = "../assets/images/portrait-source-upscaled-3x.png";

    const CONFIG = {
        sampleStep: 3,
        maxParticles: 42000,

        minParticleSize: 0.8,
        maxParticleSize: 1.7,

        imageWidthRatio: 0.88,
        imageHeightRatio: 0.92,

        baseImageOpacity: 0.68,
        particleOpacity: 0.9,

        animationDuration: 5500,
        backgroundParticleCount: 180
    };

    let canvas = null;
    let ctx = null;

    let sourceImage = null;
    let particles = [];

    let canvasWidth = 0;
    let canvasHeight = 0;
    let pixelRatio = 1;

    let imageX = 0;
    let imageY = 0;
    let imageWidth = 0;
    let imageHeight = 0;

    let animationFrame = null;
    let animationStart = null;

    let initialized = false;

    /* ======================================
       CREATE CANVAS
    ====================================== */

    function createCanvas() {
        if (canvas) return;

        canvas = document.createElement("canvas");
        canvas.className = "portrait-particle-canvas";

        canvas.setAttribute("aria-hidden", "true");

        visual.appendChild(canvas);

        ctx = canvas.getContext("2d", {
            alpha: true
        });
    }

    /* ======================================
       LOAD ORIGINAL IMAGE
    ====================================== */

    function loadImage() {
        return new Promise((resolve, reject) => {
            const image = new Image();

            image.onload = () => resolve(image);

            image.onerror = () => {
                reject(
                    new Error(
                        "Portrait image could not be loaded: " +
                        IMAGE_PATH
                    )
                );
            };

            image.src = IMAGE_PATH;
        });
    }

    /* ======================================
       CALCULATE IMAGE POSITION
    ====================================== */

    function calculateImageSize() {
        const availableWidth =
            canvasWidth * CONFIG.imageWidthRatio;

        const availableHeight =
            canvasHeight * CONFIG.imageHeightRatio;

        const scale = Math.min(
            availableWidth / sourceImage.naturalWidth,
            availableHeight / sourceImage.naturalHeight
        );

        imageWidth = sourceImage.naturalWidth * scale;
        imageHeight = sourceImage.naturalHeight * scale;

        imageX = (canvasWidth - imageWidth) / 2;
        imageY = (canvasHeight - imageHeight) / 2;
    }

    /* ======================================
       CREATE PARTICLE DATA
    ====================================== */

    function createParticles() {
        const sampleCanvas = document.createElement("canvas");

        const sampleWidth = Math.max(
            1,
            Math.floor(imageWidth)
        );

        const sampleHeight = Math.max(
            1,
            Math.floor(imageHeight)
        );

        sampleCanvas.width = sampleWidth;
        sampleCanvas.height = sampleHeight;

        const sampleCtx = sampleCanvas.getContext("2d", {
            willReadFrequently: true
        });

        sampleCtx.drawImage(
            sourceImage,
            0,
            0,
            sampleWidth,
            sampleHeight
        );

        const imageData = sampleCtx.getImageData(
            0,
            0,
            sampleWidth,
            sampleHeight
        );

        const pixels = imageData.data;

        const candidates = [];

        for (
            let y = 0;
            y < sampleHeight;
            y += CONFIG.sampleStep
        ) {
            for (
                let x = 0;
                x < sampleWidth;
                x += CONFIG.sampleStep
            ) {
                const index = (y * sampleWidth + x) * 4;

                const red = pixels[index];
                const green = pixels[index + 1];
                const blue = pixels[index + 2];
                const alpha = pixels[index + 3];

                if (alpha < 35) continue;

                const brightness =
                    (red * 0.299) +
                    (green * 0.587) +
                    (blue * 0.114);

                const variation = Math.random();

                candidates.push({
                    targetX: imageX + x,
                    targetY: imageY + y,

                    red,
                    green,
                    blue,

                    brightness,

                    size:
                        CONFIG.minParticleSize +
                        variation *
                        (
                            CONFIG.maxParticleSize -
                            CONFIG.minParticleSize
                        ),

                    delay: Math.random() * 0.35
                });
            }
        }

        /* Limit particle count on smaller devices */

        if (candidates.length > CONFIG.maxParticles) {
            const selected = [];
            const interval =
                candidates.length / CONFIG.maxParticles;

            for (
                let i = 0;
                i < CONFIG.maxParticles;
                i++
            ) {
                selected.push(
                    candidates[Math.floor(i * interval)]
                );
            }

            particles = selected;
        } else {
            particles = candidates;
        }

        /* Give every particle a scattered starting position */

        particles.forEach((particle) => {
            particle.startX =
                Math.random() * canvasWidth;

            particle.startY =
                Math.random() * canvasHeight;

            particle.currentX = particle.startX;
            particle.currentY = particle.startY;
        });
    }

    /* ======================================
       DRAW ORIGINAL PHOTO
    ====================================== */

    function drawOriginalPhoto(opacity) {
        if (!sourceImage || !ctx) return;

        ctx.save();

        ctx.globalAlpha = opacity;

        ctx.drawImage(
            sourceImage,
            imageX,
            imageY,
            imageWidth,
            imageHeight
        );

        ctx.restore();
    }

    /* ======================================
       DRAW PARTICLES
    ====================================== */

    function drawParticles(progress) {
        if (!ctx) return;

        particles.forEach((particle) => {
            const adjustedProgress = Math.max(
                0,
                Math.min(
                    1,
                    (progress - particle.delay) /
                    (1 - particle.delay)
                )
            );

            const easedProgress =
                1 - Math.pow(1 - adjustedProgress, 3);

            const x =
                particle.startX +
                (
                    particle.targetX -
                    particle.startX
                ) * easedProgress;

            const y =
                particle.startY +
                (
                    particle.targetY -
                    particle.startY
                ) * easedProgress;

            particle.currentX = x;
            particle.currentY = y;

            const size =
                particle.size *
                (0.65 + easedProgress * 0.35);

            const opacity =
                CONFIG.particleOpacity *
                (0.25 + easedProgress * 0.75);

            ctx.fillStyle =
                `rgba(
                    ${particle.red},
                    ${particle.green},
                    ${particle.blue},
                    ${opacity}
                )`;

            ctx.fillRect(
                x,
                y,
                size,
                size
            );
        });
    }

    /* ======================================
       BACKGROUND AMBIENT PARTICLES
    ====================================== */

    const ambientParticles = Array.from(
        { length: CONFIG.backgroundParticleCount },
        () => ({
            x: Math.random(),
            y: Math.random(),
            size: Math.random() * 1.5 + 0.5,
            opacity: Math.random() * 0.35 + 0.08,
            speed: Math.random() * 0.25 + 0.08
        })
    );

    function drawAmbientParticles(time) {
        if (!ctx) return;

        ambientParticles.forEach((particle) => {
            const movement =
                Math.sin(
                    time * 0.0005 * particle.speed +
                    particle.x * 10
                ) * 5;

            const x = particle.x * canvasWidth;
            const y =
                (
                    particle.y * canvasHeight +
                    movement
                ) % canvasHeight;

            ctx.beginPath();

            ctx.arc(
                x,
                y,
                particle.size,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                `rgba(255, 225, 235, ${particle.opacity})`;

            ctx.fill();
        });
    }

    /* ======================================
       RENDER FRAME
    ====================================== */

    function render(time = 0) {
        if (!ctx) return;

        ctx.clearRect(
            0,
            0,
            canvasWidth,
            canvasHeight
        );

        drawAmbientParticles(time);

        /* Keep the actual photograph visible */

        drawOriginalPhoto(
            CONFIG.baseImageOpacity
        );

        let progress = 1;

        if (animationStart !== null) {
            progress = Math.min(
                1,
                (time - animationStart) /
                CONFIG.animationDuration
            );
        }

        drawParticles(progress);

        if (progress < 1) {
            animationFrame =
                requestAnimationFrame(render);
        } else {
            animationFrame = null;
        }
    }

    /* ======================================
       START ANIMATION
    ====================================== */

    function startAnimation() {
        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
        }

        animationStart = null;

        const startTime = performance.now();

        animationStart = startTime;

        animationFrame =
            requestAnimationFrame(render);
    }

    /* ======================================
       RESIZE CANVAS
    ====================================== */

    function resizeCanvas() {
        if (!sourceImage) return;

        const rect = visual.getBoundingClientRect();

        if (
            rect.width < 10 ||
            rect.height < 10
        ) {
            return;
        }

        canvasWidth = rect.width;
        canvasHeight = rect.height;

        pixelRatio = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        createCanvas();

        canvas.width =
            Math.round(canvasWidth * pixelRatio);

        canvas.height =
            Math.round(canvasHeight * pixelRatio);

        canvas.style.width = "100%";
        canvas.style.height = "100%";

        ctx.setTransform(
            pixelRatio,
            0,
            0,
            pixelRatio,
            0,
            0
        );

        calculateImageSize();
        createParticles();

        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }

        /* Redraw the completed portrait after resizing */

        animationStart = null;

        ctx.clearRect(
            0,
            0,
            canvasWidth,
            canvasHeight
        );

        drawAmbientParticles(performance.now());
        drawOriginalPhoto(CONFIG.baseImageOpacity);
        drawParticles(1);
    }

    /* ======================================
       INITIALIZE PORTRAIT
    ====================================== */

    async function initializePortrait() {
        if (initialized) return;

        const rect = visual.getBoundingClientRect();

        if (
            rect.width < 10 ||
            rect.height < 10
        ) {
            return;
        }

        initialized = true;

        try {
            sourceImage = await loadImage();

            resizeCanvas();

            startAnimation();

        } catch (error) {
            initialized = false;
            console.error(error);
        }
    }

    /* ======================================
       WAIT UNTIL VAULT IS UNLOCKED
    ====================================== */

    const observer = new ResizeObserver(() => {
        if (!initialized) {
            initializePortrait();
        }
    });

    observer.observe(visual);

    /* Handle an already visible page */

    if (!siteContent.hidden) {
        initializePortrait();
    }

    /* ======================================
       HANDLE SCREEN RESIZE
    ====================================== */

    let resizeTimeout = null;

    window.addEventListener("resize", () => {
        clearTimeout(resizeTimeout);

        resizeTimeout = setTimeout(() => {
            if (sourceImage && initialized) {
                resizeCanvas();
            }
        }, 180);
    });

});
