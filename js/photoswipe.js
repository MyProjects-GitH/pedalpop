import PhotoSwipeLightbox from "https://cdnjs.cloudflare.com/ajax/libs/photoswipe/5.4.4/photoswipe-lightbox.esm.min.js";

function getPointerPoints(originalEvent, changedTouches = false) {
  if (typeof originalEvent.pointerId === "number") {
    return [{
      id: `pointer-${originalEvent.pointerId}`,
      x: originalEvent.clientX,
      y: originalEvent.clientY
    }];
  }

  const touches = changedTouches ? originalEvent.changedTouches : originalEvent.touches;
  if (touches) {
    return [...touches].map((touch) => ({
      id: `touch-${touch.identifier}`,
      x: touch.clientX,
      y: touch.clientY
    }));
  }

  return [{ id: "mouse", x: originalEvent.clientX, y: originalEvent.clientY }];
}

function registerCaption(lightbox) {
  lightbox.on("uiRegister", () => {
    lightbox.pswp.ui.registerElement({
      name: "caption",
      order: 9,
      isButton: false,
      appendTo: "root",
      html: "",
      onInit: (element, pswp) => {
        element.className = "pswp__caption";
        pswp.on("change", () => {
          element.textContent = pswp.currSlide?.data.element?.dataset.pswpCaption || "";
        });
      }
    });
  });
}

function initializeLightbox(image) {
  const lightbox = new PhotoSwipeLightbox({
    gallery: image,
    pswpModule: () => import("https://cdnjs.cloudflare.com/ajax/libs/photoswipe/5.4.4/photoswipe.esm.min.js"),
    allowPanToNext: false,
    arrowKeys: false,
    closeOnVerticalDrag: true
  });
  const activePointers = new Map();
  let dragAxis = null;
  let hasHistoryEntry = false;
  let previousHistoryState = null;

  registerCaption(lightbox);
  image.addEventListener("click", (event) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      window.pswp
    ) {
      return;
    }

    previousHistoryState = window.history.state;
    const historyState = previousHistoryState && typeof previousHistoryState === "object"
      ? { ...previousHistoryState }
      : {};
    historyState.pedalpopPhotoSwipe = true;
    window.history.pushState(historyState, "", window.location.href);
    hasHistoryEntry = true;
  });
  window.addEventListener("popstate", () => {
    if (!hasHistoryEntry) {
      return;
    }

    hasHistoryEntry = false;
    if (lightbox.pswp) {
      lightbox.pswp.close();
    } else {
      lightbox.shouldOpen = false;
    }
  });
  lightbox.on("destroy", () => {
    if (hasHistoryEntry) {
      hasHistoryEntry = false;
      window.history.replaceState(previousHistoryState, "", window.location.href);
    }
  });
  lightbox.on("pointerDown", (event) => {
    for (const point of getPointerPoints(event.originalEvent, true)) {
      activePointers.set(point.id, { ...point, startX: point.x, startY: point.y });
    }

    dragAxis = null;
  });
  lightbox.on("pointerMove", (event) => {
    const points = getPointerPoints(event.originalEvent);
    for (const point of points) {
      const activePointer = activePointers.get(point.id);
      if (activePointer) {
        activePointer.x = point.x;
        activePointer.y = point.y;
      }
    }

    if (activePointers.size !== 1) {
      return;
    }

    const currentSlide = lightbox.pswp.currSlide;
    if (currentSlide && currentSlide.currZoomLevel > currentSlide.zoomLevels.fit) {
      return;
    }

    const [pointerId, activePointer] = activePointers.entries().next().value;
    const point = points.find((currentPoint) => currentPoint.id === pointerId);
    if (!point) {
      event.preventDefault();
      return;
    }

    const deltaX = point.x - activePointer.startX;
    const deltaY = point.y - activePointer.startY;
    if (!dragAxis) {
      if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 10) {
        event.preventDefault();
        return;
      }

      dragAxis = Math.abs(deltaY) > Math.abs(deltaX) ? "y" : "x";
    }

    if (dragAxis === "x") {
      event.preventDefault();
    }
  });
  lightbox.on("pointerUp", (event) => {
    for (const point of getPointerPoints(event.originalEvent, true)) {
      activePointers.delete(point.id);
    }

    dragAxis = null;
    if (activePointers.size === 1) {
      const remainingPointer = activePointers.values().next().value;
      remainingPointer.startX = remainingPointer.x;
      remainingPointer.startY = remainingPointer.y;
    }
  });
  lightbox.init();
}

for (const image of document.querySelectorAll(".bike-image, .order-bike-image")) {
  initializeLightbox(image);
}
