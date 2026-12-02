# A visual guide to Baha

[← Overview](../README.md) · [Run locally](getting-started.md) · [Architecture](architecture.md)

Baha helps answer three connected questions: **What outcome do we want? Which work is most valuable? How should we communicate the plan?** The Fredwin Cycling Product sample workspace gives you populated examples instead of an empty screen.

## 1. Understand the direction

![Baha strategy and goals](screenshots/strategy.jpg)

Open **Strategy** and look at the goals. A goal expresses an outcome; an initiative groups work toward that outcome. Read the direction before ranking individual features. For your own product, write the outcome in terms someone outside the delivery team can understand, then connect the relevant work to it.

**Try it:** choose a goal, read its details, and identify which product capability would move it forward. A goal is broader than one feature or release.

## 2. Capture an opportunity

Open **Ideas**. Review the existing feedback before adding your own idea. Give the idea a clear title and describe the problem, who experiences it, and what evidence supports it. When it is ready for planning, use the promotion flow to turn it into a feature.

**Example:** riders want clearer weather warnings before starting a route. Capture the user problem first, then decide whether a notification change is the right response.

## 3. Compare and organize features

![Baha feature board grouped by release](screenshots/features-board.jpg)

Open **Features → Board**. The release columns let you see what is planned together. Open a card to inspect its description and planning fields. Explore **Features → Prioritization** to compare product-value scores before making a sequencing decision.

**Try it:** compare “Navigation for safest routes” and “Track required maintenance.” Read the problem each solves, inspect the priority information, and decide which fits your chosen goal. Edit a sample feature, return to the board, and reload to confirm the change persists.

**What to notice:** a feature is an individual capability; a release groups capabilities into a delivery window. A score helps comparison but does not replace a product decision.

## 4. Communicate timing

![Baha roadmap](screenshots/roadmap.jpg)

Open **Roadmaps** and **Releases**. Use the roadmap to communicate the plan and the release views to inspect dates and scope. The example board includes iOS v4.23, Giro d’Italia Web, and Android v3.24 work.

**Try it:** find a feature from the board in the planning views. Check whether its release timing matches the outcome you want. A useful stakeholder review explains the intended result, the planned scope, and the uncertainty around dates.

## 5. Keep context nearby

Open **Knowledge** to explore documents. Put the problem statement, relevant research, assumptions, and decisions alongside the plan. This helps the next person understand why a feature exists rather than having to reconstruct the conversation.

## 6. Review a suggestion

![Baha Agent inbox with proposed changes](screenshots/agent-inbox.jpg)

Open **Agent inbox** and select a proposal. Read the rationale and compare the before-and-after content. **Apply** updates the local record; **Dismiss** leaves it unchanged; the supported undo flow reverses an applied proposal.

**Try it:** inspect “Clarify weather alert timing.” Confirm that the proposed wording is useful before applying it. These proposals are deterministic examples produced locally. No AI provider, API key, or connected team system is involved.

## An end-to-end example

1. A customer problem is discussed in Slackish.
2. Copy the relevant context into a Baha idea.
3. Connect the opportunity to a goal and decide its priority.
4. Promote it into planned work and choose a release.
5. Use the roadmap to explain the decision.
6. Create corresponding implementation issues in Tessera and copy the planning context into a document.
7. Share the outcome back in Slackish.

The handoffs are manual. Links connect the ecosystem, while each app retains its own data and identity model.

## Useful vocabulary

| Term | Meaning |
| --- | --- |
| Goal | The outcome you want to achieve |
| Initiative | A coordinated area of work supporting a goal |
| Idea | An opportunity or piece of feedback awaiting a decision |
| Feature | A defined capability you can prioritize and plan |
| Release | A group of work with a delivery window |
| Roadmap | A visual communication of planned direction and timing |
| Proposal | A suggested record change that you review before applying |

## Common questions

**Can I use my own data?** Yes, create and edit records locally. For shared team use, implement authentication and remote persistence as described in [hosting](hosting.md).

**Will publishing Baha share my local edits?** No. The application code and bundled starting records are deployed; your current browser's edits are not a shared database.

**Do the agent and connection screens call an AI model or the other apps?** No. The supplied intake is local and deterministic.

**How do I start over?** Use the reset icon in the top banner and confirm **Restore sample data** after preserving anything you want to keep.
