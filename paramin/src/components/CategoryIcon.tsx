import { Baby, Droplets, Package, Palette, Pill, Scissors, Smile, Sparkles, SprayCan, Stethoscope, Sun, User, Weight, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  visage: Sparkles,
  solaire: Sun,
  cheveux: Scissors,
  corps: Droplets,
  "bebe-maman": Baby,
  complements: Pill,
  maquillage: Palette,
  homme: User,
  minceur: Weight,
  "bucco-dentaire": Smile,
  parfum: SprayCan,
  materiel: Stethoscope,
  autres: Package,
};

export default function CategoryIcon({ id, className = "h-4 w-4" }: { id: string; className?: string }) {
  const Icon = ICONS[id] || Package;
  return <Icon className={className} aria-hidden />;
}
