import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';

interface GlassCardProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
  active?: boolean;
}

export default function GlassCard({
  children,
  className = '',
  active = false,
  style,
  ...props
}: GlassCardProps) {
  return (
    <View
      className={`rounded-3xl p-4 ${className}`}
      style={[
        styles.baseCard,
        active ? styles.activeCard : styles.inactiveCard,
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  baseCard: {
    borderRadius: 26,
    borderWidth: 1,
  },
  inactiveCard: {
    backgroundColor: '#161922',
    borderColor: '#222634',
  },
  activeCard: {
    backgroundColor: '#1B2032',
    borderColor: '#3B456E',
  },
});
