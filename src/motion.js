import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
export function start() {
  const ctx = gsap.context(animate);
  return () => {
    ctx.revert();
    document.querySelectorAll(".btn,.frame").forEach((el) => {
      el.onpointermove = el.onpointerleave = null;
    });
    gsap.killTweensOf(".btn,.frame img");
    gsap.set(".btn,.frame img", { clearProps: "transform" });
  };
}
function animate() {
  gsap.registerPlugin(ScrollTrigger);
  gsap
    .timeline({ defaults: { ease: "power3.out" } })
    .from(".copy h1 span", {
      duration: 0.85,
      clipPath: "inset(0 0 100%)",
      y: 20,
      stagger: 0.09,
    })
    .from(".copy .btn", { duration: 0.6, scale: 0.95 }, 0.2);
  const frame = document.querySelector(".frame");
  gsap.fromTo(
    frame,
    { clipPath: "inset(10% 5% round 36px)" },
    {
      clipPath: "inset(0% 0% round 0px)",
      ease: "none",
      scrollTrigger: {
        trigger: ".cinema",
        start: "top 95%",
        end: "top top",
        scrub: true,
      },
    },
  );
  gsap.fromTo(
    ".frame img",
    { scale: 1.28 },
    {
      scale: 1,
      ease: "none",
      scrollTrigger: {
        trigger: ".cinema",
        start: "top bottom",
        end: "bottom bottom",
        scrub: true,
      },
    },
  );
  gsap.from(".frame div", {
    yPercent: 23,
    ease: "none",
    scrollTrigger: {
      trigger: ".cinema",
      start: "top 70%",
      end: "bottom bottom",
      scrub: true,
    },
  });
  if (matchMedia("(pointer:fine)").matches) {
    document.querySelectorAll(".btn").forEach((el) => {
      el.onpointermove = (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - r.left - r.width / 2) * 0.07,
          y: (e.clientY - r.top - r.height / 2) * 0.14,
          duration: 0.32,
          overwrite: "auto",
        });
      };
      el.onpointerleave = () =>
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.6,
          ease: "elastic.out(1,0.65)",
          overwrite: "auto",
        });
    });
    const img = frame.querySelector("img");
    frame.onpointermove = (e) =>
      gsap.to(img, {
        rotationY: (e.clientX / innerWidth - 0.5) * 8,
        transformPerspective: 1200,
        duration: 1,
        overwrite: "auto",
      });
    frame.onpointerleave = () => gsap.to(img, { rotationY: 0 });
  }
}
