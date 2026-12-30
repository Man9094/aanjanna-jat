"use client";

import { useEffect, useState } from "react";
import {
  Users,
  MapPin,
  GraduationCap,
  Calendar,
  Heart,
  Award,
} from "lucide-react";
import Reveal, { useBidirectionalReveal } from "@/components/shared/Reveal";
import { communityStats } from "@/data/stats";

const iconMap: Record<string, React.ElementType> = {
  users: Users,
  "map-pin": MapPin,
  "graduation-cap": GraduationCap,
  calendar: Calendar,
  heart: Heart,
  award: Award,
};

function AnimatedCounter({ value, suffix }: { value: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const { ref, isVisible, shouldReduceMotion } = useBidirectionalReveal();

  useEffect(() => {
    if (!isVisible) return;
    if (shouldReduceMotion) return;

    const duration = 2000;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current = Math.min(Math.round(increment * step), value);
      setCount(current);

      if (step >= steps) {
        clearInterval(timer);
        setCount(value);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [isVisible, shouldReduceMotion, value]);

  const displayed = shouldReduceMotion ? value : count;

  return (
    <div ref={ref} className="text-3xl md:text-4xl font-bold text-foreground">
      {displayed.toLocaleString()}{suffix}
    </div>
  );
}

export default function StatsCounter() {
  return (
    <section className="py-16 md:py-20 bg-muted/50 pattern-overlay">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {communityStats.map((stat, index) => {
            const Icon = iconMap[stat.icon] || Award;
            return (
              <Reveal
                key={stat.id}
                y={20}
                duration={0.5}
                delay={index * 0.08}
                innerClassName="text-center"
              >
                <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-saffron/10 to-maroon/10 flex items-center justify-center">
                  <Icon size={22} className="text-saffron" />
                </div>
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                <p className="text-sm text-muted-foreground mt-1">
                  {stat.label}
                </p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
