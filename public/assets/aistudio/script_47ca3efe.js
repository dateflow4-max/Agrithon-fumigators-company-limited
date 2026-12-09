/* Five services: scroll-driven horizontal track + counter + optional photos */
(function () {
  const sec = document.getElementById("services");
  const track = document.getElementById("htrack");
  const count = document.getElementById("hcount");
  if (!sec || !track) return;
  const total = track.children.length;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Use a photo for each card only if the image file exists in images/ */
  document.querySelectorAll(".svc[data-img]").forEach(card => {
    const img = new Image();
    img.onload = () => {
      card.style.backgroundImage = `url('${card.dataset.img}')`;
      card.classList.add("photo");
    };
    img.src = card.dataset.img;
  });

  function update() {
    const r = sec.getBoundingClientRect();
    const range = sec.offsetHeight - innerHeight;
    const p = Math.min(Math.max(-r.top / range, 0), 1);
    if (!reduce) {
      track.style.transform = `translate3d(${-p * (track.scrollWidth - innerWidth + 96)}px,0,0)`;
    }
    const i = Math.min(total, Math.round(p * (total - 1)) + 1);
    if (count) count.textContent = `${String(i).padStart(2, "0")} / 0${total}`;
  }
  addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  addEventListener("resize", update);
  update();
})();
