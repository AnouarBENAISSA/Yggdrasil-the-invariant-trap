import { useEffect, useRef } from "react";

export default function Background() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    const x = cv.getContext("2d");
    let W,
      H,
      nodes = [],
      raf;

    const sz = () => {
      W = cv.width = innerWidth;
      H = cv.height = innerHeight;
      nodes = Array.from({ length: 70 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.25,
        vy: 0.15 + Math.random() * 0.35,
        r: 1 + Math.random() * 2,
      }));
    };
    sz();
    addEventListener("resize", sz);

    const loop = () => {
      x.clearRect(0, 0, W, H);
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.y > H) {
          n.y = -5;
          n.x = Math.random() * W;
        }
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j],
            d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) {
            x.strokeStyle = "rgba(61,220,90," + 0.18 * (1 - d / 130) + ")";
            x.beginPath();
            x.moveTo(a.x, a.y);
            x.lineTo(a.x, b.y);
            x.lineTo(b.x, b.y);
            x.stroke();
          }
        }
        x.strokeStyle = "rgba(125,255,106,.55)";
        x.beginPath();
        x.arc(a.x, a.y, a.r + 1.5, 0, 7);
        x.stroke();
      }
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", sz);
    };
  }, []);

  return <canvas ref={ref} className="fixed inset-0 z-0" />;
}
