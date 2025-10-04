import { CreditCard, Code, Server, Bug, Database, Search, Layers } from 'lucide-react';

const iconMap = {
  CreditCard,
  Code,
  Server,
  Bug,
  Database,
  Search,
  Layers,
};

interface Props {
  name: string;
  className?: string;
}

export function Icon({ name, className = "w-6 h-6" }: Props) {
  const IconComponent = iconMap[name as keyof typeof iconMap];

  if (!IconComponent) {
    return <div className={className}>{name}</div>;
  }

  return <IconComponent className={className} />;
}
