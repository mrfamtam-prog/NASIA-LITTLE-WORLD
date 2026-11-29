
/* ==========================================
   NASIA SECRET WORLD
   PHASE 14: PHOTO REVEAL JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const revealButton = document.getElementById(
        "photo-reveal-button"
    );

    const revealView = document.getElementById(
        "photo-reveal-view"
    );

    const photo = document.getElementById(
        "nasia-photo"
    );

    if (!revealButton || !revealView || !photo) {
        console.warn(
            "Photo Reveal: Required elements not found."
        );
        return;
    }

    // ======================================
    // CONFIGURATION
    // ======================================

    const SHOW_TEXT = "Hide the Memory";
    const HIDE_TEXT = "Reveal a Special Memory";

    let isVisible = !revealView.hidden;

    // ======================================
    // UPDATE REVEAL STATE
    // ======================================

    function updateRevealState(show) {

        isVisible = show;

        if (show) {

            revealView.hidden = false;

            revealButton.textContent = SHOW_TEXT;

            revealButton.setAttribute(
                "aria-expanded",
                "true"
            );

            // Restart reveal animation
            revealView.classList.remove(
                "photo-revealing"
            );

            void revealView.offsetWidth;

            revealView.classList.add(
                "photo-revealing"
            );

            revealView.setAttribute(
                "aria-hidden",
                "false"
            );

        } else {

            revealView.classList.remove(
                "photo-revealing"
            );

            revealView.hidden = true;

            revealButton.textContent = HIDE_TEXT;

            revealButton.setAttribute(
                "aria-expanded",
                "false"
            );

            revealView.setAttribute(
                "aria-hidden",
                "true"
            );
        }

    }

    // ======================================
    // BUTTON CLICK
    // ======================================

    revealButton.addEventListener("click", () => {

        updateRevealState(!isVisible);

    });

    // ======================================
    // PHOTO LOADING CHECK
    // ======================================

    photo.addEventListener("error", () => {

        console.warn(
            "Photo Reveal: The image could not be loaded. Check the image path."
        );

    });

    // ======================================
    // INITIALIZE
    // ======================================

    revealButton.setAttribute(
        "aria-controls",
        "photo-reveal-view"
    );

    updateRevealState(isVisible);

    console.log(
        "NASIA SECRET WORLD: Photo Reveal initialized."
    );

});
