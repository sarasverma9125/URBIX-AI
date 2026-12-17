
import { motion } from "framer-motion";
import "./AmbientBackground.css";

const particles = [
  { left: "8%", top: "18%", delay: 0 },
  { left: "22%", top: "72%", delay: 1.2 },
  { left: "38%", top: "30%", delay: 2.1 },
  { left: "54%", top: "82%", delay: 0.7 },
  { left: "69%", top: "20%", delay: 1.8 },
  { left: "83%", top: "62%", delay: 0.4 },
  { left: "94%", top: "36%", delay: 2.5 },
];

export default function AmbientBackground() {
  return (
    <div className="ambient-background" aria-hidden="true">
      <div className="ambient-grid" />

      <motion.div
        className="ambient-glow ambient-glow-one"
        animate={{
          x: [0, 35, -20, 0],
          y: [0, 25, -15, 0],
          scale: [1, 1.12, 0.96, 1],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <motion.div
        className="ambient-glow ambient-glow-two"
        animate={{
          x: [0, -30, 20, 0],
          y: [0, -20, 25, 0],
        }}
        transition={{
          duration: 27,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {particles.map((particle, index) => (
        <motion.span
          key={index}
          className="ambient-particle"
          style={{
            left: particle.left,
            top: particle.top,
          }}
          animate={{
            y: [0, -18, 0],
            opacity: [0.15, 0.65, 0.15],
          }}
          transition={{
            duration: 5 + (index % 3),
            delay: particle.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
