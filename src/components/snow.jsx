"use client";

import { useEffect, useState } from "react";

export default function Snow() {
  const [flakes, setFlakes] = useState([]);

  useEffect(() => {
    const generated = Array.from({ length: 40 }, (_,      id: i,
      left: 100,
      delay: Math.random() *  8 + Math.random() * 10,
3 + Math.random() * 5,
    }));
    setFlakes(generated);
  }, []);

  return (
    <div style={{ position: " 0, pointerEvents: "none", zIndex:       {flakes.map((f) => (
        key={f.id}
          style={{
            position: "absolute",
            left: `${f.left}%`,
            top: "fontSize: f.size,
            color: "white",
0.7,
            animation: `fall f.durationslinear{f.duration}s linearf.durationslinear{s infinite`,
          }}
        >
          ❄
        </span>
      ))}
      <style>{`
        @keyframes fall {
          to { transform: translateY(105vh); }
        }
      `}</style>
    </div>
  );
}
