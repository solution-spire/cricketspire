"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { X, ChevronDown, AlertCircle } from "lucide-react";
import { BATTING_STYLES, BOWLING_STYLES, ROLES } from "../constants/cricket";

export default function PlayerModal({ player, onSave, onClose }) {
  const [form, setForm] = useState(
    player || {
      name: "",
      role: "batsman",
      battingStyle: "Right Hand",
      bowlingStyle: "N/A",
      batting: 50,
      bowling: 30,
      fielding: 60,
      isCaptain: false,
      isViceCaptain: false,
      jerseyNo: "",
    },
  );
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Player name is required";
    if (form.name.trim().length > 30) e.name = "Name too long (max 30 chars)";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    onSave({ ...form, id: form.id || Date.now() });
  };

  const Slider = ({ label, field, color }) => (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-xs font-semibold text-text/60">{label}</span>
        <span className={`text-xs font-black ${color}`}>{form[field]}</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={form[field]}
        onChange={(e) => set(field, Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white"
      />
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-bgDark/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        className="bg-white rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-3xl z-10">
          <div>
            <h3 className="font-black text-lg text-bgDark">
              {player ? "Edit Player" : "Add Player"}
            </h3>
            <p className="text-xs text-text/40">Fill in the details below</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-text/40" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="text-xs font-bold text-text/60 mb-1.5 block">
                Player Name *
              </label>
              <input
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Rohit Sharma"
                className={`w-full px-4 py-3 text-sm rounded-xl border bg-bgLight text-bgDark placeholder:text-text/30 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all ${errors.name ? "border-red-400 ring-2 ring-red-100" : "border-gray-200"}`}
              />
              {errors.name && (
                <p className="text-red-500 text-[10px] mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.name}
                </p>
              )}
            </div>
            <div>
              <label className="text-xs font-bold text-text/60 mb-1.5 block">
                Jersey #
              </label>
              <input
                value={form.jerseyNo}
                onChange={(e) => set("jerseyNo", e.target.value)}
                placeholder="#18"
                className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 bg-bgLight text-bgDark placeholder:text-text/30 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-text/60 mb-2 block">
              Role
            </label>
            <div className="grid grid-cols-2 gap-2">
              {ROLES.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => set("role", r.value)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${form.role === r.value ? "border-primary bg-primaryLight text-primary" : "border-gray-100 bg-bgLight text-text/60 hover:border-gray-200"}`}
                >
                  <span>{r.icon}</span>
                  <span className="text-xs">{r.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: "Batting Style",
                field: "battingStyle",
                options: BATTING_STYLES,
              },
              {
                label: "Bowling Style",
                field: "bowlingStyle",
                options: BOWLING_STYLES,
              },
            ].map(({ label, field, options }) => (
              <div key={field}>
                <label className="text-xs font-bold text-text/60 mb-1.5 block">
                  {label}
                </label>
                <div className="relative">
                  <select
                    value={form[field]}
                    onChange={(e) => set(field, e.target.value)}
                    className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 bg-bgLight text-bgDark appearance-none focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all pr-9 cursor-pointer"
                  >
                    {options.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text/40 pointer-events-none" />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-bgLight rounded-2xl p-4 space-y-4">
            <p className="text-xs font-bold text-text/60 uppercase tracking-wider">
              Player Ratings
            </p>
            <Slider label="Batting" field="batting" color="text-blue-500" />
            <Slider label="Bowling" field="bowling" color="text-red-500" />
            <Slider label="Fielding" field="fielding" color="text-green-500" />
          </div>

          <div className="flex gap-3">
            {[
              { field: "isCaptain", label: "👑 Captain" },
              { field: "isViceCaptain", label: "VC Vice Captain" },
            ].map(({ field, label }) => (
              <button
                key={field}
                type="button"
                onClick={() => set(field, !form[field])}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 text-sm font-bold transition-all ${form[field] ? "border-secondary bg-yellow-50 text-yellow-700" : "border-gray-100 bg-bgLight text-text/50 hover:border-gray-200"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-sm font-bold text-text/50 hover:bg-gray-50 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
          >
            {player ? "Save Changes" : "Add Player"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
