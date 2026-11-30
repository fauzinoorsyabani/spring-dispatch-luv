import { motion } from "framer-motion";

/**
 * Lightweight editorial headline:
 * - One-time smooth staggered entrance per word (not per-character infinite JS loops)
 * - Continuous gentle wind sway handled purely by GPU-composited CSS
 */
export default function WindText({ lines }) {
  let wordIndex = 0;

  return (
    <h1 className="spring-title">
      {lines.map((line, lineIdx) => (
        <span className="spring-line" key={lineIdx}>
          {line.map((segment, segIdx) => {
            const words = segment.text.split(" ");
            return (
              <span key={segIdx}>
                {words.map((word, wIdx) => {
                  const idx = wordIndex++;
                  const content = (
                    <motion.span
                      className="spring-word"
                      key={`${segIdx}-${wIdx}`}
                      initial={{ opacity: 0, y: 18, x: -8 }}
                      animate={{ opacity: 1, y: 0, x: 0 }}
                      transition={{
                        duration: 0.55,
                        delay: idx * 0.08,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {word}
                      {wIdx < words.length - 1 || segIdx < line.length - 1 ? "\u00A0" : ""}
                    </motion.span>
                  );

                  return segment.italic ? (
                    <em key={`${segIdx}-${wIdx}`}>{content}</em>
                  ) : (
                    content
                  );
                })}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}
