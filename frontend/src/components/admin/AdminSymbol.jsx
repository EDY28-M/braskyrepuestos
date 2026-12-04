import gauge from "../../assets/fluent/gauge.svg?url";
import chartMultiple from "../../assets/fluent/chart-multiple.svg?url";
import briefcase from "../../assets/fluent/briefcase.svg?url";
import library from "../../assets/fluent/library.svg?url";
import ribbonStar from "../../assets/fluent/ribbon-star.svg?url";
import peopleTeam from "../../assets/fluent/people-team.svg?url";
import peopleCommunity from "../../assets/fluent/people-community.svg?url";
import settingsArt from "../../assets/fluent/settings.svg?url";
import link from "../../assets/fluent/link.svg?url";
import checkmarkCircle from "../../assets/fluent/checkmark-circle.svg?url";
import warning from "../../assets/fluent/warning.svg?url";
import clipboardTask from "../../assets/fluent/clipboard-task.svg?url";
import documentFolder from "../../assets/fluent/document-folder.svg?url";
import drafts from "../../assets/fluent/drafts.svg?url";
import lockClosed from "../../assets/fluent/lock-closed.svg?url";

/**
 * Iconografía del panel: ilustraciones SVG oficiales de Microsoft Fluent Color
 * (MIT), servidas localmente. Solo se incluyen los iconos que el panel usa.
 */
const symbols = {
  overview: gauge,
  metrics: chartMultiple,
  products: briefcase,
  categories: library,
  brands: ribbonStar,
  featured: ribbonStar,
  users: peopleTeam,
  team: peopleTeam,
  sellers: peopleCommunity,
  security: lockClosed,
  settings: settingsArt,
  filter: settingsArt,
  catalog: link,
  published: checkmarkCircle,
  "missing-image": warning,
  warning,
  forms: clipboardTask,
  documents: documentFolder,
  drafts,
};

const tones = {
  overview: "blue",
  metrics: "violet",
  products: "blue",
  categories: "violet",
  brands: "amber",
  featured: "amber",
  users: "green",
  team: "green",
  sellers: "teal",
  security: "violet",
  settings: "slate",
  filter: "blue",
  catalog: "teal",
  published: "green",
  "missing-image": "amber",
  warning: "amber",
  forms: "blue",
  documents: "amber",
  drafts: "slate",
};

export default function AdminSymbol({
  name,
  size = 20,
  className = "",
  tile = false,
  tone,
}) {
  const src = symbols[name] || symbols.products;
  const image = (
    <img
      className={`admin-symbol ${className}`}
      src={src}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      draggable="false"
    />
  );
  if (!tile) return image;
  return (
    <span className={`admin-symbol-tile tone-${tone || tones[name] || "blue"}`}>
      {image}
    </span>
  );
}
