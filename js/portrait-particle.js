
/* ==========================================
   NASIA SECRET WORLD
   SPECIAL GIFT — PORTRAIT PARTICLES
   VERSION 05 — TRANSPARENT IMAGE ENGINE
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    /* ======================================
       01. ELEMENTS
    ====================================== */

    const openButton = document.getElementById(
        "open-portrait-gift"
    );

    const closeButton = document.getElementById(
        "close-portrait-gift"
    );

    const overlay = document.getElementById(
        "portrait-overlay"
    );

    const visual = document.getElementById(
        "portrait-visual"
    );

    const caption = document.querySelector(
        ".portrait-caption"
    );

    if (
        !openButton ||
        !closeButton ||
        !overlay ||
        !visual ||
        !caption
    ) {
        console.error(
            "Portrait experience elements are missing."
        );
        return;
    }


    /* ======================================
       02. CONFIGURATION
    ====================================== */

    const CONFIG = {
        imagePath:
            "../assets/images/portrait-transparent.png",

        animationDuration: 5000,

        sampleStep: 2,

        maxParticles: 35000,

        minParticleSize: 1.0,

        maxParticleSize: 2.0,

        imageWidthRatio: 0.88,

        imageHeightRatio: 0.94,

        particleOpacity: 0.96,

        alphaThreshold: 35,

        backgroundParticleCount: 90
    };


    /* ======================================
       03. VARIABLES
    ====================================== */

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

    let resizeObserver = null;
    let resizeTimeout = null;

    let imageLoaded = false;
    let experienceOpen = false;

    let previousBodyOverflow = "";

    let previousFocus = null;


    /* ======================================
       04. AMBIENT PARTICLES
    ====================================== */

    const ambientParticles = Array.from(
        { length: CONFIG.backgroundParticleCount },
        () => ({
            x: Math.random(),
            y: Math.random(),

            size: Math.random() * 1.2 + 0.4,

            opacity: Math.random() * 0.22 + 0.04
        })
    );


    /* ======================================
       05. LOAD TRANSPARENT PNG
    ====================================== */

    function loadPortraitImage() {
        return new Promise((resolve, reject) => {
            const image = new Image();

            image.onload = () => {
                if (!image.naturalWidth || !image.naturalHeight) {
                    reject(
                        new Error("The portrait image is empty.")
                    );
                    return;
                }

                resolve(image);
            };

            image.onerror = () => {
                reject(
                    new Error(
                        "Could not load portrait image: " +
                        CONFIG.imagePath
                    )
                );
            };

            image.src = CONFIG.imagePath;
        });
    }


    /* ======================================
       06. CREATE CANVAS
    ====================================== */

    function createCanvas() {
        if (canvas) return;

        canvas = document.createElement("canvas");

        canvas.className = "portrait-particle-canvas";

        canvas.setAttribute(
            "aria-hidden",
            "true"
        );

        visual.appendChild(canvas);

        ctx = canvas.getContext("2d", {
            alpha: true
        });

        if (!ctx) {
            throw new Error(
                "Canvas is not supported by this browser."
            );
        }
    }


    /* ======================================
       07. CALCULATE IMAGE POSITION
    ====================================== */

    function calculateImagePosition() {
        const availableWidth =
            canvasWidth * CONFIG.imageWidthRatio;

        const availableHeight =
            canvasHeight * CONFIG.imageHeightRatio;

        const scale = Math.min(
            availableWidth / sourceImage.naturalWidth,

            availableHeight / sourceImage.naturalHeight
        );

        imageWidth =
            sourceImage.naturalWidth * scale;

        imageHeight =
            sourceImage.naturalHeight * scale;

        imageX =
            (canvasWidth - imageWidth) / 2;

        imageY =
            (canvasHeight - imageHeight) / 2;
    }


    /* ======================================
       08. EXTRACT ONLY VISIBLE IMAGE PIXELS

       Transparent pixels are ignored.
       No background image is drawn.
    ====================================== */

    function createParticles() {
        const sampleCanvas =
            document.createElement("canvas");

        const sampleWidth = Math.max(
            1,
            Math.round(imageWidth)
        );

        const sampleHeight = Math.max(
            1,
            Math.round(imageHeight)
        );

        sampleCanvas.width = sampleWidth;
        sampleCanvas.height = sampleHeight;

        const sampleCtx =
            sampleCanvas.getContext("2d", {
                willReadFrequently: true
            });

        sampleCtx.clearRect(
            0,
            0,
            sampleWidth,
            sampleHeight
        );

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
                const index =
                    (y * sampleWidth + x) * 4;

                const red = pixels[index];

                const green = pixels[index + 1];

                const blue = pixels[index + 2];

                const alpha = pixels[index + 3];

                /* Ignore transparent background */

                if (alpha < CONFIG.alphaThreshold) {
                    continue;
                }

                candidates.push({
                    targetX: imageX + x,

                    targetY: imageY + y,

                    red,
                    green,
                    blue,

                    alpha: alpha / 255,

                    size:
                        CONFIG.minParticleSize +
                        Math.random() *
                        (
                            CONFIG.maxParticleSize -
                            CONFIG.minParticleSize
                        ),

                    delay: Math.random() * 0.28
                });
            }
        }

        if (candidates.length === 0) {
            throw new Error(
                "No visible pixels found. Check the PNG transparency."
            );
        }

        /* Limit particles for performance */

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

        /* Starting positions */

        particles.forEach((particle) => {
            particle.startX =
                Math.random() * canvasWidth;

            particle.startY =
                Math.random() * canvasHeight;
        });
    }


    /* ======================================
       09. CANVAS RESIZE
    ====================================== */

    function resizeCanvas() {
        if (!sourceImage || !experienceOpen) {
            return;
        }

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

        canvas.width = Math.round(
            canvasWidth * pixelRatio
        );

        canvas.height = Math.round(
            canvasHeight * pixelRatio
        );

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

        calculateImagePosition();

        createParticles();
    }


    /* ======================================
       10. DRAW AMBIENT PARTICLES
    ====================================== */

    function drawAmbientParticles(time) {
        if (!ctx) return;

        ambientParticles.forEach((particle) => {
            const movement =
                Math.sin(
                    time * 0.00035 +
                    particle.x * 12
                ) * 3;

            const x =
                particle.x * canvasWidth;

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
                `rgba(255, 255, 255, ${particle.opacity})`;

            ctx.fill();
        });
    }


    /* ======================================
       11. PARTICLE ANIMATION
    ====================================== */

    function drawPortrait(progress) {
        if (!ctx) return;

        particles.forEach((particle) => {
            const localProgress = Math.max(
                0,
                Math.min(
                    1,
                    (progress - particle.delay) /
                    (1 - particle.delay)
                )
            );

            /* Smooth movement */

            const easedProgress =
                1 -
                Math.pow(
                    1 - localProgress,
                    3
                );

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

            const size =
                particle.size *
                (0.5 + easedProgress * 0.5);

            const opacity =
                CONFIG.particleOpacity *
                particle.alpha *
                easedProgress;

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
       12. RENDER LOOP
    ====================================== */

    function render(time) {
        if (!experienceOpen || !ctx) {
            animationFrame = null;
            return;
        }

        ctx.clearRect(
            0,
            0,
            canvasWidth,
            canvasHeight
        );

        /* Black background remains untouched */

        drawAmbientParticles(time);

        const elapsed =
            time - animationStart;

        const progress = Math.min(
            1,
            elapsed / CONFIG.animationDuration
        );

        drawPortrait(progress);

        if (progress < 1) {
            animationFrame =
                requestAnimationFrame(render);

        } else {
            animationFrame = null;

            showCaption();
        }
    }


    /* ======================================
       13. SHOW CAPTION AFTER ANIMATION
    ====================================== */

    function showCaption() {
        caption.style.animation = "none";

        caption.style.transition =
            "opacity 1.2s ease, transform 1.2s ease";

        caption.style.opacity = "0";

        caption.style.transform =
            "translateY(12px)";

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                caption.style.opacity = "1";

                caption.style.transform =
                    "translateY(0)";
            });
        });
    }


    /* ======================================
       14. RESET CAPTION
    ====================================== */

    function resetCaption() {
        caption.style.animation = "none";

        caption.style.transition = "none";

        caption.style.opacity = "0";

        caption.style.transform =
            "translateY(12px)";
    }


    /* ======================================
       15. START EXPERIENCE
    ====================================== */

    async function openExperience() {
        if (experienceOpen) return;

        experienceOpen = true;

        previousFocus = document.activeElement;

        previousBodyOverflow =
            document.body.style.overflow;

        document.body.style.overflow = "hidden";

        overlay.hidden = false;

        resetCaption();

        closeButton.focus();

        try {
            if (!imageLoaded) {
                sourceImage = await loadPortraitImage();

                imageLoaded = true;
            }

            if (!experienceOpen) return;

            resizeCanvas();

            if (particles.length === 0) {
                throw new Error(
                    "Portrait particles could not be created."
                );
            }

            animationStart = performance.now();

            if (animationFrame !== null) {
                cancelAnimationFrame(animationFrame);
            }

            animationFrame =
                requestAnimationFrame(render);

        } catch (error) {
            console.error(error);

            closeExperience();

            console.error(
                "Check that the transparent PNG exists at: " +
                CONFIG.imagePath
            );
        }
    }


    /* ======================================
       16. CLOSE EXPERIENCE
    ====================================== */

    function closeExperience() {
        if (!experienceOpen) return;

        experienceOpen = false;

        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);

            animationFrame = null;
        }

        overlay.hidden = true;

        document.body.style.overflow =
            previousBodyOverflow;

        resetCaption();

        if (
            previousFocus &&
            typeof previousFocus.focus === "function"
        ) {
            previousFocus.focus();
        }
    }


    /* ======================================
       17. BUTTON EVENTS
    ====================================== */

    openButton.addEventListener(
        "click",
        openExperience
    );

    closeButton.addEventListener(
        "click",
        closeExperience
    );


    /* ======================================
       18. ESCAPE KEY
    ====================================== */

    document.addEventListener(
        "keydown",
        (event) => {
            if (
                event.key === "Escape" &&
                experienceOpen
            ) {
                closeExperience();
            }
        }
    );


    /* ======================================
       19. RESPONSIVE RESIZE
    ====================================== */

    resizeObserver = new ResizeObserver(() => {
        if (!experienceOpen || !imageLoaded) {
            return;
        }

        clearTimeout(resizeTimeout);

        resizeTimeout = setTimeout(() => {
            resizeCanvas();

            if (animationFrame !== null) {
                cancelAnimationFrame(animationFrame);

                animationFrame = null;
            }

            /* Preserve the completed portrait on resize */

            if (ctx) {
                ctx.clearRect(
                    0,
                    0,
                    canvasWidth,
                    canvasHeight
                );

                drawAmbientParticles(performance.now());

                drawPortrait(1);
            }

        }, 180);
    });

    resizeObserver.observe(visual);


    /* ======================================
       20. INITIAL STATE
    ====================================== */

    overlay.hidden = true;

    resetCaption();

});
