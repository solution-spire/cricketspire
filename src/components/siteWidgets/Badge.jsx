import { ROLES } from "../constants/cricket";

export function getRoleInfo(value) {
  return ROLES.find((r) => r.value === value) || ROLES[0];
}

export default function Badge({ role }) {
  const r = getRoleInfo(role);
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${r.light}`}
    >
      <span>{r.icon}</span>
      {r.label}
    </span>
  );
}
