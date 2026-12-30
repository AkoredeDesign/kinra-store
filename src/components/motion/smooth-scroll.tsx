"use client";

import { useEffect } from "react";
import { startSmoothScroll } from "@/lib/smooth-scroll";

export function SmoothScroll() {
  useEffect(startSmoothScroll, []);
  return null;
}
