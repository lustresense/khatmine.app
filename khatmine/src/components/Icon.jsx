/**
 * Icon.jsx — Curated named re-exports of Lucide icons.
 * 
 * IMPORTANT: Only import icons actually used in the app.
 * This allows Vite/Rollup to tree-shake unused icons and
 * dramatically reduces the production bundle size.
 * 
 * To add a new icon: import it here and add to the map below.
 */
import {
  AlertCircle, ArrowLeft, ArrowRight, BarChart3,
  BookOpen, Bookmark, Briefcase, Calendar, CalendarCheck,
  CalendarDays, CalendarPlus, CheckCircle, CheckCircle2,
  ChevronDown, ChevronLeft, ChevronRight, ChevronUp,
  Circle, Clock, CloudSun, Coffee, FileText,
  Globe, GraduationCap, HandHeart, Hash, Info,
  Languages, LayoutDashboard, LogOut, Menu, Minus,
  Moon, MoonStar, MousePointerClick, Palette, Plus,
  RotateCcw, Scale, Settings2, ShoppingBag, Sparkles,
  SlidersHorizontal, Store, Sun, Sunrise, Sunset,
  Target, TrendingUp, User, X
} from "lucide-react";

const ICON_MAP = {
  AlertCircle, ArrowLeft, ArrowRight, BarChart3,
  BookOpen, Bookmark, Briefcase, Calendar, CalendarCheck,
  CalendarDays, CalendarPlus, CheckCircle, CheckCircle2,
  ChevronDown, ChevronLeft, ChevronRight, ChevronUp,
  Circle, Clock, CloudSun, Coffee, FileText,
  Globe, GraduationCap, HandHeart, Hash, Info,
  Languages, LayoutDashboard, LogOut, Menu, Minus,
  Moon, MoonStar, MousePointerClick, Palette, Plus,
  RotateCcw, Scale, Settings2, ShoppingBag, Sparkles,
  SlidersHorizontal, Store, Sun, Sunrise, Sunset,
  Target, TrendingUp, User, X
};

// Renders a Lucide icon by name string. Fallback to Circle if not found.
export default function Icon({ name, size = 20, color, strokeWidth = 2, ...props }) {
  const LucideIcon = ICON_MAP[name];
  if (!LucideIcon) {
    if (import.meta.env.DEV) {
      console.warn(`[Icon] Unknown icon: "${name}". Add it to Icon.jsx ICON_MAP.`);
    }
    return <Circle size={size} color={color} strokeWidth={strokeWidth} {...props} />;
  }
  return <LucideIcon size={size} color={color} strokeWidth={strokeWidth} {...props} />;
}
