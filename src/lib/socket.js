/**
 * Socket.IO-ready client helpers (server attaches in custom server / route handler).
 */

export const SOCKET_EVENTS = {
  JOIN_MATCH: "match:join",
  LEAVE_MATCH: "match:leave",
  BALL_EVENT: "match:ball",
  SCORE_UPDATE: "match:score",
  UNDO: "match:undo",
  COMMENTARY: "match:commentary",
  VIEWERS: "match:viewers",
};

export function getMatchRoomId(matchId) {
  return `match:${matchId}`;
}

export function createSocketPayload(matchId, event, data) {
  return {
    room: getMatchRoomId(matchId),
    event,
    data,
    timestamp: Date.now(),
  };
}
