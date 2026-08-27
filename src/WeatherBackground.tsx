import React from 'react';
import { motion } from 'motion/react';

type WeatherBackgroundProps = {
  weatherId: number | undefined;
  isDay: boolean;
};

export default function WeatherBackground({ weatherId, isDay }: WeatherBackgroundProps) {
  if (!weatherId) return null;

  // Rain: 200-599
  const isRain = weatherId >= 200 && weatherId <= 599;
  // Snow: 600-699
  const isSnow = weatherId >= 600 && weatherId <= 699;
  // Clouds: 801-804
  const isClouds = weatherId >= 801 && weatherId <= 804;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {isRain && (
        <>
          {Array.from({ length: 40 }).map((_, i) => {
            const delay = Math.random() * 2;
            const duration = 0.5 + Math.random() * 0.5;
            const left = `${Math.random() * 100}%`;
            return (
              <motion.div
                key={`rain-${i}`}
                className="absolute top-0 w-0.5 bg-blue-400/40"
                style={{ left, height: `${10 + Math.random() * 20}px` }}
                initial={{ y: '-10vh' }}
                animate={{ y: '110vh' }}
                transition={{
                  duration,
                  delay,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />
            );
          })}
        </>
      )}

      {isSnow && (
        <>
          {Array.from({ length: 50 }).map((_, i) => {
            const delay = Math.random() * 5;
            const duration = 3 + Math.random() * 4;
            const left = `${Math.random() * 100}%`;
            const size = 4 + Math.random() * 6;
            return (
              <motion.div
                key={`snow-${i}`}
                className="absolute top-0 bg-white/70 rounded-full"
                style={{ left, width: size, height: size }}
                initial={{ y: '-10vh', x: 0 }}
                animate={{ y: '110vh', x: (Math.random() - 0.5) * 100 }}
                transition={{
                  duration,
                  delay,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />
            );
          })}
        </>
      )}

      {isClouds && (
        <>
          {Array.from({ length: 6 }).map((_, i) => {
            const delay = Math.random() * 10;
            const duration = 40 + Math.random() * 40;
            const top = `${Math.random() * 40}%`;
            const width = 150 + Math.random() * 150;
            const height = width * 0.4;
            
            return (
              <motion.div
                key={`cloud-${i}`}
                className="absolute rounded-full filter blur-xl opacity-20 bg-white"
                style={{ top, width, height }}
                initial={{ x: '-20vw' }}
                animate={{ x: '120vw' }}
                transition={{
                  duration,
                  delay,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />
            );
          })}
        </>
      )}
    </div>
  );
}
