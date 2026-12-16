import { TrainIcon } from "./icons";
export function Heading({
  kicker,
  title,
  text,
}: {
  kicker?: string;
  title: string;
  text: string;
}) {
  return (
    <div className="page-heading">
      <div>
        {kicker && <div className="eyebrow">{kicker}</div>}
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
    </div>
  );
}
export function Empty({
  title,
  text,
  action,
  onClick,
}: {
  title: string;
  text: string;
  action: string;
  onClick: () => void;
}) {
  return (
    <section className="empty panel">
      <span className="empty-icon" aria-hidden="true"><TrainIcon /></span>
      <h2>{title}</h2>
      <p>{text}</p>
      <button className="primary" onClick={onClick}>
        {action}
      </button>
    </section>
  );
}
