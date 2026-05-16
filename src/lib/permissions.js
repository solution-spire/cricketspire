import { ROLES, hasMinimumRole, SCORER_ROLES } from "@/config/roles";

export function canScore(user) {
  return user && SCORER_ROLES.includes(user.role);
}

export function canManageTournaments(user) {
  return (
    user &&
    [ROLES.TOURNAMENT_ORGANIZER, ROLES.SUPER_ADMIN].includes(user.role)
  );
}

export function canManageClub(user, club) {
  if (!user || !club) return false;
  if ([ROLES.SUPER_ADMIN, ROLES.GROUP_ADMIN].includes(user.role)) return true;
  const uid = user.id || user._id?.toString();
  if (club.createdBy?.toString() === uid) return true;
  return club.members?.some(
    (m) =>
      m.user?.toString() === uid &&
      ["ADMIN", "CAPTAIN"].includes(m.role)
  );
}

export function canManageTurf(user, turf) {
  if (!user) return false;
  if (user.role === ROLES.SUPER_ADMIN) return true;
  if (user.role !== ROLES.TURF_OWNER) return false;
  return turf?.owner?.toString() === (user.id || user._id?.toString());
}

export function isAdmin(user) {
  return user?.role === ROLES.SUPER_ADMIN;
}

export function getDashboardPath(role) {
  const map = {
    [ROLES.SUPER_ADMIN]: "/admin",
    [ROLES.TURF_OWNER]: "/turf-owner",
    [ROLES.TOURNAMENT_ORGANIZER]: "/dashboard/organizer",
    [ROLES.LIVE_SCORER]: "/dashboard/scorer",
    [ROLES.CLUB_CAPTAIN]: "/dashboard/captain",
    [ROLES.GROUP_ADMIN]: "/dashboard/group-admin",
  };
  return map[role] || "/dashboard";
}

export { hasMinimumRole, ROLES };
