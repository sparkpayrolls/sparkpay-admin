import { ComponentType, SVGProps } from "react";
import { currentLook } from "./look";

/**
 * SparkPay's own menu icons for the modern look (V-16), the same family as the
 * employer dashboard. Every shape leans like the bolt in the logo. `solid`
 * carries the meaning, `soft` is the lighter half behind it, `line` a stroke.
 */
type Drawing = { soft?: string; solid?: string; line?: string };

export const sparkIcons = {
  overview: {
    solid: "M5.7 3h5.6l-1.9 10.5H3.8zM14.4 11h5.6l-1.8 10h-5.6z",
    soft: "M14 3h7.4l-1 5.5h-7.4zM3.4 16h5.6l-.9 5H2.5z",
  },
  payrolls: {
    soft: "M5.8 2.6h15l-2.4 18.8-2.6-1.7-2.7 1.7-2.5-1.7-2.7 1.7-2.4-1.7-2.2 1.1z",
    line: "M9 15.4l1-8 4.4 8 1-8M7.8 10.3h9.4M7.4 12.9h9.4",
  },
  payrollEmployees: {
    solid:
      "M8.4 3.6a3.6 3.6 0 1 1 0 7.2 3.6 3.6 0 0 1 0-7.2zM4.2 12.6h7.4L10.4 21H1.4z",
    soft: "M14.6 7h7.6l-1.8 14h-7.6z",
    line: "M15.6 11h4M15.1 14.6h4",
  },
  transfers: {
    solid: "M4.4 6h11l.4-3.2L21.6 8l-6.9 5.2.4-3.4H3.9z",
    soft: "M19.6 18h-11l-.4 3.2L2.4 16l6.9-5.2-.4 3.4h11.2z",
  },
  users: {
    solid:
      "M9.6 3.4a3.9 3.9 0 1 1 0 7.8 3.9 3.9 0 0 1 0-7.8zM5.2 13h9.6l1.7 8H1.6z",
    soft: "M16.4 5.2a3.1 3.1 0 1 1-1 6 6 6 0 0 0 1-6zM16.8 13h3.6l2 7h-4z",
  },
  signupInvites: {
    soft: "M4.6 5h17.8l-2 14H2.6z",
    line: "M5 6.4l7.4 6.4 9-6.4",
  },
  companies: {
    solid:
      "M3 21V7.6L13 3v18H9.7v-4.6H6.3V21zM6 9.9v2.3l1.8-.6V9.3zM9.2 8.8v2.3l1.8-.6V8.2z",
    soft: "M14.6 21V9.2L21 12v9z",
  },
  statutoryPayments: {
    solid: "M12.6 2.6l9 4.9-.3 2H2.6l.3-2zM3 18.4h18.2l-.4 3H2.6z",
    soft: "M5.6 11h2.8l-.7 6H4.9zM11 11h2.8l-.7 6h-2.8zM16.4 11h2.8l-.7 6h-2.8z",
  },
  demoBookings: {
    solid:
      "M7.6 2.4h2.6L9.9 5h5.6l.3-2.6h2.6L18.1 5h3.5l-.6 4.4H3.6L4.2 5h3.1z",
    soft: "M3.4 11h17.4l-1.4 10.4H2z",
    line: "M8.4 16.2l2.4 2.2 4.2-4.6",
  },
  hrRequests: {
    solid:
      "M8.8 6.6l.7-3.8h7.4l-.7 3.8h5.4l-.9 5H2.6l.9-5zm2.4 0h2.7l.3-1.7h-2.7z",
    soft: "M2.4 13.4h7.8l-.3 1.9h3.4l.3-1.9h7.2L19.6 20.6H1.8z",
  },
  hrPrices: {
    solid:
      "M12.8 2.6h8.8l-1.4 8.6h-8.8zm3.7 2.2a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8z",
    soft: "M10.6 4.4l-1.3 8.7h8.6l-7.3 8.1-8.2-7.3z",
  },
  hrBills: {
    solid: "M15.6 2.6l5.4 5h-6.2z",
    soft: "M5.6 2.6h8.2l-1 6.8h8l-1.7 12H2.8z",
    line: "M7.2 13h8.8M6.7 16.8h5",
  },
} as const;

export type SparkIconName = keyof typeof sparkIcons;

export const SparkIcon = ({ name }: { name: SparkIconName }) => {
  const { soft, solid, line }: Drawing = sparkIcons[name];

  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      {soft && <path d={soft} fill="currentColor" opacity={0.32} />}
      {solid && <path d={solid} fill="currentColor" fillRule="evenodd" />}
      {line && (
        <path
          d={line}
          stroke="currentColor"
          strokeWidth={2.1}
          strokeLinejoin="bevel"
        />
      )}
    </svg>
  );
};

/** The menu icon for the look in use. */
export const NavIcon = ({
  name,
  legacy: Legacy,
}: {
  name: SparkIconName;
  legacy: ComponentType<SVGProps<SVGSVGElement>>;
}) => (currentLook() === "modern" ? <SparkIcon name={name} /> : <Legacy />);
