export interface PopupData {
  id: number;
  x: number;
  y: number;
  text: string;
  theme: 'blue' | 'pink' | 'purple';
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
  text: string;
}

export interface Point2D {
  x: number;
  y: number;
  scale: number;
  opacity: number;
  text: string;
}