export const workspace =
  globalThis.__bahaWorkspaceName || "Fredwin Cycling Product (Demo)";
export const statuses = [
  "Under consideration",
  "In design",
  "Ready to develop",
  "In development",
  "Shipped",
  "Will not implement",
];
export const colors = [
  ["#a8ceed", "#f6f9fd"],
  ["#b5a8c2", "#f8f6f9"],
  ["#f8bf86", "#fff9f4"],
  ["#ffde83", "#fffbf1"],
  ["#71ad43", "#f0f6e8"],
  ["#dedede", "#fafafa"],
];
export const releases = [
  { id: 3, name: "iOS v4.23 Release", date: "2026-12-21" },
  { id: 4, name: "Giro d'Italia Web Release", date: "2027-03-01" },
  { id: 5, name: "Android v3.24 Release", date: "2027-05-10" },
  { id: 1, name: "What's next", parking: true },
];
const rows = [
  [10, 3, "Push based weather alerts", 4, 19],
  [14, 3, "Remind users when to fuel during their rides", 4, 14],
  [12, 3, "Track my friends in real-time", 2, 21],
  [11, 3, "Navigation for safest routes", 2, 14],
  [16, 3, "Track required maintenance", 1, 23],
  [17, 3, "Allow a user to give another Kudos", 1, 18],
  [15, 3, "Notify my network when I win a KOM", 0, 6],
  [
    13,
    3,
    'Save "Start" and "Finish" and automatically start/stop tracking',
    0,
    5,
  ],
  [9, 4, "Top level navigation", 1, 14],
  [6, 4, "Live video feed", 0, 20],
  [7, 4, "Language options", 3, 22],
  [5, 4, "Store live interviews", 0, 19],
  [8, 4, "Highlight tour stages", 0, 9],
  [4, 4, "Live dashboard", 0, 5],
  [2, 5, "New marketplace section", 0, 31],
  [3, 5, "Sponsored accomplishments", 0, 23],
  [33, 1, "Highlight supporting Local Bike Shops (LBS)", 4, 0],
  [31, 1, "Replace getting started guide", 0, 0],
  [32, 1, "Syndicate cycling route data", 0, 0],
  [30, 1, "Share places of interest in Italy", 5, 0],
];
export const features = rows.map(([id, release, name, status, score]) => ({
  id,
  release,
  name,
  status,
  score,
  type: "New",
  description:
    id === 10
      ? "In many parts of the world storms pose a real risk to cyclists. The mobile app should be able to alert a rider to an approaching storm via an alert."
      : "",
}));
export const defaultView = {
  row: "None",
  column: "Release",
  query: "",
  status: "All",
  compact: false,
  workspace: true,
};
export function formatDate(date) {
  return date
    ? new Date(date + "T12:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";
}

const mobileInitiative = "DEMO-S-3 Mobile Fredwin Cycling Tracker App upgrades";
const globalInitiative = "DEMO-S-2 Localize into global markets";
const detailRows = [
  [
    2,
    "04/28/2027 — 05/10/2027",
    mobileInitiative,
    "The new tab in the Android app will be for our premier partners to highlight their pro teams and allow fans to buy merchandise.",
  ],
  [
    3,
    "04/23/2027 — 04/30/2027",
    mobileInitiative,
    "As part of the new sponsor friendly features we also want to enable key partners to run promotional events. For example, Sprint Winner is interested in offering cyclists who ride 500km in December 20% off their winter cycling apparel.",
  ],
  [
    4,
    "01/29/2027 — 03/04/2027",
    globalInitiative,
    "Present a live dashboard during racing of the stage and overall results based on in course racing details.",
  ],
  [
    5,
    "03/01/2027 — 04/03/2027",
    globalInitiative,
    "As part of the live video feed -- also present the user with the ability to review past race coverage.",
  ],
  [
    6,
    "02/05/2027 — 02/26/2027",
    globalInitiative,
    "Highlight the video player in the front of the home page.",
  ],
  [
    7,
    "01/09/2027 — 03/27/2027",
    globalInitiative,
    "Allow the user to select English, Italian, or French for the language used throughout the site.",
  ],
  [
    8,
    "03/25/2027 — 05/09/2027",
    globalInitiative,
    "Present a table of the stages and allow the user to drill down into them.",
  ],
  [
    9,
    "01/19/2027 — 01/26/2027",
    globalInitiative,
    "The top level nav on the home page should be:\n\n-> Route\n\n-> Stages\n\n-> Cyclists\n\n-> Live coverage\n\n-> Sponsors",
  ],
  [
    10,
    "12/19/2026 — 12/26/2026",
    mobileInitiative,
    features.find((f) => f.id === 10).description,
  ],
  [
    11,
    "03/13/2027 — 03/20/2027",
    mobileInitiative,
    "Cyclists ride when they can which means they ride at all hours of the day and sometimes night. It's hard to predict the traffic situation. A navigation system where a user could punch in their desired distance, start and end points and it would provide a few routes based on the safest conditions would be fantastic.",
  ],
  [
    12,
    "01/29/2027 — 02/05/2027",
    mobileInitiative,
    "I want to know where my friends are riding and how close they are to me at any given time. This is particularly useful for days when I am a bit late and want to catch up to the group.",
  ],
  [
    13,
    "03/12/2027 — 04/29/2027",
    mobileInitiative,
    "It is very easy to forget to start the mobile app at the beginning of a ride. It would be terrific if the user could set a start and end point and the app (assuming it was running) knew to start and stop based on location.",
  ],
  [
    14,
    "12/19/2026 — 12/26/2026",
    mobileInitiative,
    "On long rides -- hydration and nutrition is critical. We should allow the user to set up alerts so they are notified at regular intervals as to when to drink and eat.",
  ],
  [
    15,
    "01/15/2027 — 02/28/2027",
    mobileInitiative,
    "We provide lists of the fastest times by riders for predefined routes today. Cyclists often compete for the best times and we should spur them on by notifying their network when they achieve a King of the Mountain (KOM).",
  ],
  [
    16,
    "02/05/2027 — 04/02/2027",
    mobileInitiative,
    "We already allow a user to enter their bike and other equipment they use. However, based on that information we should take it to the next step and allow the user to set mileage thresholds which will auto generate alerts to remind them to get their bike serviced.",
  ],
  [
    17,
    "01/18/2027 — 03/11/2027",
    mobileInitiative,
    "Cyclists often ride in groups and like to congratulate one another on a job well done. We should give cyclists the ability to give kudos to others in their network.",
  ],
  [
    30,
    "",
    globalInitiative,
    "Italy is a major cycling destination from folks from around the world. As part of the Giro coverage also highlight routes and places of interest for casual travelers.",
  ],
  [
    31,
    "04/11/2027 — 04/18/2027",
    mobileInitiative,
    "Enhance the mobile getting started guide with a picture diagram that explains how best to get started.",
  ],
  [
    32,
    "04/09/2027 — 05/28/2027",
    "DEMO-S-4 Partner self-serve sponsorship portal and API",
    "Many cities want to make their roads safer and more convenient for cyclists, but they have a problem. They have very little data on where people ride and what influences their choices. We have tons of data that we can make anonymous and sell to these cities.",
  ],
  [
    33,
    "12/01/2026 — 12/27/2026",
    "DEMO-S-1 Enhance Tour de California coverage",
    "Many local bike shops host their own viewing parties and offer their own Tour de California promotions. We should offer them a way to list their promotions as a secondary page in the sponsors area.",
  ],
];
export const demoDetails = new Map(
  detailRows.map(([id, date, initiative, description]) => [
    id,
    { date, initiative, description },
  ]),
);
