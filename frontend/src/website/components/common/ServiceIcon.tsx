import React from 'react';
import {
  Code2,
  RefreshCw,
  Cloud,
  ShieldCheck,
  Compass,
  Users,
  Database,
  Cpu,
  Layers,
  Lock,
} from 'lucide-react';
import { ServiceItem } from '../../data/services';

const ICON_MAP = {
  Code2,
  RefreshCw,
  Cloud,
  ShieldCheck,
  Compass,
  Users,
  Database,
  Cpu,
  Layers,
  Lock,
};

export const ServiceIcon: React.FC<{ name: ServiceItem['iconName']; className?: string }> = ({
  name,
  className = 'w-6 h-6',
}) => {
  const IconComponent = ICON_MAP[name];
  return <IconComponent className={className} aria-hidden="true" />;
};
