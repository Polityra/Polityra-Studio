"use client";

import { useEffect } from "react";

const styles = {
  title: [
    "color: #ff1f1f",
    "font-size: 72px",
    "font-weight: 900",
    "font-family: system-ui, sans-serif",
    "-webkit-text-stroke: 1px #000",
  ].join(";"),
  warning: [
    "color: #fff",
    "background: #d60000",
    "font-size: 28px",
    "font-weight: 700",
    "font-family: system-ui, sans-serif",
    "padding: 10px 16px",
    "border-radius: 8px",
  ].join(";"),
  info: [
    "font-size: 18px",
    "font-family: system-ui, sans-serif",
    "padding: 8px 0",
  ].join(";"),
};

let shown = false;

export function ConsoleWarning() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || shown) return;
    shown = true;

    console.log("%cSTOP!", styles.title);
    console.log("%cDON'T PASTE ANYTHING HERE IF SOMEONE TOLD YOU TO.", styles.warning);
    console.log("%cIt could be a scam that gives them access to your account and data.", styles.info);
  }, []);

  return null;
}