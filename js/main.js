
/* ==========================================
   NASIA SECRET WORLD
   PHASE 06: FLOWER NAVIGATION SYSTEM
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // 01. GET HTML ELEMENTS
    // ======================================

    const flowerCards = document.querySelectorAll(".flower-card");

    const flowerCollection = document.getElementById("flower-collection");

    const flowerExperience = document.getElementById("flower-experience");

    const backButton = document.getElementById("back-to-flowers");

    const activeFlowerTitle = document.getElementById("active-flower-title");

    const activeFlowerDescription = document.getElementById("active-flower-description");

    const flowerStageCaption = document.getElementById("flower-stage-caption");

    const catVisual = document.getElementById("cat-visual");

    const photoRevealButton = document.getElementById("photo-reveal-button");

    const photoRevealView = document.getElementById("photo-reveal-view");


    // ======================================
    // 02. FLOWER INFORMATION
    // ======================================

    const flowerData = {

        rose: {
            title: "The Beautiful Rose",
            description: "A timeless flower with a story of its own.",
            catMessage: "Our little cat is curiously exploring the beautiful rose."
        },

        tulip: {
            title: "The Elegant Tulip",
            description: "A little world filled with softness and elegance.",
            catMessage: "Our little cat is wandering around the lovely tulip."
        },

        lily: {
            title: "Double Oriental Lily",
            description: "An extraordinary flower with layers of beauty.",
            catMessage: "Our little cat is quietly admiring the beautiful lily."
        },

        "cherry-blossom": {
            title: "Cherry Blossom",
            description: "A magical moment surrounded by delicate blossoms.",
            catMessage: "Our little cat is watching the falling cherry blossoms."
        },

        daisy: {
            title: "The Lovely Daisy",
            description: "A little flower that brings simple happiness.",
            catMessage: "Our little cat is playfully exploring the daisy field."
        },

        sunflower: {
            title: "The Golden Sunflower",
            description: "A beautiful flower that always follows the sunshine.",
            catMessage: "Our little cat is enjoying the warm sunshine beside the sunflower."
        }

    };


    // ======================================
    // 03. OPEN FLOWER EXPERIENCE
    // ======================================

    function openFlowerExperience(flowerName) {

        const flower = flowerData[flowerName];

        if (!flower) {
            console.error("Flower not found:", flowerName);
            return;
        }

        // Update flower information

        activeFlowerTitle.textContent = flower.title;

        activeFlowerDescription.textContent = flower.description;

        flowerStageCaption.textContent = flower.catMessage;


        // Show cat companion

        if (catVisual) {
            catVisual.innerHTML = '<span class="cat-placeholder">🐈</span>';
        }


        // Hide collection

        flowerCollection.hidden = true;


        // Show experience

        flowerExperience.hidden = false;


        // Scroll to experience

        window.scrollTo({
            top: flowerExperience.offsetTop,
            behavior: "smooth"
        });


        // Notify other scripts

        document.dispatchEvent(
            new CustomEvent("flowerExperienceOpened", {
                detail: {
                    flower: flowerName
                }
            })
        );

    }


    // ======================================
    // 04. FLOWER CARD CLICK EVENTS
    // ======================================

    flowerCards.forEach((card) => {

        card.addEventListener("click", () => {

            const flowerName = card.dataset.flower;

            openFlowerExperience(flowerName);

        });

    });


    // ======================================
    // 05. BACK TO FLOWER COLLECTION
    // ======================================

    if (backButton) {

        backButton.addEventListener("click", () => {

            flowerExperience.hidden = true;

            flowerCollection.hidden = false;

            window.scrollTo({
                top: flowerCollection.offsetTop,
                behavior: "smooth"
            });

            document.dispatchEvent(
                new CustomEvent("flowerCollectionReturned")
            );

        });

    }


    // ======================================
    // 06. PHOTO REVEAL
    // ======================================

    if (photoRevealButton && photoRevealView) {

        photoRevealButton.addEventListener("click", () => {

            const isHidden = photoRevealView.hidden;

            photoRevealView.hidden = !isHidden;

            photoRevealButton.textContent = isHidden
                ? "HIDE THE SURPRISE"
                : "REVEAL THE SURPRISE";

            photoRevealButton.setAttribute(
                "aria-expanded",
                String(isHidden)
            );

            if (isHidden) {

                setTimeout(() => {

                    photoRevealView.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });

                }, 100);

            }

        });

    }


    // ======================================
    // 07. INITIAL STATE
    // ======================================

    if (flowerExperience) {
        flowerExperience.hidden = true;
    }

    if (photoRevealView) {
        photoRevealView.hidden = true;
    }

    console.log("NASIA SECRET WORLD: Main JS Loaded Successfully");

});
