"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import styles from "./landing.module.css";

export function FlowConnections() {
  const ref = useRef<SVGSVGElement>(null);
  const [geometry, setGeometry] = useState({
    width: 1,
    height: 1,
    paths: [] as string[],
  });
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current?.parentElement;
    if (!canvas) return;
    const nodes = ["task", "environment", "agent", "checks", "evidence"].map(
      (id) => canvas.querySelector<HTMLElement>(`[data-flow-node="${id}"]`),
    );
    let frame = 0;
    const measure = () => {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || nodes.some((node) => !node)) return;
      const [task, environment, agent, checks, evidence] = nodes.map((node) => {
        const rect = node!.getBoundingClientRect();
        return {
          left: rect.left - bounds.left,
          right: rect.right - bounds.left,
          y: rect.top - bounds.top + rect.height / 2,
        };
      });
      if (!task || !environment || !agent || !checks || !evidence) return;
      const curve = (x1: number, y1: number, x2: number, y2: number) => {
        const mid = (x1 + x2) / 2;
        return `M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`;
      };
      setGeometry({
        width: bounds.width,
        height: bounds.height,
        paths: [
          curve(task.right - 1, task.y, agent.left + 1, agent.y),
          curve(environment.right - 1, environment.y, agent.left + 1, agent.y),
          curve(agent.right - 1, agent.y, checks.left + 1, checks.y),
          curve(agent.right - 1, agent.y, evidence.left + 1, evidence.y),
        ],
      });
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(canvas);
    nodes.forEach((node) => {
      if (node) observer.observe(node);
    });
    schedule();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg
      ref={ref}
      className={styles.flowLines}
      viewBox={`0 0 ${geometry.width} ${geometry.height}`}
      aria-hidden="true"
    >
      {geometry.paths.map((d, index) => (
        <motion.path
          key={index}
          d={d}
          stroke={index < 2 ? "#a5afd0" : "#d5aa8b"}
          initial={{ pathLength: reduced ? 1 : 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{
            duration: reduced ? 0 : 1.2,
            delay: reduced ? 0 : index * 0.12,
          }}
        />
      ))}
    </svg>
  );
}
