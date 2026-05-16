"use client";

import { motion } from "framer-motion";

function Bar({ val, color, label }) {
  return (
    <div>
      <div className="flex justify-between text-[9px] text-text/40 mb-0.5">
        <span>{label}</span>
        <span className="font-bold">{val}</span>
      </div>
      <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${val}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

export default function StatBars({ batting, bowling, fielding }) {
  return (
    <div className="space-y-1.5 mt-2">
      <Bar val={batting} color="bg-blue-400" label="Batting" />
      <Bar val={bowling} color="bg-red-400" label="Bowling" />
      <Bar val={fielding} color="bg-green-400" label="Fielding" />
    </div>
  );
}
