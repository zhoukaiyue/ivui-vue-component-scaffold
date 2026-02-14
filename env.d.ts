/// <reference types="vite/client" />

declare const __PREVIEW_ENTRY__: string;

interface Window {
  BMapGL?: {
    Map: new (container: string, opts?: object) => unknown;
    Point: new (lng: number, lat: number) => unknown;
    Icon: new (url: string, size: { width?: number; height?: number }) => unknown;
    Size: new (width: number, height: number) => unknown;
    Marker: new (point: unknown, opts?: object) => unknown;
    [key: string]: unknown;
  };
}
