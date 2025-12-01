import React, { useEffect, useState, useRef, useMemo } from 'react';
import { HEART_TEXTS } from '../constants';
import { Point2D, Point3D } from '../types';

export const Heart: React.FC = () => {
  const [points, setPoints] = useState<Point2D[]>([]);
  const requestRef = useRef<number>(0);
  const angleRef = useRef<number>(0);
  
  // Initialize 3D heart points
  const heartPoints3D = useMemo(() => {
    const pts: Point3D[] = [];
    const numPoints = 60; // Total particles
    
    // Parametric equation for a heart
    for (let i = 0; i < numPoints; i++) {
      // Distribute points along the parameter t [0, 2PI]
      // We add some randomness to fill the volume slightly or scatter them
      const t = (Math.PI * 2 * i) / numPoints;
      
      // Basic 2D Heart Curve
      // x = 16sin^3(t)
      // y = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)
      
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      
      // Add multiple layers in Z depth to make it 3D
      // We create 3 layers: -2, 0, 2 to give it "thickness"
      // Or simply randomize Z slightly
      const z = (Math.random() - 0.5) * 10; 

      // We add a scaling factor to make the shape appropriate size
      pts.push({
        x: x, 
        y: y, 
        z: z, 
        text: HEART_TEXTS[i % HEART_TEXTS.length]
      });
      
      // Add some inner points for volume
      if (i % 3 === 0) {
         pts.push({
            x: x * 0.6,
            y: y * 0.6,
            z: z * 2,
            text: HEART_TEXTS[(i + 1) % HEART_TEXTS.length]
         });
      }
    }
    return pts;
  }, []);

  const animate = () => {
    angleRef.current += 0.02; // Rotation speed
    const angle = angleRef.current;
    
    const projectedPoints: Point2D[] = heartPoints3D.map((pt) => {
      // Rotate around Y axis
      // x' = x cos θ + z sin θ
      // z' = -x sin θ + z cos θ
      // y' = y
      
      const rx = pt.x * Math.cos(angle) + pt.z * Math.sin(angle);
      const rz = -pt.x * Math.sin(angle) + pt.z * Math.cos(angle);
      const ry = pt.y;
      
      // Perspective projection
      // fov / (fov + z)
      const fov = 300;
      const scale = fov / (fov + rz + 50); // +50 to move it back from camera
      
      return {
        x: rx * scale * 10, // Multiplier to spread on screen
        y: ry * scale * 10,
        scale: scale,
        opacity: Math.max(0.3, Math.min(1, (rz + 20) / 40 + 0.5)), // Simple depth fog
        text: pt.text
      };
    });
    
    // Sort by scale (approx Z-index) so back elements render first (though for text it matters less)
    projectedPoints.sort((a, b) => a.scale - b.scale);

    setPoints(projectedPoints);
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [heartPoints3D]);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="relative w-0 h-0 flex items-center justify-center">
        {points.map((pt, idx) => (
          <div
            key={idx}
            className="absolute whitespace-nowrap font-bold text-pink-500"
            style={{
              transform: `translate(${pt.x}px, ${pt.y}px) scale(${pt.scale})`,
              opacity: pt.opacity,
              fontSize: '16px',
              textShadow: '0 0 5px rgba(255, 100, 150, 0.8)',
              willChange: 'transform, opacity'
            }}
          >
            {pt.text}
          </div>
        ))}
      </div>
    </div>
  );
};