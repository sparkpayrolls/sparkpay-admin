import { useEffect, useRef, useState } from "react";
import { axisSteps, Bar, shortNumber } from "./overview.helpers";

const HEIGHT = 300;
const LEFT = 46;
const TOP = 22;
const BOTTOM = 26;
const BASE = HEIGHT - BOTTOM;
const WIDEST_BAR = 24;
/** Room one label needs before the next one is left out. */
const LABEL_ROOM = 38;
const TIP_WIDTH = 184;
const TIP_HEIGHT = 92;
/** For each line below the figure. */
const TIP_LINE = 20;
const WIDE_TIP = 232;
/** Between the pieces of a stacked bar. */
const PIECE_GAP = 2;
const TIP_GAP = 10;

const changeWords = (value: number, before: Bar) => {
  const percent = (value / before.value - 1) * 100;

  return `${percent < 0 ? "Down" : "Up"} ${Math.abs(percent).toFixed(1)}% on ${
    before.name
  }`;
};

type Props = {
  bars: Bar[];
  /** What the chart shows, for people who cannot see it. */
  title: string;
  format(value: number): string;
  wholeOnly?: boolean;
};

/** One bar for each month or quarter. Point at one, or tab to it, to read it. */
export const VolumeChart = ({ bars, title, format, wholeOnly }: Props) => {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(700);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const measure = () => setWidth(box.current?.clientWidth || 700);
    measure();
    if (typeof ResizeObserver === "undefined" || !box.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(box.current);

    return () => observer.disconnect();
  }, []);
  // another period has other bars
  useEffect(() => setActive(null), [bars]);

  const highest = Math.max(0, ...bars.map(({ value }) => value));
  const steps = axisSteps(highest, wholeOnly);
  const top = steps[steps.length - 1];
  const y = (value: number) =>
    TOP + (BASE - TOP) * (1 - Math.max(0, value) / top);
  const slot = (width - LEFT) / bars.length;
  const barWidth = Math.min(WIDEST_BAR, slot * 0.5);
  const labelRoom =
    Math.max(...bars.map(({ label }) => label.length)) > 4 ? 62 : LABEL_ROOM;
  const every = Math.max(1, Math.ceil(labelRoom / slot));
  const tallest = bars.map(({ value }) => value).lastIndexOf(highest);
  const shown = active === null ? undefined : bars[active];
  const before = active ? bars[active - 1] : undefined;
  const linesOf = ({ parts = [], notes = [] }: Bar) =>
    parts.filter(({ value }) => value > 0).length + notes.length;
  const tipWidth = bars.some(linesOf) ? WIDE_TIP : TIP_WIDTH;
  const barPath = (left: number, from: number, to: number, isTop: boolean) => {
    const round = isTop ? Math.min(4, from - to, barWidth / 2) : 0;

    return `M${left} ${from}V${to + round}q0 -${round} ${round} -${round}h${
      barWidth - 2 * round
    }q${round} 0 ${round} ${round}V${from}z`;
  };
  /** Each piece from the bottom, with where it starts and ends. */
  const piecesOf = (bar: Bar) => {
    const parts = (bar.parts || []).filter(({ value }) => value > 0);
    let below = 0;

    return parts
      .map(({ label, value, color }, i) => {
        const from = y(below) - (i ? PIECE_GAP : 0);
        below += value;

        return {
          label,
          color,
          from,
          to: y(below),
          top: i === parts.length - 1,
        };
      })
      .filter(({ from, to }) => from > to);
  };

  /** Beside its bar, on the side with more room, so the bar stays in view. */
  const tipPlace = (i: number) => {
    const middle = LEFT + slot * (i + 0.5);
    const away = barWidth / 2 + TIP_GAP;
    const left = middle > width / 2 ? middle - away - tipWidth : middle + away;

    return {
      left: Math.max(0, Math.min(width - tipWidth, left)),
      top: Math.max(
        0,
        Math.min(
          y(bars[i].value),
          BASE - TIP_HEIGHT - TIP_LINE * linesOf(bars[i])
        )
      ),
    };
  };

  return (
    <div className="volume-chart" ref={box}>
      <svg
        width="100%"
        height={HEIGHT}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        role="group"
        aria-label={title}
      >
        {steps.map((step) => (
          <g key={step}>
            <line
              className={step ? "volume-chart__line" : "volume-chart__base"}
              x1={LEFT}
              x2={width}
              y1={y(step)}
              y2={y(step)}
            />
            <text x={LEFT - 10} y={y(step) + 4} textAnchor="end">
              {shortNumber(step)}
            </text>
          </g>
        ))}

        {bars.map((bar, i) => {
          const middle = LEFT + slot * (i + 0.5);
          const left = middle - barWidth / 2;

          return (
            <g key={bar.name}>
              <g opacity={active === null || active === i ? 1 : 0.35}>
                {bar.value > 0 && !bar.parts && (
                  <path
                    className="volume-chart__bar"
                    d={barPath(left, BASE, y(bar.value), true)}
                  />
                )}
                {piecesOf(bar).map(({ label, color, from, to, top: isTop }) => (
                  <path
                    key={label}
                    style={{ fill: `var(${color})` }}
                    d={barPath(left, from, to, isTop)}
                  />
                ))}
              </g>
              {i === tallest && highest > 0 && (
                <text
                  className="volume-chart__top"
                  x={Math.min(middle, width - 18)}
                  y={y(bar.value) - 8}
                  textAnchor="middle"
                >
                  {shortNumber(bar.value)}
                </text>
              )}
              {i % every === 0 && (
                <text x={middle} y={HEIGHT - 6} textAnchor="middle">
                  {bar.label}
                </text>
              )}
              {!bar.future && (
                <rect
                  className="volume-chart__hit"
                  x={LEFT + slot * i}
                  y={TOP}
                  width={slot}
                  height={BASE - TOP}
                  tabIndex={0}
                  role="img"
                  aria-label={`${bar.name}: ${format(bar.value)}`}
                  onPointerEnter={() => setActive(i)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                />
              )}
            </g>
          );
        })}
      </svg>

      {shown && active !== null && (
        <div
          className="volume-chart__tip"
          aria-hidden
          style={{ width: tipWidth, ...tipPlace(active) }}
        >
          {shown.name}
          {shown.running && " so far"}
          <strong>{format(shown.value)}</strong>
          {/* a month that is still running is not down on a full one */}
          {!shown.running &&
            before &&
            before.value > 0 &&
            changeWords(shown.value, before)}
          {(shown.parts || [])
            .filter(({ value }) => value > 0)
            .map(({ label, value, color }) => (
              <div key={label} className="volume-chart__tip-line">
                <i style={{ background: `var(${color})` }} />
                {label}
                <span>{format(value)}</span>
              </div>
            ))}
          {(shown.notes || []).map(({ label, value }) => (
            <div key={label} className="volume-chart__tip-line">
              {label}
              <span>{value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
