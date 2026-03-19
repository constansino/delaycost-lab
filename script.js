const samplePreset = {
  problem:
    "Inbound demo volume is fine, but weak qualification is wasting sales time and slowing close rate.",
  team: "Sales team and growth lead",
  kpi: "Qualified demos booked per month",
  monthlyValue: "12000",
  delayWeeks: "6",
  offer: "Messaging rewrite plus qualification funnel refresh",
  blocker: "Waiting on leadership alignment",
  tone: "direct"
};

const toneMap = {
  direct: {
    angle: "Name the cost of waiting in simple numbers and link it to one next decision.",
    opener: "I wanted to quantify the cost of waiting here"
  },
  strategic: {
    angle: "Frame the delay as a compounding revenue drag, not a one-time inconvenience.",
    opener: "I wanted to put a clearer decision frame around this"
  },
  calm: {
    angle: "Keep the note measured and practical so urgency feels credible.",
    opener: "I pulled together a grounded view of the delay impact"
  },
  supportive: {
    angle: "Show the downside of delay while making the next step feel easy to approve.",
    opener: "I wanted to help simplify the decision here"
  }
};

const form = document.getElementById("delayForm");
const sampleButton = document.getElementById("sampleButton");
const resetButton = document.getElementById("resetButton");
const copyButton = document.getElementById("copyButton");
const walletButton = document.getElementById("walletButton");
const walletAddress = document.getElementById("walletAddress");

const delayEstimate = document.getElementById("delayEstimate");
const urgencyAngle = document.getElementById("urgencyAngle");
const followupEmail = document.getElementById("followupEmail");
const callOpener = document.getElementById("callOpener");
const proposalNote = document.getElementById("proposalNote");
const closePlan = document.getElementById("closePlan");

function clean(value) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim();
}

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

function setMuted(element, text) {
  element.textContent = text;
  element.classList.add("muted");
}

function setActive(element, text) {
  element.textContent = text;
  element.classList.remove("muted");
}

function getValues() {
  const data = new FormData(form);
  return {
    problem: clean(data.get("problem")),
    team: clean(data.get("team")),
    kpi: clean(data.get("kpi")),
    monthlyValue: Number(clean(data.get("monthlyValue")) || 0),
    delayWeeks: Number(clean(data.get("delayWeeks")) || 0),
    offer: clean(data.get("offer")),
    blocker: clean(data.get("blocker")),
    tone: clean(data.get("tone"))
  };
}

function computeDelay(values) {
  const weeklyValue = values.monthlyValue / 4;
  const totalDelayCost = Math.round(weeklyValue * values.delayWeeks);

  return {
    weeklyValue,
    totalDelayCost
  };
}

function buildDelayEstimate(values, totals) {
  return `At roughly ${money(values.monthlyValue)} of value tied to ${values.kpi.toLowerCase()} each month, another ${values.delayWeeks} weeks of delay likely leaves about ${money(totals.totalDelayCost)} on the table.`;
}

function buildFollowupEmail(values, totals, tone) {
  const lines = [
    `${tone.opener}.`,
    ``,
    `Right now, ${values.problem.toLowerCase()}. With ${values.kpi.toLowerCase()} worth about ${money(values.monthlyValue)} per month, another ${values.delayWeeks}-week delay likely costs around ${money(totals.totalDelayCost)}.`,
    ``,
    `The main blocker seems to be ${values.blocker.toLowerCase()}, so my suggestion is to treat ${values.offer.toLowerCase()} as the fastest way to stop the drag on the ${values.team.toLowerCase()}.`,
    ``,
    `If useful, I can tighten this into a one-step start plan so approval is easier.`
  ];

  return lines.join("\n");
}

function buildCallOpener(values, totals) {
  return `Before we talk scope, I want to put one number on the table: if ${values.kpi.toLowerCase()} is worth about ${money(values.monthlyValue)} per month, waiting another ${values.delayWeeks} weeks likely costs roughly ${money(totals.totalDelayCost)}.`;
}

function buildProposalNote(values, totals) {
  const lines = [
    `Decision note`,
    `- Current drag: ${values.problem}.`,
    `- KPI at risk: ${values.kpi}.`,
    `- Estimated value delayed: ${money(totals.totalDelayCost)} over ${values.delayWeeks} weeks.`,
    `- Recommended fix: ${values.offer}.`,
    `- Current blocker to resolve: ${values.blocker}.`
  ];

  return lines.join("\n");
}

function buildClosePlan(values) {
  return `Close plan: confirm the cost-of-delay number, isolate the blocker around ${values.blocker.toLowerCase()}, and offer a smaller first step tied to ${values.offer.toLowerCase()}.`;
}

function render() {
  const values = getValues();
  const tone = toneMap[values.tone];
  const totals = computeDelay(values);

  setActive(delayEstimate, buildDelayEstimate(values, totals));
  setActive(urgencyAngle, tone.angle);
  setActive(followupEmail, buildFollowupEmail(values, totals, tone));
  setActive(callOpener, buildCallOpener(values, totals));
  setActive(proposalNote, buildProposalNote(values, totals));
  setActive(closePlan, buildClosePlan(values));
}

function resetOutput() {
  setMuted(delayEstimate, "The delay estimate will appear here.");
  setMuted(urgencyAngle, "A cleaner urgency angle will appear here.");
  setMuted(followupEmail, "The follow-up email will appear here.");
  setMuted(callOpener, "The call opener will appear here.");
  setMuted(proposalNote, "The proposal note will appear here.");
  setMuted(closePlan, "The close plan will appear here.");
}

function fillSample() {
  Object.entries(samplePreset).forEach(([key, value]) => {
    const field = form.elements.namedItem(key);
    if (field) {
      field.value = value;
    }
  });

  render();
}

async function copyText(value, button, idleLabel, successLabel) {
  try {
    await navigator.clipboard.writeText(value);
    button.textContent = successLabel;
  } catch (error) {
    button.textContent = "Copy failed";
  }

  window.setTimeout(() => {
    button.textContent = idleLabel;
  }, 1400);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  render();
});

resetButton.addEventListener("click", () => {
  window.setTimeout(resetOutput, 0);
});

sampleButton.addEventListener("click", fillSample);

copyButton.addEventListener("click", () => {
  const payload = [
    "DelayCost Lab",
    "",
    `Delay estimate: ${delayEstimate.textContent}`,
    "",
    `Urgency angle: ${urgencyAngle.textContent}`,
    "",
    "Follow-up email:",
    followupEmail.textContent,
    "",
    `Call opener: ${callOpener.textContent}`,
    "",
    "Proposal note:",
    proposalNote.textContent,
    "",
    `Close plan: ${closePlan.textContent}`
  ].join("\n");

  copyText(payload, copyButton, "Copy all", "Copied");
});

walletButton.addEventListener("click", () => {
  copyText(walletAddress.textContent.trim(), walletButton, "Copy wallet", "Copied");
});

fillSample();
