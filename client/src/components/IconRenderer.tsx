import React from 'react';
import * as FaIcons from 'react-icons/fa';

interface IconRendererProps extends React.SVGProps<SVGSVGElement> {
  iconName: string;
  size?: number | string;
}

export const IconRenderer: React.FC<IconRendererProps> = ({ iconName, size = 24, ...props }) => {
  // Try to find the icon in react-icons/fa exports
  const IconComponent = (FaIcons as any)[iconName];

  if (!IconComponent) {
    // Fallback icon if not found
    const Fallback = (FaIcons as any)['FaQuestionCircle'];
    if (!Fallback) return null;
    return <Fallback size={size} {...props} />;
  }

  return <IconComponent size={size} {...props} />;
};
