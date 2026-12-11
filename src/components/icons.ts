import {
  Zap,
  BookOpen,
  Camera,
  Map,
  Mic,
  Heart,
  Moon,
  Lightbulb,
  Sun,
  Image as ImageIcon,
  Layers,
  MapPin,
  Video,
  Music,
  type LucideIcon,
} from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  flash: Zap,
  book: BookOpen,
  camera: Camera,
  map: Map,
  mic: Mic,
  heart: Heart,
  moon: Moon,
  bulb: Lightbulb,
  sun: Sun,
  image: ImageIcon,
  albums: Layers,
  location: MapPin,
  video: Video,
  music: Music,
};

export function iconFor(name?: string): LucideIcon {
  return (name && MAP[name]) || BookOpen;
}
