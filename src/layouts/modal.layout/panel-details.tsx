import { ReactNode } from "react";

/** What the panel is about, such as the company and its balance. */
export const PanelDetails = ({ items }: { items: [string, ReactNode][] }) => (
  <dl className="panel-details">
    {items.map(([name, value]) => (
      <div key={name}>
        <dt>{name}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);
