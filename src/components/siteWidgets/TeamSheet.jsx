"use client";

import { motion } from "framer-motion";
import { Download } from "lucide-react";
import { ROLES } from "../constants/cricket";

export default function TeamSheet({ teamName, players, onClose }) {
  const captain = players.find((p) => p.isCaptain);
  const vc = players.find((p) => p.isViceCaptain);

  const grouped = ROLES.reduce((acc, r) => {
    const ps = players.filter((p) => p.role === r.value);
    if (ps.length) acc.push({ ...r, players: ps });
    return acc;
  }, []);

  const avgRating = (field) =>
    players.length
      ? Math.round(
          players.reduce((s, p) => s + (p[field] || 50), 0) / players.length,
        )
      : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-bgDark/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-bgDark rounded-t-3xl px-6 py-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-secondary rounded-full translate-y-1/2 -translate-x-1/2" />
          </div>
          <div className="relative">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-2xl">🏏</span>
              <span className="text-xs font-bold text-white/40 uppercase tracking-widest">
                CricketSpire
              </span>
            </div>
            <h2 className="text-3xl font-black">{teamName || "My Team"}</h2>
            <p className="text-white/50 text-sm mt-1">
              {players.length} Players · Gully Cricket Squad
            </p>
            <div className="flex gap-4 mt-3">
              {captain && (
                <div className="text-sm">
                  <span className="text-white/40">Captain:</span>{" "}
                  <span className="font-bold text-secondary">
                    👑 {captain.name}
                  </span>
                </div>
              )}
              {vc && (
                <div className="text-sm">
                  <span className="text-white/40">VC:</span>{" "}
                  <span className="font-bold">{vc.name}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="px-6 py-4 border-b border-gray-100">
          <div className="grid grid-cols-3 gap-4">
            {[
              {
                label: "Avg Batting",
                value: avgRating("batting"),
                color: "text-blue-500",
              },
              {
                label: "Avg Bowling",
                value: avgRating("bowling"),
                color: "text-red-500",
              },
              {
                label: "Avg Fielding",
                value: avgRating("fielding"),
                color: "text-green-500",
              },
            ].map((s) => (
              <div
                key={s.label}
                className="text-center bg-bgLight rounded-2xl py-3"
              >
                <div className={`text-2xl font-black ${s.color}`}>
                  {s.value}
                </div>
                <div className="text-[10px] text-text/40 font-semibold uppercase tracking-wide">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Player groups */}
        <div className="px-6 py-4">
          {grouped.map((group, gi) => (
            <div key={group.value} className="mb-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-lg">{group.icon}</span>
                <h4 className="font-black text-sm text-bgDark uppercase tracking-wide">
                  {group.label}s
                </h4>
                <span className="text-[10px] bg-gray-100 text-text/40 px-2 py-0.5 rounded-full font-bold">
                  {group.players.length}
                </span>
              </div>
              <div className="space-y-2">
                {group.players.map((p, i) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: gi * 0.05 + i * 0.03 }}
                    className="flex items-center justify-between bg-bgLight rounded-xl px-4 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-text/20 w-5 text-center">
                        {p.jerseyNo || i + 1}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-bgDark">
                            {p.name}
                          </span>
                          {p.isCaptain && (
                            <span className="text-[9px] text-yellow-600 font-black">
                              👑C
                            </span>
                          )}
                          {p.isViceCaptain && (
                            <span className="text-[9px] text-text/40 font-black">
                              VC
                            </span>
                          )}
                        </div>
                        <div className="flex gap-2 text-[10px] text-text/40">
                          {p.battingStyle && <span>{p.battingStyle}</span>}
                          {p.bowlingStyle && p.bowlingStyle !== "N/A" && (
                            <span>· {p.bowlingStyle}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-3 text-[10px]">
                      <span className="text-blue-500 font-bold">
                        BAT {p.batting}
                      </span>
                      <span className="text-red-500 font-bold">
                        BWL {p.bowling}
                      </span>
                      <span className="text-green-500 font-bold">
                        FLD {p.fielding}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-sm font-bold text-text/50 hover:bg-gray-50 transition-all"
          >
            Close
          </button>
          <button
            onClick={() => window.print()}
            className="flex-1 py-3 rounded-xl bg-bgDark text-white text-sm font-bold hover:bg-bgDark/90 transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Print Sheet
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
