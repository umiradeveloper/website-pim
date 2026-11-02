import {
  Braces,
  Building2,
  Cloud,
  Compass,
  Cpu,
  Database,
  Factory,
  HardHat,
  MonitorSmartphone,
  Network,
  Route,
  Ruler,
  ShieldCheck,
  Smartphone,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { Division } from '@/lib/types';

export const SERVICE_ICON_MAP: Record<string, { icon: LucideIcon; label: string; division: Division }> = {
  web: { icon: MonitorSmartphone, label: 'Web', division: 'TECHNOLOGY' },
  mobile: { icon: Smartphone, label: 'Mobile', division: 'TECHNOLOGY' },
  cloud: { icon: Cloud, label: 'Cloud', division: 'TECHNOLOGY' },
  api: { icon: Braces, label: 'API', division: 'TECHNOLOGY' },
  shield: { icon: ShieldCheck, label: 'Keamanan', division: 'TECHNOLOGY' },
  data: { icon: Database, label: 'Data', division: 'TECHNOLOGY' },
  network: { icon: Network, label: 'Jaringan', division: 'TECHNOLOGY' },
  cpu: { icon: Cpu, label: 'IoT', division: 'TECHNOLOGY' },
  compass: { icon: Compass, label: 'Konsultasi', division: 'TECHNOLOGY' },
  building: { icon: Building2, label: 'Gedung', division: 'CONSTRUCTION' },
  hardhat: { icon: HardHat, label: 'Lapangan', division: 'CONSTRUCTION' },
  ruler: { icon: Ruler, label: 'Desain', division: 'CONSTRUCTION' },
  zap: { icon: Zap, label: 'MEP', division: 'CONSTRUCTION' },
  factory: { icon: Factory, label: 'Industri', division: 'CONSTRUCTION' },
  route: { icon: Route, label: 'Jalan', division: 'CONSTRUCTION' },
  wrench: { icon: Wrench, label: 'Perawatan', division: 'CONSTRUCTION' },
};

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = SERVICE_ICON_MAP[name]?.icon ?? Cpu;
  return <Icon className={className} aria-hidden="true" strokeWidth={1.6} />;
}

export function DivisionIcon({ division, className }: { division: Division; className?: string }) {
  const Icon = division === 'CONSTRUCTION' ? HardHat : Network;
  return <Icon className={className} aria-hidden="true" strokeWidth={1.6} />;
}
