import { config } from "../helpers/config";
import { currentLook, Look, saveLook } from "./look";

const LOOKS: { look: Look; label: string }[] = [
  { look: "legacy", label: "Legacy" },
  { look: "modern", label: "Modern" },
];

/** V-16: lets testers switch between the two looks on staging. */
export const LookTabs = ({
  reload = () => window.location.reload(),
}: {
  reload?: () => void;
}) => {
  if (!config().lookTabs) return null;
  const current = currentLook();

  return (
    <div className="look-tabs" role="group" aria-label="Choose a look">
      {LOOKS.map(({ look, label }) => (
        <button
          key={look}
          type="button"
          aria-pressed={look === current}
          onClick={() => {
            if (look === current) return;
            saveLook(look);
            reload();
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
};
