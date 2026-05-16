export const ROLES = {
  USER: "USER",
  GROUP_ADMIN: "GROUP_ADMIN",
  CLUB_CAPTAIN: "CLUB_CAPTAIN",
  TOURNAMENT_ORGANIZER: "TOURNAMENT_ORGANIZER",
  LIVE_SCORER: "LIVE_SCORER",
  TURF_OWNER: "TURF_OWNER",
  SUPER_ADMIN: "SUPER_ADMIN",
};

export const ROLE_HIERARCHY = [
  ROLES.USER,
  ROLES.GROUP_ADMIN,
  ROLES.CLUB_CAPTAIN,
  ROLES.LIVE_SCORER,
  ROLES.TOURNAMENT_ORGANIZER,
  ROLES.TURF_OWNER,
  ROLES.SUPER_ADMIN,
];

export function hasMinimumRole(userRole, requiredRole) {
  const userIdx = ROLE_HIERARCHY.indexOf(userRole);
  const requiredIdx = ROLE_HIERARCHY.indexOf(requiredRole);
  if (userIdx === -1 || requiredIdx === -1) return false;
  return userIdx >= requiredIdx;
}

export const SCORER_ROLES = [
  ROLES.LIVE_SCORER,
  ROLES.TOURNAMENT_ORGANIZER,
  ROLES.CLUB_CAPTAIN,
  ROLES.SUPER_ADMIN,
];
