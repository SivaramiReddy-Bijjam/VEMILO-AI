export default function LoadingAnimation({ image, label = 'Scanning your object...' }) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <div className="loading__thumb">
        {image && <img src={image} alt="" />}
        <span className="loading__sweep" />
      </div>
      <p>{label}</p>
    </div>
  );
}
