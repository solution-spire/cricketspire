"use client";

import { BALL_TYPES } from "@/config/constants";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";

const RUN_BUTTONS = [0, 1, 2, 3, 4, 6];
const EXTRA_BUTTONS = [
  { label: "Wide", type: BALL_TYPES.WIDE },
  { label: "No Ball", type: BALL_TYPES.NO_BALL },
  { label: "Bye", type: BALL_TYPES.BYE },
  { label: "Leg Bye", type: BALL_TYPES.LEG_BYE },
];

export function ScorerConsole({ onBall, strikerId, bowlerId, disabled }) {
  const record = (payload) => {
    if (disabled) return;
    onBall({
      ...payload,
      batsmanId: strikerId,
      bowlerId,
      legalBall: payload.legalBall !== false,
    });
  };

  return (
    <div className="space-y-4 pb-32">
      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
          Runs
        </h3>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {RUN_BUTTONS.map((runs) => (
            <Button
              key={runs}
              variant={runs === 4 || runs === 6 ? "secondary" : "outline"}
              className={cn("min-h-12 text-lg font-bold", runs === 6 && "col-span-1")}
              onClick={() =>
                record({
                  type: BALL_TYPES.RUN,
                  runs,
                  isBoundary: runs === 4,
                  isSix: runs === 6,
                })
              }
              disabled={disabled}
            >
              {runs}
            </Button>
          ))}
          <Button
            variant="primary"
            className="min-h-12"
            onClick={() =>
              record({ type: BALL_TYPES.WICKET, runs: 0, wicketType: "BOWLED" })
            }
            disabled={disabled}
          >
            W
          </Button>
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
          Extras
        </h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {EXTRA_BUTTONS.map(({ label, type }) => (
            <Button
              key={type}
              variant="outline"
              className="min-h-11"
              onClick={() => record({ type, runs: 0, legalBall: false })}
              disabled={disabled}
            >
              {label}
            </Button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default ScorerConsole;


