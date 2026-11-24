document.addEventListener("DOMContentLoaded", () => {
    /* ---------------------------------------------------------
       0. CARTA CON SELLO DE LACRE, MÚSICA Y PÉTALOS EN HERO
       --------------------------------------------------------- */
    const envelopeOverlay = document.getElementById("envelopeOverlay");
    const waxSealBtn = document.getElementById("waxSealBtn");
    const bgMusic = document.getElementById("bgMusic");
    const musicToggle = document.getElementById("musicToggle");
    const iconSoundOn = musicToggle.querySelector(".music-btn__icon--on");
    const iconSoundOff = musicToggle.querySelector(".music-btn__icon--off");
    const heroSection = document.getElementById("inicio");
    const petalsContainer = document.getElementById("petalsContainer");

    let isEnvelopeOpened = false;
    let petalsTerminated = false;
    let petalTimers = [];

    function updateMusicButtonUI(isMuted) {
        musicToggle.setAttribute("aria-pressed", String(isMuted));
        musicToggle.setAttribute("aria-label", isMuted ? "Activar música" : "Silenciar música");
        if (isMuted) {
            iconSoundOn.setAttribute("hidden", "");
            iconSoundOff.removeAttribute("hidden");
        } else {
            iconSoundOff.setAttribute("hidden", "");
            iconSoundOn.removeAttribute("hidden");
        }
    }

    // Corta y elimina definitivamente los pétalos (no se reinicia al scrollear arriba)
    function terminatePetals() {
        if (petalsTerminated) return;
        petalsTerminated = true;

        petalTimers.forEach((timerId) => clearTimeout(timerId));
        petalTimers = [];

        if (petalsContainer) {
            petalsContainer.remove();
        }
    }

    // Lanza pétalos blancos sutiles repartidos en todo el ancho por 12 segundos
    function startHeroPetals() {
        if (petalsTerminated || !petalsContainer) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            terminatePetals();
            return;
        }

        const svgNS = "http://www.w3.org/2000/svg";
        const petalVariants = ["#rose-petal-1", "#rose-petal-2", "#rose-petal-3"];
        const totalPetals = 22;
        const spawnWindowMs = 5500;

        const sliceWidth = 94 / totalPetals;
        const slots = Array.from({ length: totalPetals }, (_, idx) => {
            return 2 + idx * sliceWidth + Math.random() * sliceWidth * 0.8;
        }).sort(() => Math.random() - 0.5);

        for (let i = 0; i < totalPetals; i++) {
            const leftPos = slots[i];
            const delay = Math.random() * spawnWindowMs;

            const timerId = setTimeout(() => {
                if (petalsTerminated || !petalsContainer) return;

                const petal = document.createElementNS(svgNS, "svg");
                petal.setAttribute("class", "rose-petal");
                petal.setAttribute("aria-hidden", "true");

                const useEl = document.createElementNS(svgNS, "use");
                const variant = petalVariants[Math.floor(Math.random() * petalVariants.length)];
                useEl.setAttribute("href", variant);
                petal.appendChild(useEl);

                const size = 24 + Math.random() * 14; // Entre 24px y 38px para lucir el relieve
                const fallDuration = 4.8 + Math.random() * 2.6;
                const sway = (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 24);
                const rotStart = Math.floor(Math.random() * 360);
                const rotEnd = rotStart + (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 150);
                const rx = (Math.random() > 0.5 ? 1 : -1) * (20 + Math.floor(Math.random() * 35));
                const ry = (Math.random() > 0.5 ? 1 : -1) * (25 + Math.floor(Math.random() * 45));

                petal.style.left = `${leftPos}%`;
                petal.style.width = `${size}px`;
                petal.style.height = `${size}px`;
                petal.style.animationDuration = `${fallDuration}s`;
                petal.style.setProperty("--sway", `${sway}px`);
                petal.style.setProperty("--rot-start", `${rotStart}deg`);
                petal.style.setProperty("--rot-end", `${rotEnd}deg`);
                petal.style.setProperty("--rx", `${rx}deg`);
                petal.style.setProperty("--ry", `${ry}deg`);

                petal.addEventListener("animationend", () => petal.remove());
                petalsContainer.appendChild(petal);
            }, delay);

            petalTimers.push(timerId);
        }

        const endTimer = setTimeout(terminatePetals, 12500);
        petalTimers.push(endTimer);

        const heroObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting && isEnvelopeOpened) {
                        terminatePetals();
                        heroObserver.disconnect();
                    }
                });
            },
            { threshold: 0.15 }
        );
        heroObserver.observe(heroSection);
    }

    // Evento al tocar/clickear el sello de lacre
    waxSealBtn.addEventListener("click", () => {
        if (isEnvelopeOpened) return;
        isEnvelopeOpened = true;

        envelopeOverlay.classList.add("is-opening");
        document.body.classList.remove("envelope-locked");

        // 2. Iniciar música en loop (requiere interacción previa del usuario)
        bgMusic.volume = 0.65;
        bgMusic.play()
            .then(() => {
                musicToggle.removeAttribute("hidden");
                updateMusicButtonUI(false);
            })
            .catch(() => {
                // Si el archivo aún no existe o está bloqueado, mostramos el botón en estado silenciado
                musicToggle.removeAttribute("hidden");
                updateMusicButtonUI(true);
            });

        // 3. Arrancar pétalos blancos en el Hero
        startHeroPetals();

        // 4. Quitar el overlay del DOM cuando termina la transición de apertura
        setTimeout(() => {
            envelopeOverlay.remove();
        }, 3150);
    });

    // Botón silenciar / activar canción
    musicToggle.addEventListener("click", () => {
        if (bgMusic.paused) {
            bgMusic.play();
            updateMusicButtonUI(false);
        } else {
            bgMusic.pause();
            updateMusicButtonUI(true);
        }
    });

    /* ---------------------------------------------------------
       1. ANIMACIÓN SUAVE AL HACER SCROLL (IntersectionObserver)
       --------------------------------------------------------- */
    const revealElements = document.querySelectorAll(".reveal");

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.14 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));

    /* ---------------------------------------------------------
       2. CUENTA REGRESIVA (Sábado 6 de Febrero 2027 - 21:00 hs)
       --------------------------------------------------------- */
    const weddingDate = new Date("2027-02-06T21:00:00").getTime();

    const daysEl = document.getElementById("days");
    const hoursEl = document.getElementById("hours");
    const minutesEl = document.getElementById("minutes");
    const secondsEl = document.getElementById("seconds");

    function updateCountdown() {
        const now = Date.now();
        const diff = weddingDate - now;

        if (diff <= 0) {
            daysEl.textContent = "00";
            hoursEl.textContent = "00";
            minutesEl.textContent = "00";
            secondsEl.textContent = "00";
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        daysEl.textContent = String(days).padStart(2, "0");
        hoursEl.textContent = String(hours).padStart(2, "0");
        minutesEl.textContent = String(minutes).padStart(2, "0");
        secondsEl.textContent = String(seconds).padStart(2, "0");
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    /* ---------------------------------------------------------
       3. MODAL DE DRESS CODE (Mujeres y Varones)
       --------------------------------------------------------- */
    const dressModal = document.getElementById("dressModal");
    const openDressBtn = document.getElementById("openDressModal");
    const closeDressBtn = document.getElementById("closeDressModal");

    openDressBtn.addEventListener("click", () => {
        dressModal.showModal();
    });

    closeDressBtn.addEventListener("click", () => {
        dressModal.close();
    });

    dressModal.addEventListener("click", (e) => {
        if (e.target === dressModal) {
            dressModal.close();
        }
    });

    /* ---------------------------------------------------------
       4. SECCIÓN REGALOS: DESPLEGAR DATOS Y COPIAR ALIAS / CBU
       --------------------------------------------------------- */
    const toggleBankBtn = document.getElementById("toggleBankBtn");
    const bankDetails = document.getElementById("bankDetails");

    toggleBankBtn.addEventListener("click", () => {
        const isHidden = bankDetails.hasAttribute("hidden");
        if (isHidden) {
            bankDetails.removeAttribute("hidden");
            toggleBankBtn.setAttribute("aria-expanded", "true");
            toggleBankBtn.textContent = "Ocultar datos bancarios";
        } else {
            bankDetails.setAttribute("hidden", "");
            toggleBankBtn.setAttribute("aria-expanded", "false");
            toggleBankBtn.textContent = "Ver datos bancarios";
        }
    });

    const copyButtons = document.querySelectorAll(".btn-copy");
    copyButtons.forEach((btn) => {
        btn.addEventListener("click", async () => {
            const targetId = btn.getAttribute("data-copy");
            const textToCopy = document.getElementById(targetId).textContent.trim();

            try {
                await navigator.clipboard.writeText(textToCopy);
                const originalText = btn.textContent;
                btn.textContent = "¡Copiado!";
                btn.classList.add("copied");

                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.classList.remove("copied");
                }, 2000);
            } catch {
                alert("No se pudo copiar automáticamente. Seleccioná el texto manualmente.");
            }
        });
    });
});