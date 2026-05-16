"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import Badge, { getRoleInfo } from "@/components/siteWidgets/Badge";
import StatBars from "@/components/siteWidgets/StatBars";

export default function PlayerCard({ player, index, onRemove, onEdit }) {
  const r = getRoleInfo(player.role);
  const initials = player.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.03 }}
      className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-200 group relative"
    >
      <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(player)}
          className="p-1 rounded-lg hover:bg-primaryLight text-text/30 hover:text-primary transition-all"
        >
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
        </button>
        <button
          onClick={() => onRemove(player.id)}
          className="p-1 rounded-lg hover:bg-red-50 text-text/30 hover:text-red-500 transition-all"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-xl ${r.color} flex items-center justify-center text-white font-black text-sm flex-shrink-0 shadow-sm`}
        >
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-bold text-sm text-text leading-tight truncate">
              {player.name}
            </p>
            {player.isCaptain && (
              <span className="text-[9px] bg-secondary/20 text-yellow-700 border border-yellow-200 px-1.5 py-0.5 rounded-full font-bold">
                👑 C
              </span>
            )}
            {player.isViceCaptain && (
              <span className="text-[9px] bg-gray-100 text-gray-600 border border-gray-200 px-1.5 py-0.5 rounded-full font-bold">
                VC
              </span>
            )}
          </div>
          <div className="mt-1">
            <Badge role={player.role} />
          </div>
          <div className="mt-1 text-[10px] text-text/40 space-y-0.5">
            {player.battingStyle && <p>🏏 {player.battingStyle}</p>}
            {player.bowlingStyle && player.bowlingStyle !== "N/A" && (
              <p>🎳 {player.bowlingStyle}</p>
            )}
          </div>
        </div>
      </div>
      <StatBars
        batting={player.batting || 50}
        bowling={player.bowling || 50}
        fielding={player.fielding || 50}
      />
    </motion.div>
  );
}
