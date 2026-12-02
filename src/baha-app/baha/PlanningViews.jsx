import { handleTabArrow } from "./tabNavigation";
import React from "react";
import { RouteLink } from "./Navigation";
import { I } from "../Icons";

const roadmaps = [
  ["roadmaps/starter", "Planner", "roadmap"],
  ["roadmaps/features", "By release", "release"],
  ["roadmaps/now-next-later", "Now, next, later", "columns"],
  ["roadmaps/strategy", "Strategy", "strategy"],
  ["roadmaps/portfolio", "Portfolio", "layers"],
  ["releases/gantt", "Release timeline", "rows"],
];

export function PlanningViews({ route }) {
  const [area] = route.split("/");
  const views =
    area === "roadmaps" || area === "releases"
      ? roadmaps
      : [
          [area + "/board", "Board", "columns"],
          [area + "/list", "List", "rows"],
          [area + "/prioritization", "Prioritization", "list"],
        ];
  return (
    <nav
      onKeyDown={handleTabArrow}
      className="plan-views b-tabs"
      aria-label="Planning views"
    >
      {views.map(([to, name, icon]) => (
        <RouteLink
          key={to}
          to={to}
          tabIndex={route === to ? 0 : -1}
          aria-current={route === to ? "page" : undefined}
        >
          <I n={icon} size={12} />
          {name}
        </RouteLink>
      ))}
    </nav>
  );
}
