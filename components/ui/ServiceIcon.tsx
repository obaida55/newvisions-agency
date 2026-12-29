import React from "react";
import {
  TrendingUp,
  Camera,
  Search,
  Palette,
  Film,
  Code,
  Compass,
  LucideProps,
} from "lucide-react";

interface ServiceIconProps extends LucideProps {
  name: string;
}

export default function ServiceIcon({ name, ...props }: ServiceIconProps) {
  switch (name) {
    case "TrendingUp":
      return <TrendingUp {...props} />;
    case "Camera":
      return <Camera {...props} />;
    case "Search":
      return <Search {...props} />;
    case "Palette":
      return <Palette {...props} />;
    case "Film":
      return <Film {...props} />;
    case "Code":
      return <Code {...props} />;
    default:
      return <Compass {...props} />;
  }
}
