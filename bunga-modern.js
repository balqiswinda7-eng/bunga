(function () {
  const plant = document.getElementById("plant");
  const plantInteractive = document.getElementById("plantInteractive");
  const btnBloom = document.getElementById("btnBloom");
  const sparklesRoot = document.getElementById("sparkles");

  const BLOOM_DELAY_MS = 350;

  const sparkleElements = [];

  function placeSparklesInScene(scene) {
    const r = scene.getBoundingClientRect();
    sparkleElements.forEach((el) => {
      const ox = Number(el.dataset.ox);
      const oy = Number(el.dataset.oy);
      el.style.left = `${r.width * ox}px`;
      el.style.top = `${r.height * oy}px`;
    });
  }

  function createSparkles(count) {
    const scene = sparklesRoot?.closest(".scene");
    if (!scene || !sparklesRoot) return;

    sparklesRoot.innerHTML = "";
    sparkleElements.length = 0;

    for (let i = 0; i < count; i++) {
      const el = document.createElement("div");
      el.className = "sparkle";
      el.style.setProperty("--delay", `${(i * 0.18) % 2.5}s`);
      el.dataset.ox = String(0.38 + Math.random() * 0.24);
      el.dataset.oy = String(0.14 + Math.random() * 0.26);
      const dx = (Math.random() - 0.5) * 28;
      const dy = (Math.random() - 0.5) * 22;
      el.style.setProperty("--dx", `${dx}px`);
      el.style.setProperty("--dy", `${dy}px`);

      sparkleElements.push(el);
      sparklesRoot.appendChild(el);
    }

    placeSparklesInScene(scene);
    window.addEventListener(
      "resize",
      () => placeSparklesInScene(scene),
      { passive: true }
    );
  }

  let bloomTimer = null;

  function runBloomSequence() {
    if (!plant) return;

    plant.classList.remove("is-grown", "is-bloomed");
    if (bloomTimer) clearTimeout(bloomTimer);

    requestAnimationFrame(() => {
      void plant.offsetWidth;
      plant.classList.add("is-grown");
      bloomTimer = setTimeout(() => {
        plant.classList.add("is-bloomed");
      }, BLOOM_DELAY_MS);
    });
  }

  /* Proximity: bunga bergoyang lebih kuat saat kursor dekat */
  const NEAR_PX = 220;
  let rafId = 0;

  function updateTilt(clientX, clientY) {
    if (!plantInteractive) return;

    const rect = plantInteractive.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const t = Math.max(0, 1 - dist / NEAR_PX);
    const maxDeg = 11;

    plantInteractive.style.setProperty("--tilt-y", `${(dx / NEAR_PX) * maxDeg * t}deg`);
    plantInteractive.style.setProperty("--tilt-x", `${(-dy / NEAR_PX) * maxDeg * t}deg`);

    plantInteractive.classList.toggle("is-near", t > 0.08);
  }

  function onMove(e) {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => updateTilt(e.clientX, e.clientY));
  }

  function onLeave() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (plantInteractive) {
      plantInteractive.style.setProperty("--tilt-x", "0deg");
      plantInteractive.style.setProperty("--tilt-y", "0deg");
      plantInteractive.classList.remove("is-near");
    }
  }

  btnBloom?.addEventListener("click", runBloomSequence);
  window.addEventListener("mousemove", onMove, { passive: true });
  document.body.addEventListener("mouseleave", onLeave);

  window.addEventListener("load", () => {
    createSparkles(18);
    runBloomSequence();
  });
})();
