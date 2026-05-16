"use client";

import { Undo2 } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/utils/cn";

export function UndoButton({ onUndo, disabled, className }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      onClick={onUndo}
      disabled={disabled}
      className={cn(
        "fixed bottom-24 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-white shadow-lg shadow-secondary/40 transition hover:bg-secondary-600 disabled:opacity-40 md:bottom-8 md:right-8",
        className
      )}
      aria-label="Undo last ball"
    >
      <Undo2 className="h-6 w-6" />
    </motion.button>
  );
}

export default UndoButton;
