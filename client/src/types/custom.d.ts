declare namespace JSX {
  interface IntrinsicElements {
    'model-viewer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & {
      src: string;
      alt: string;
      'camera-controls'?: '';
      'auto-rotate'?: '';
      'rotation-per-second'?: string;
      'environment-image'?: string;
      exposure?: string;
      'shadow-intensity'?: string;
      poster?: string;
      loading?: 'eager' | 'lazy';
    }, HTMLElement>;
  }
}