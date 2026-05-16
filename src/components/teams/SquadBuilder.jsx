"use client";

import { useState, useCallback } from "react";
import { Search, UserPlus, X, Users } from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function SquadBuilder({ teamId, squad = [], clubId, onUpdated }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [clubOnly, setClubOnly] = useState(!!clubId);
  const [adding, setAdding] = useState(null);

  const squadUserIds = new Set(
    squad.map((s) => s.user?._id?.toString() || s.user?.toString()).filter(Boolean)
  );

  const searchUsers = useCallback(async () => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const params = new URLSearchParams({ q: query.trim() });
      if (clubOnly && clubId) params.set("clubId", clubId);
      const res = await api.get(`/users/search?${params}`);
      setResults(res.data.users || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSearching(false);
    }
  }, [query, clubOnly, clubId]);

  const addPlayer = async (user) => {
    setAdding(user.id);
    try {
      await api.post(`/teams/${teamId}/squad`, {
        userId: user.id,
        isBench: false,
      });
      toast.success(`${user.displayName} added to squad`);
      setQuery("");
      setResults([]);
      onUpdated?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAdding(null);
    }
  };

  const removePlayer = async (userId) => {
    try {
      await api.delete(`/teams/${teamId}/squad?userId=${userId}`);
      toast.success("Removed from squad");
      onUpdated?.();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <h3 className="mb-1 flex items-center gap-2 font-semibold">
          <Search className="h-5 w-5 text-primary" />
          Find players on CricketSpire
        </h3>
        <p className="mb-4 text-sm text-muted">
          Search by name or email. Players must have an account on this platform.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            className="input-field flex-1"
            placeholder="Search name or email…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), searchUsers())}
          />
          <Button variant="primary" onClick={searchUsers} loading={searching}>
            Search
          </Button>
        </div>

        {clubId && (
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={clubOnly}
              onChange={(e) => setClubOnly(e.target.checked)}
              className="rounded border-border text-primary"
            />
            Only show members of my club
          </label>
        )}

        {results.length > 0 && (
          <ul className="mt-4 max-h-64 space-y-2 overflow-y-auto rounded-xl border border-border bg-background p-2">
            {results.map((user) => {
              const inSquad = squadUserIds.has(user.id);
              return (
                <li
                  key={user.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-card px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{user.displayName}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                    <p className="text-xs text-primary">Rating {user.rating}</p>
                  </div>
                  {inSquad ? (
                    <span className="shrink-0 text-xs font-medium text-muted">In squad</span>
                  ) : (
                    <Button
                      variant="outline"
                      className="shrink-0 gap-1 py-1.5 text-xs"
                      loading={adding === user.id}
                      onClick={() => addPlayer(user)}
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Add
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card>
        <h3 className="mb-3 flex items-center gap-2 font-semibold">
          <Users className="h-5 w-5 text-secondary" />
          Current squad ({squad.length})
        </h3>
        {squad.length === 0 ? (
          <p className="text-sm text-muted">
            No players yet. Search above and tap Add for each player.
          </p>
        ) : (
          <ul className="space-y-2">
            {squad.map((s, i) => {
              const uid = s.user?._id?.toString() || s.user?.toString();
              const name =
                s.player?.displayName || s.user?.name || "Player";
              return (
                <li
                  key={uid || i}
                  className="flex items-center justify-between rounded-lg bg-background px-3 py-2 text-sm"
                >
                  <span>
                    {name}
                    {s.isCaptain && (
                      <span className="ml-2 text-xs font-semibold text-secondary">(C)</span>
                    )}
                    {s.isBench && (
                      <span className="ml-1 text-xs text-muted">Bench</span>
                    )}
                  </span>
                  {uid && (
                    <button
                      type="button"
                      onClick={() => removePlayer(uid)}
                      className="rounded-lg p-1 text-muted hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
