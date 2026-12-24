import { ChartColumn, Library, MapPin, NotebookPen, RotateCcwClock, TrainTrack } from "lucide-react";
import { ViewTransition } from "react";
import type { User } from "@/services/contracts";
import { shouldShowLanding } from "../landing/entry";
import { TrainIcon } from "./icons";
import { ThemeToggle } from "./theme";

const navIcon = { className: "ui-icon", strokeWidth: 1.75, "aria-hidden": true } as const;

export const nav = [
  { id: "station", icon: <TrainTrack {...navIcon} />, label: "Hành trình", mobileLabel: "Hành trình" },
  { id: "library", icon: <Library {...navIcon} />, label: "Thư viện ôn tập", mobileLabel: "Tài liệu" },
  { id: "journal", icon: <NotebookPen {...navIcon} />, label: "Nhật ký học tập", mobileLabel: "Nhật ký" },
  { id: "experiments", icon: <RotateCcwClock {...navIcon} />, label: "Lịch sử chung", mobileLabel: "Lịch sử" },
  { id: "report", icon: <ChartColumn {...navIcon} />, label: "Báo cáo", mobileLabel: "Báo cáo" },
];

type Go = (view: string) => void;

const journeyViews = new Set(["station", "ticket", "lesson", "map", "carriage", "focus", "summary"]);
const navSection = (view: string) => journeyViews.has(view) ? "station" : view;
// These pages already name the current station in their own content.
const stationShownInPage = new Set(["station", "ticket", "map"]);

const pageNames: Record<string, string> = {
  lesson: "Bài học",
  map: "Bản đồ hành trình",
  carriage: "Toa của tôi",
  ticket: "Chuẩn bị",
  focus: "Đang học",
  summary: "Kết quả buổi học",
  account: "Tài khoản",
  admin: "Quản trị",
};

/** The logo opens the landing page, except where there is none or a trip would be cut off. */
export function logoLeavesApp(location: Pick<Location, "protocol">, tripRunning: boolean): boolean {
  return !tripRunning && shouldShowLanding({ protocol: location.protocol, pathname: "/", search: "" });
}

/**
 * The night bar across the top of every page: brand, the five sections and the
 * account controls. On phones the sections drop to a tab bar at the bottom edge.
 */
export function AdventureTopbar({ view, station, firstUseNeedsWorkspace, tripRunning, user, online, authOffline, needsLogin, go }: {
  view: string;
  /** The current station's name; left out while the first-use guide runs. */
  station?: string;
  firstUseNeedsWorkspace: boolean;
  tripRunning: boolean;
  user: User | null;
  online: boolean;
  authOffline: boolean;
  needsLogin: boolean;
  go: Go;
}) {
  return (
    <header className="topbar journey-surface">
      <a
        className="brand"
        href="/"
        aria-label="Viễn Du"
        onClick={(e) => {
          if (logoLeavesApp(window.location, tripRunning)) return;
          e.preventDefault();
          go("station");
        }}
      >
        <span className="brand-icon" aria-hidden="true"><TrainIcon /></span>
        <span className="brand-name">Viễn Du</span>
      </a>
      {/* Phones only: the page name, since the sections sit at the bottom edge there. */}
      <span className="topbar__trail">
        <strong>{nav.find((n) => n.id === view)?.mobileLabel ?? pageNames[view] ?? "Hành trình"}</strong>
      </span>
      <nav aria-label="Điều hướng chính">
        {nav.map((n) => {
          if (firstUseNeedsWorkspace && n.id !== "station") return null;
          const current = navSection(view) === n.id;
          return (
            <button
              key={n.id}
              type="button"
              className={current ? "nav active" : "nav"}
              aria-current={current ? "page" : undefined}
              title={n.label}
              disabled={firstUseNeedsWorkspace}
              onClick={() => go(n.id)}
            >
              {n.icon}
              <span>{n.mobileLabel}</span>
              {/* One named signal, so it slides to the new section instead of jumping. */}
              {current && <ViewTransition name="nav-signal" share="nav-signal">
                <i className="nav__signal" aria-hidden="true" />
              </ViewTransition>}
            </button>
          );
        })}
      </nav>
      <div className="top-actions">
        {station && !stationShownInPage.has(view) && (
          <button type="button" className="topbar-station" aria-label={`Ga hiện tại: ${station}. Mở bản đồ`} onClick={() => go("map")}>
            <MapPin {...navIcon} />
            <span>{station}</span>
          </button>
        )}
        <ThemeToggle />
        <span className={`connection ${online && !authOffline && !needsLogin ? "" : "offline"}`}>
          <i aria-hidden="true" />
          {online && !authOffline && !needsLogin
            ? "Trực tuyến"
            : needsLogin
              ? "Đăng nhập lại"
              : "Mất kết nối"}
        </span>
        <button
          type="button"
          aria-label="Mở tài khoản"
          className="avatar"
          disabled={firstUseNeedsWorkspace}
          onClick={() => go("account")}
        >
          {(user?.name ?? "B")[0]}
        </button>
      </div>
    </header>
  );
}
