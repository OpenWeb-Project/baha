import React from "react";
import {
  faInbox,
  faHashtag,
  faLayerGroup,
  faUser,
  faPlug,
  faArrowRight,
  faClock,
  faCode,
  faBookOpen,
  faBullseye,
  faCalendarDay,
  faLightbulb,
  faTableCellsLarge,
  faBarsStaggered,
  faMagnifyingGlass,
  faWandMagicSparkles,
  faCircleQuestion,
  faSquareCaretDown,
  faFilter,
  faGear,
  faTableColumns,
  faTableList,
  faCaretDown,
  faXmark,
  faCircleXmark,
  faPlus,
  faAngleDown,
  faAnglesRight,
  faAnglesLeft,
  faEllipsis,
  faArrowUpFromBracket,
  faSitemap,
  faHeart,
  faPaperclip,
  faShapes,
  faFlag,
  faCircleCheck,
  faParagraph,
  faAlignLeft,
  faList,
  faFaceSmile,
  faExpand,
  faCirclePlus,
  faSquare,
} from "@fortawesome/free-solid-svg-icons";
const icons = {
  inbox: faInbox,
  hash: faHashtag,
  layers: faLayerGroup,
  user: faUser,
  plug: faPlug,
  arrow: faArrowRight,
  clock: faClock,
  code: faCode,
  book: faBookOpen,
  strategy: faBullseye,
  release: faCalendarDay,
  idea: faLightbulb,
  feature: faTableCellsLarge,
  roadmap: faBarsStaggered,
  search: faMagnifyingGlass,
  ai: faWandMagicSparkles,
  help: faCircleQuestion,
  select: faSquareCaretDown,
  filter: faFilter,
  settings: faGear,
  columns: faTableColumns,
  rows: faTableList,
  caret: faCaretDown,
  close: faXmark,
  remove: faCircleXmark,
  plus: faPlus,
  down: faAngleDown,
  collapse: faAnglesRight,
  expand: faAnglesLeft,
  more: faEllipsis,
  export: faArrowUpFromBracket,
  tree: faSitemap,
  score: faHeart,
  attach: faPaperclip,
  whiteboard: faShapes,
  flag: faFlag,
  check: faCircleCheck,
  paragraph: faParagraph,
  align: faAlignLeft,
  list: faList,
  smile: faFaceSmile,
  full: faExpand,
  add: faCirclePlus,
  square: faSquare,
};
export function I({ n, size = 13 }) {
  const [w, h, , , path] = icons[n].icon;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={`0 0 ${w} ${h}`}
      fill="currentColor"
    >
      {(Array.isArray(path) ? path : [path]).map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
export function Badge() {
  return (
    <span className="badge">
      <I n="feature" size={8} />
    </span>
  );
}
