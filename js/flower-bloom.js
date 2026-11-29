
/* ==========================================
   NASIA SECRET WORLD
   PHASE 13: FLOWER BLOOM JAVASCRIPT SYSTEM
========================================== */

(() => {

    "use strict";

    // ======================================
    // FLOWER CONFIGURATION
    // ======================================

    const FLOWERS = {
        rose: {
            name: "Rose",
            petals: 12,
            description: "A beautiful rose, blooming with elegance."
        },

        tulip: {
            name: "Tulip",
            petals: 6,
            description: "A graceful tulip opening its petals."
        },

        lily: {
            name: "Double Oriental Lily",
            petals: 12,
            description: "An elegant oriental lily in full bloom."
        },

        "cherry-blossom": {
            name: "Cherry Blossom",
            petals: 5,
            description: "Delicate cherry blossoms dancing in spring."
        },

        daisy: {
            name: "Daisy",
            petals: 12,
            description: "A cheerful daisy opening to the sunlight."
        },

        sunflower: {
            name: "Sunflower",
            petals: 16,
            description: "A radiant sunflower reaching for the light."
        }
    };

    // ======================================
    // ELEMENT CREATOR
    // ======================================

    function createElement(tag, className) {
        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        return element;
    }

    // ======================================
    // CREATE FLOWER PETALS
    // ======================================

    function createPetals(head, flowerType, count) {

        for (let i = 0; i < count; i++) {

            const petal = createElement(
                "div",
                "bloom-petal"
            );

            petal.dataset.petal = String(i + 1);

            petal.style.setProperty(
                "--petal-index",
                i
            );

            petal.style.setProperty(
                "--petal-count",
                count
            );

            // Species-specific petal classes
            petal.classList.add(
                `petal-${flowerType}`
            );

            head.appendChild(petal);
        }
    }

    // ======================================
    // CREATE FLOWER LEAVES
    // ======================================

    function createLeaves(plant) {

        const leftLeaf = createElement(
            "div",
            "bloom-leaf bloom-leaf-left"
        );

        const rightLeaf = createElement(
            "div",
            "bloom-leaf bloom-leaf-right"
        );

        leftLeaf.setAttribute("aria-hidden", "true");
        rightLeaf.setAttribute("aria-hidden", "true");

        plant.appendChild(leftLeaf);
        plant.appendChild(rightLeaf);
    }

    // ======================================
    // BUILD FLOWER
    // ======================================

    function buildFlower(flowerType) {

        const flower = FLOWERS[flowerType];

        if (!flower) {
            console.warn(
                `Unknown flower type: ${flowerType}`
            );

            return null;
        }

        // Main scene
        const scene = createElement(
            "div",
            "bloom-scene"
        );

        scene.dataset.flower = flowerType;

        scene.setAttribute(
            "role",
            "img"
        );

        scene.setAttribute(
            "aria-label",
            `${flower.name} blooming animation`
        );

        // Plant container
        const plant = createElement(
            "div",
            "bloom-plant"
        );

        // Stem
        const stem = createElement(
            "div",
            "bloom-stem"
        );

        // Leaves
        createLeaves(plant);

        // Flower head
        const head = createElement(
            "div",
            "bloom-head"
        );

        head.dataset.flower = flowerType;

        // Petals
        createPetals(
            head,
            flowerType,
            flower.petals
        );

        // Flower center
        const center = createElement(
            "div",
            "bloom-center"
        );

        head.appendChild(center);

        // Assemble plant
        plant.appendChild(stem);
        plant.appendChild(head);

        scene.appendChild(plant);

        return scene;
    }

    // ======================================
    // RENDER FLOWER
    // ======================================

    function renderFlower(flowerType) {

        const visual = document.getElementById(
            "flower-visual"
        );

        if (!visual) {
            console.warn(
                "Flower Bloom: #flower-visual not found."
            );

            return false;
        }

        const scene = buildFlower(flowerType);

        if (!scene) {
            return false;
        }

        // Remove previous flower
        visual.replaceChildren();

        // Add new flower
        visual.appendChild(scene);

        // Store active flower
        visual.dataset.activeFlower = flowerType;

        return true;
    }

    // ======================================
    // CLEAR FLOWER
    // ======================================

    function clearFlower() {

        const visual = document.getElementById(
            "flower-visual"
        );

        if (!visual) return;

        visual.replaceChildren();

        delete visual.dataset.activeFlower;
    }

    // ======================================
    // PUBLIC API
    // ======================================

    window.NasiaFlowerBloom = {
        render: renderFlower,
        clear: clearFlower,
        flowers: FLOWERS
    };

    console.log(
        "NASIA SECRET WORLD: Flower Bloom System ready."
    );

})();
