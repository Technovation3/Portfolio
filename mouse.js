document.addEventListener("DOMContentLoaded", () => {
  if (document.body.classList.contains("admin-page")) return;

  const drone = document.createElement("img");
  drone.src = "/images/Drone.png";
  drone.className = "drone-cursor";
  document.body.appendChild(drone);

  let lastX = window.innerWidth / 2;
  let lastY = window.innerHeight / 2;
  let droneVisible = true;

  document.documentElement.style.cursor = "none";

  function hideDrone() {
    if (!droneVisible) return;
    drone.style.display = "none";
    droneVisible = false;
    document.documentElement.classList.remove("drone-active");
    document.documentElement.style.cursor = "auto"; // system cursor enabled
  }

  function showDrone() {
    if (droneVisible) return;
    drone.style.display = "block";
    droneVisible = true;
    document.documentElement.classList.add("drone-active");
    document.documentElement.style.cursor = "none"; // hide system cursor
  }

  function isInteractiveElement(el) {
    if (!el) return false;
    let node = el;
    const isHome = document.body.classList.contains("home-page");

    while (node && node !== document.documentElement) {
      if (node.matches) {
        // ✅ Check if we're inside the product video section
        if (node.closest(".product-video-section")) {
          return true; // Always show normal cursor in video section
        }

        // ✅ Homepage special rule
        if (isHome) {
          if (node.closest(".category-list li")) {
            return true; // normal pointer inside any category item
          }
          return false; // drone everywhere else
        }

        // ✅ Other pages → normal interactive behavior
        if (node.matches("a, button, input, textarea, select, summary"))
          return true;
        if (node.tagName && node.tagName.toLowerCase() === "model-viewer")
          return true;

        // ✅ Video elements and their controls
        if (node.matches("video, iframe")) return true;
        if (node.closest("video")) return true;

        if (
          node.hasAttribute("role") &&
          node.getAttribute("role").toLowerCase() === "button"
        )
          return true;
        if (node.hasAttribute("onclick")) return true;

        try {
          const cs = window.getComputedStyle(node).cursor;
          if (cs && cs.indexOf("pointer") !== -1) return true;
        } catch {}
      }
      node = node.parentElement;
    }

    return false;
  }

  document.addEventListener(
    "pointermove",
    (e) => {
      const x = e.clientX;
      const y = e.clientY;
      const dx = x - lastX;
      const dy = y - lastY;
      lastX = x;
      lastY = y;

      const under = document.elementFromPoint(x, y);
      const interactive = isInteractiveElement(under);

      if (interactive) {
        hideDrone();
      } else {
        showDrone();
        const angle = Math.atan2(dy, dx) * (180 / Math.PI) || 0;
        const tilt = Math.abs(dx) > 1 ? (dx > 0 ? 18 : -18) : 0;
        drone.style.left = x + "px";
        drone.style.top = y + "px";
        drone.style.transform = `translate(-50%, -50%) rotate(${angle}deg) skewX(${tilt}deg)`;

        const trail = document.createElement("div");
        trail.className = "drone-trail";
        trail.style.left = x + "px";
        trail.style.top = y + "px";
        document.body.appendChild(trail);
        setTimeout(() => trail.remove(), 300);
      }
    },
    { passive: true },
  );

  document.addEventListener("pointerdown", (e) => {
    if (!droneVisible) return;
    const ripple = document.createElement("div");
    ripple.className = "cursor-ripple";
    ripple.style.left = e.clientX + "px";
    ripple.style.top = e.clientY + "px";
    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
  });

  window.addEventListener("blur", () => {
    document.documentElement.style.cursor = "";
    drone.style.display = "none";
  });
  window.addEventListener("focus", () => {
    if (droneVisible) {
      document.documentElement.style.cursor = "none";
      drone.style.display = "block";
    } else {
      document.documentElement.style.cursor = "";
      drone.style.display = "none";
    }
  });
});
