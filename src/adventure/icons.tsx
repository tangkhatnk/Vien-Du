import type { LucideIcon } from "lucide-react";
import {
  ArrowRight, BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, Circle, Clock, Compass, Eye, EyeOff, Flag, LocateFixed, Maximize2, Minimize2, Mountain, Route, Sparkles,
  Sprout, Star, TrainFront, Undo2, WavesHorizontal, X,
} from "lucide-react";

/** One stroke weight for every UI icon. Decorative: callers give the control its own accessible name. */
const icon = (Glyph: LucideIcon) => () =>
  <Glyph className="ui-icon" strokeWidth={1.75} aria-hidden="true" focusable="false" />;

export const ClockIcon = icon(Clock);
export const SparkIcon = icon(Sparkles);
export const DetourIcon = icon(Undo2);
export const FlagIcon = icon(Flag);
export const CheckIcon = icon(Check);
export const CircleIcon = icon(Circle);
export const CloseIcon = icon(X);
export const ArrowIcon = icon(ArrowRight);
export const PreviousIcon = icon(ChevronLeft);
export const NextIcon = icon(ChevronRight);
export const TrainIcon = icon(TrainFront);
export const PlantIcon = icon(Sprout);
export const BookIcon = icon(BookOpen);
export const StarIcon = icon(Star);
export const CompassIcon = icon(Compass);
export const MountainIcon = icon(Mountain);
export const WaveIcon = icon(WavesHorizontal);
export const LocateIcon = icon(LocateFixed);
export const RouteIcon = icon(Route);
export const ShowIcon = icon(Eye);
export const HideIcon = icon(EyeOff);
export const ExpandIcon = icon(ChevronDown);
export const FullscreenIcon = icon(Maximize2);
export const ExitFullscreenIcon = icon(Minimize2);
