
/* ==========================================
   NASIA SECRET WORLD
   SPECIAL GIFT — PORTRAIT PARTICLES
   VERSION 06 — HIGH DETAIL PARTICLE ENGINE
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    /* ======================================
       01. ELEMENTS
    ====================================== */

    const openButton = document.getElementById("open-portrait-gift");
    const closeButton = document.getElementById("close-portrait-gift");
    const overlay = document.getElementById("portrait-overlay");
    const visual = document.getElementById("portrait-visual");
    const caption = document.querySelector(".portrait-caption");

    if (
        !openButton ||
        !closeButton ||
        !overlay ||
        !visual ||
        !caption
    ) {
        console.error("Portrait experience elements are missing.");
        return;
    }


    /* ======================================
       02. CONFIGURATION
    ====================================== */

    const CONFIG = {
        imagePath: "../assets/images/portrait-transparent.png",

        animationDuration: 5000,

        desktopParticleLimit: 58000,
        mobileParticleLimit: 28000,

        minParticleSize: 1.0,
        maxParticleSize: 1.45,

        imageWidthRatio: 0.88,
        imageHeightRatio: 0.94,

        particleOpacity: 1,

        alphaThreshold: 22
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
    let currentProgress = 0;

    let resizeObserver = null;
    let resizeTimeout = null;

    let imageLoaded = false;
    let experienceOpen = false;

    let previousBodyOverflow = "";
    let previousFocus = null;


    /* ======================================
       04. LOAD PORTRAIT IMAGE
    ====================================== */

    function loadPortraitImage() {
        return new Promise((resolve, reject) => {
            const image = new Image();

            image.onload = () => {
                if (!image.naturalWidth || !image.naturalHeight) {
                    reject(new Error("The portrait image is empty."));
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
       05. CREATE CANVAS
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

        if (!ctx) {
            throw new Error("Canvas is not supported by this browser.");
        }
    }


    /* ======================================
       06. CALCULATE IMAGE POSITION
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

        imageWidth = sourceImage.naturalWidth * scale;
        imageHeight = sourceImage.naturalHeight * scale;

        imageX = (canvasWidth - imageWidth) / 2;
        imageY = (canvasHeight - imageHeight) / 2;
    }


    /* ======================================
       07. CREATE HIGH-DETAIL PARTICLES

       - Reads the transparent PNG.
       - Ignores transparent pixels.
       - Selects particles evenly across the image.
       - Does not draw the original photograph.
    ====================================== */

    function createParticles() {
        const sampleCanvas = document.createElement("canvas");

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

        const sampleCtx = sampleCanvas.getContext("2d", {
            willReadFrequently: true
        });

        if (!sampleCtx) {
            throw new Error("Could not create the portrait sampling canvas.");
        }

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

        const maxParticles =
            canvasWidth < 600
                ? CONFIG.mobileParticleLimit
                : CONFIG.desktopParticleLimit;


        /* Count visible pixels first */

        let visiblePixelCount = 0;

        for (let i = 3; i < pixels.length; i += 4) {
            if (pixels[i] >= CONFIG.alphaThreshold) {
                visiblePixelCount++;
            }
        }

        if (visiblePixelCount === 0) {
            throw new Error(
                "No visible pixels found. Check the PNG transparency."
            );
        }


        /* Select evenly distributed visible pixels */

        const interval = Math.max(
            1,
            visiblePixelCount / maxParticles
        );

        let nextSample = 0;
        let visibleIndex = 0;

        const selectedParticles = [];

        for (let y = 0; y < sampleHeight; y++) {
            for (let x = 0; x < sampleWidth; x++) {
                const index =
                    (y * sampleWidth + x) * 4;

                const red = pixels[index];
                const green = pixels[index + 1];
                const blue = pixels[index + 2];
                const alpha = pixels[index + 3];

                if (alpha < CONFIG.alphaThreshold) {
                    continue;
                }

                if (
                    visibleIndex >= nextSample &&
                    selectedParticles.length < maxParticles
                ) {
                    selectedParticles.push({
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

                        delay: Math.random() * 0.25
                    });

                    nextSample += interval;
                }

                visibleIndex++;
            }
        }

        particles = selectedParticles;


        /* Give every particle a starting position */

        particles.forEach((particle) => {
            particle.startX = Math.random() * canvasWidth;
            particle.startY = Math.random() * canvasHeight;
        });

        if (particles.length === 0) {
            throw new Error("Portrait particles could not be created.");
        }
    }


    /* ======================================
       08. RESIZE CANVAS
    ====================================== */

    function resizeCanvas() {
        if (!sourceImage || !experienceOpen) {
            return;
        }

        const rect = visual.getBoundingClientRect();

        if (rect.width < 10 || rect.height < 10) {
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
       09. DRAW PORTRAIT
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

            /* Smooth particle movement */

            const easedProgress =
                1 - Math.pow(1 - localProgress, 3);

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
       10. RENDER LOOP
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

        const elapsed = time - animationStart;

        currentProgress = Math.min(
            1,
            elapsed / CONFIG.animationDuration
        );

        drawPortrait(currentProgress);

        if (currentProgress < 1) {
            animationFrame = requestAnimationFrame(render);
        } else {
            animationFrame = null;
            showCaption();
        }
    }


    /* ======================================
       11. SHOW CAPTION
    ====================================== */

    function showCaption() {
        caption.style.animation = "none";

        caption.style.transition =
            "opacity 1.2s ease, transform 1.2s ease";

        caption.style.opacity = "0";
        caption.style.transform = "translateY(12px)";

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                caption.style.opacity = "1";
                caption.style.transform = "translateY(0)";
            });
        });
    }


    /* ======================================
       12. RESET CAPTION
    ====================================== */

    function resetCaption() {
        caption.style.animation = "none";
        caption.style.transition = "none";
        caption.style.opacity = "0";
        caption.style.transform = "translateY(12px)";
    }


    /* ======================================
       13. START EXPERIENCE
    ====================================== */

    async function openExperience() {
        if (experienceOpen) return;

        experienceOpen = true;
        currentProgress = 0;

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

            /* Wait for the visible overlay to be measured */

            await new Promise((resolve) => {
                requestAnimationFrame(() => {
                    requestAnimationFrame(resolve);
                });
            });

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

            animationFrame = requestAnimationFrame(render);

        } catch (error) {
            console.error("Portrait experience error:", error);

            closeExperience();

            console.error(
                "Please check that this image exists: " +
                CONFIG.imagePath
            );
        }
    }


    /* ======================================
       14. CLOSE EXPERIENCE
    ====================================== */

    function closeExperience() {
        if (!experienceOpen) return;

        experienceOpen = false;

        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }

        clearTimeout(resizeTimeout);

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
       15. BUTTON EVENTS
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
       16. ESCAPE KEY
    ====================================== */

    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            experienceOpen
        ) {
            closeExperience();
        }
    });


    /* ======================================
       17. RESPONSIVE RESIZE
    ====================================== */

    function handleResize() {
        if (!experienceOpen || !imageLoaded) {
            return;
        }

        clearTimeout(resizeTimeout);

        resizeTimeout = setTimeout(() => {
            const wasAnimating = currentProgress < 1;

            if (animationFrame !== null) {
                cancelAnimationFrame(animationFrame);
                animationFrame = null;
            }

            try {
                resizeCanvas();

                if (!ctx || particles.length === 0) {
                    return;
                }

                ctx.clearRect(
                    0,
                    0,
                    canvasWidth,
                    canvasHeight
                );

                if (wasAnimating) {
                    animationStart =
                        performance.now() -
                        currentProgress * CONFIG.animationDuration;

                    animationFrame =
                        requestAnimationFrame(render);
                } else {
                    drawPortrait(1);
                }

            } catch (error) {
                console.error("Portrait resize error:", error);
            }

        }, 180);
    }


    if ("ResizeObserver" in window) {
        resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(visual);
    } else {
        window.addEventListener("resize", handleResize);
    }


    /* ======================================
       18. INITIAL STATE
    ====================================== */

    overlay.hidden = true;
    resetCaption();

});
