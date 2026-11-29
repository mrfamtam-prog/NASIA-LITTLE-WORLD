
/* ==========================================
   NASIA SECRET WORLD
   PHASE 12: ATMOSPHERE JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const siteContent = document.getElementById("site-content");

    if (!siteContent) {
        console.warn("Atmosphere: site-content not found.");
        return;
    }

    // ======================================
    // CONFIGURATION
    // ======================================

    const CONFIG = {
        petals: 16,
        sparkles: 24
    };

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // ======================================
    // CREATE LAYER
    // ======================================

    function createLayer(className) {
        const existingLayer = siteContent.querySelector(
            `.${className}`
        );

        if (existingLayer) {
            return existingLayer;
        }

        const layer = document.createElement("div");
        layer.className = className;
        layer.setAttribute("aria-hidden", "true");

        siteContent.prepend(layer);

        return layer;
    }

    // ======================================
    // FLOATING PETALS
    // ======================================

    function createPetals() {
        const layer = createLayer("petal-layer");

        if (prefersReducedMotion) return;

        for (let i = 0; i < CONFIG.petals; i++) {
            const petal = document.createElement("span");

            petal.className = "floating-petal";

            const size = Math.random() * 9 + 8;
            const left = Math.random() * 100;
            const duration = Math.random() * 8 + 10;
            const delay = Math.random() * -18;
            const rotation = Math.random() * 360;

            petal.style.setProperty(
                "--petal-size",
                `${size}px`
            );

            petal.style.setProperty(
                "--petal-left",
                `${left}%`
            );

            petal.style.setProperty(
                "--petal-duration",
                `${duration}s`
            );

            petal.style.setProperty(
                "--petal-delay",
                `${delay}s`
            );

            petal.style.setProperty(
                "--petal-rotation",
                `${rotation}deg`
            );

            layer.appendChild(petal);
        }
    }

    // ======================================
    // SPARKLES
    // ======================================

    function createSparkles() {
        const layer = createLayer("sparkle-layer");

        if (prefersReducedMotion) return;

        for (let i = 0; i < CONFIG.sparkles; i++) {
            const sparkle = document.createElement("span");

            sparkle.className = "sparkle";

            const size = Math.random() * 4 + 2;
            const left = Math.random() * 100;
            const top = Math.random() * 100;
            const duration = Math.random() * 2 + 2;
            const delay = Math.random() * -5;

            sparkle.style.setProperty(
                "--sparkle-size",
                `${size}px`
            );

            sparkle.style.setProperty(
                "--sparkle-left",
                `${left}%`
            );

            sparkle.style.setProperty(
                "--sparkle-top",
                `${top}%`
            );

            sparkle.style.setProperty(
                "--sparkle-duration",
                `${duration}s`
            );

            sparkle.style.setProperty(
                "--sparkle-delay",
                `${delay}s`
            );

            layer.appendChild(sparkle);
        }
    }

    // ======================================
    // INITIALIZE ATMOSPHERE
    // ======================================

    function initializeAtmosphere() {
        createPetals();
        createSparkles();

        console.log(
            "NASIA SECRET WORLD: Atmosphere initialized."
        );
    }

    initializeAtmosphere();

});
