import './Butterfly.css';

/** Aurora Butterfly (reference option 1). Local image: no icon-library import. */
export default function Butterfly({ className = '' }) {
  return (
    <img
      className={`aurora-butterfly ${className}`.trim()}
      src="/butterflies/aurora-butterfly.png"
      alt=""
      aria-hidden="true"
      draggable="false"
      decoding="async"
    />
  );
}
