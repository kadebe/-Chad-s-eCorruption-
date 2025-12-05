"use client";

import { cva } from "class-variance-authority";

/**
 * Utility to combine classes with variants
 */
export function cn(...inputs) {
  return inputs.filter(Boolean).join(" ");
}
