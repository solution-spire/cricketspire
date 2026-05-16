import { getRoleInfo } from "@/components/siteWidgets/Badge";

export default function DeptCard({ role, players, onSelect, isSelected }) {
  const r = getRoleInfo(role);
  return (
    <button
      onClick={() => onSelect(isSelected ? null : role)}
      className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-200 w-full ${
        isSelected
          ? "border-primary bg-primaryLight shadow-md shadow-primary/10"
          : "border-gray-100 bg-white hover:border-gray-200"
      }`}
    >
      <span className="text-2xl">{r.icon}</span>
      <span
        className={`text-[10px] font-black uppercase tracking-wide text-center ${isSelected ? "text-primary" : "text-text/50"}`}
      >
        {r.label.replace(" ", "\n")}
      </span>
      <span
        className={`text-lg font-black ${isSelected ? "text-primary" : "text-bgDark"}`}
      >
        {players.length}
      </span>
    </button>
  );
}
