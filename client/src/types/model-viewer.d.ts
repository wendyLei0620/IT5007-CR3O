declare namespace JSX {
  interface IntrinsicElements {
    'model-viewer': ModelViewerElement;
  }
}

interface ModelViewerElement extends HTMLElement {
  src: string;
  alt: string;
  'camera-controls'?: boolean;
  'auto-rotate'?: boolean;
  'rotation-per-second'?: string;
  'environment-image'?: string;
  exposure?: string;
  'shadow-intensity'?: string;
  'animation-name'?: string;
  ar?: boolean;
}