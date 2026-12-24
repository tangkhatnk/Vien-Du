import type { ReactNode } from "react";
import { FlipClock } from "./FlipClock";
import { ExpandIcon } from "./icons";
import "./quietFocusCanvas.css";

export type QuietFocusCanvasProps = {
  goal: string;
  clockSeconds: number;
  clockLabel: string;
  motionAllowed: boolean;
  status: ReactNode;
  essentialControls: ReactNode;
  warnings?: ReactNode;
  materials?: ReactNode;
  details?: ReactNode;
  /** The train scene. When given it fills the stage, with the goal and clock in its sky. */
  scene?: ReactNode;
};

export function QuietFocusCanvas({
  goal,
  clockSeconds,
  clockLabel,
  motionAllowed,
  status,
  essentialControls,
  warnings,
  materials,
  details,
  scene,
}: QuietFocusCanvasProps) {
  const session = (
    <>
      <header className="quiet-focus-canvas__intro">
        <p className="quiet-focus-canvas__eyebrow">Mục tiêu hiện tại</p>
        <h1 className="quiet-focus-canvas__goal">{goal}</h1>
        <div className="quiet-focus-canvas__status" role="status" aria-label="Trạng thái buổi học">
          {status}
        </div>
      </header>

      <div className="quiet-focus-canvas__clock">
        <FlipClock seconds={clockSeconds} label={clockLabel} motionAllowed={motionAllowed} />
      </div>

      {warnings != null && (
        <div className="quiet-focus-canvas__warnings" aria-live="polite">
          {warnings}
        </div>
      )}

      <div className="quiet-focus-canvas__essentials" role="group" aria-label="Điều khiển buổi học">
        {essentialControls}
      </div>
    </>
  );
  return (
    <section className={`quiet-focus-canvas${scene != null ? " quiet-focus-canvas--scene" : ""}`} aria-label="Buổi học tập trung">
      {scene != null ? (
        <div className="quiet-focus-canvas__stage">
          <div className="quiet-focus-canvas__scene journey-surface">{scene}</div>
          <div className="quiet-focus-canvas__panel journey-surface">{session}</div>
        </div>
      ) : session}

      {(materials != null || details != null) && (
        <div className="quiet-focus-canvas__optional">
          {materials != null && (
            <details className="quiet-focus-canvas__disclosure">
              <summary><ExpandIcon />Tài liệu</summary>
              <div className="quiet-focus-canvas__disclosure-content">{materials}</div>
            </details>
          )}
          {details != null && (
            <details className="quiet-focus-canvas__disclosure">
              <summary><ExpandIcon />Chi tiết buổi học</summary>
              <div className="quiet-focus-canvas__disclosure-content">{details}</div>
            </details>
          )}
        </div>
      )}
    </section>
  );
}
