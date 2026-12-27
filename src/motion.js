import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
export function start(lite) {
  gsap.registerPlugin(ScrollTrigger);
  const journey = document.querySelector(".journey");
  const frame = journey.querySelector(".frame");
  const curtain = document.createElement("div");
  curtain.className = "curtain";
  const mm = gsap.matchMedia();
  const intro = gsap.context(() => {
    gsap
      .timeline({ defaults: { ease: "power3.out" } })
      .from(".copy h1 span", {
        duration: 1.04,
        clipPath: "inset(0 0 100%)",
        yPercent: 14,
        stagger: 0.085,
        clearProps: "clipPath,transform",
      })
      .from(
        ".copy p,.copy a",
        { duration: 0.66, opacity: 0, stagger: 0.09, clearProps: "opacity" },
        0.17,
      )
      .from(
        ".base",
        { duration: 0.7, opacity: 0, clearProps: "opacity" },
        0.28,
      );
  });
  mm.add("(min-width:741px) and (min-height:640px)", () => {
    journey.classList.add("immersive");
    journey.querySelector(".cinema").before(curtain);
    curtain.append(frame);
    const hero = journey.querySelector(".hero");
    const base = hero.querySelector(".base");
    function layers(progress) {
      base.inert = progress > 0.12;
      curtain.inert = progress < 0.67;
      hero.inert = progress > 0.38;
    }
    layers(0);
    const tl = gsap.timeline({
      scrollTrigger: {
        onUpdate: (s) => layers(s.progress),
        trigger: journey,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        invalidateOnRefresh: true,
      },
      defaults: { ease: "none" },
    });
    tl.to(".copy", { yPercent: -32, opacity: 0, duration: 0.48 }, 0)
      .to(".base", { opacity: 0, duration: 0.12 }, 0)
      .fromTo(
        curtain,
        lite
          ? { opacity: 0, clipPath: "none" }
          : { clipPath: "circle(0vmax at 72% 40%)" },
        {
          ...(lite
            ? { opacity: 1, clipPath: "none" }
            : { clipPath: "circle(105vmax at 72% 40%)" }),
          duration: 0.64,
          ease: "power2.inOut",
        },
        0.14,
      )
      .fromTo(
        ".frame img",
        { scale: lite ? 1 : 1.45 },
        { scale: 1, duration: 0.95 },
        0,
      )
      .from(".frame>div", { yPercent: 16, opacity: 0, duration: 0.31 }, 0.48);
    return () => {
      hero.inert = false;
      base.inert = false;
      journey.classList.remove("immersive");
      journey.querySelector(".cinema").append(frame);
      curtain.remove();
    };
  });
  mm.add("(max-width:740px)", () => {
    gsap.from(".frame img", {
      scale: lite ? 1 : 1.26,
      ease: "none",
      scrollTrigger: {
        trigger: frame,
        start: "top bottom",
        end: "bottom bottom",
        scrub: true,
      },
    });
  });
  const compare = gsap.context(() =>
    gsap.from(".compare", {
      clipPath: "inset(9% 5% round 36px)",
      ease: "none",
      scrollTrigger: {
        trigger: ".compare",
        start: "top 95%",
        end: "top 18%",
        scrub: true,
      },
    }),
  );
  mm.add("(pointer:fine)", () => {
    const buttons = [...document.querySelectorAll(".btn")];
    for (const el of buttons) {
      el.onpointermove = (e) => {
        const box = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - box.left - box.width / 2) * 0.1,
          y: (e.clientY - box.top - box.height / 2) * 0.17,
          duration: 0.28,
          overwrite: "auto",
        });
      };
      el.onpointerleave = () =>
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.6,
          ease: "elastic.out(1,.7)",
          overwrite: "auto",
        });
    }
    return () => {
      for (const el of buttons) el.onpointermove = el.onpointerleave = null;
      gsap.killTweensOf(buttons);
      gsap.set(buttons, { clearProps: "transform" });
    };
  });
  return () => {
    mm.revert();
    intro.revert();
    compare.revert();
  };
}
