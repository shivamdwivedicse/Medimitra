/** Slow-drifting colour depth and a perspective floor behind every page. */
export function Backdrop() {
  return (
    <div aria-hidden="true" className="backdrop no-print">
      <i />
      <i />
      <i />
      <b />
    </div>
  );
}
