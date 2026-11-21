export const contactInterestOptions = [
  { value: "custom-training-data", label: "Custom training data" },
  { value: "off-the-shelf-datasets", label: "Off-the-shelf datasets" },
  { value: "license-your-data", label: "License your data" },
  { value: "rl-environments", label: "RL environments" },
  { value: "benchmarks-and-evals", label: "AI Agent Benchmarking" },
  { value: "evaluation", label: "AI Agent Evaluation" },
  { value: "enterprise", label: "Enterprise AI Agents" },
  { value: "readiness", label: "Readiness & Risk Assessment" },
  { value: "monitoring", label: "Monitoring & Regression Testing" },
  { value: "fine-tuning", label: "Fine-tuning & Reinforcement Learning" },
  { value: "physical-ai", label: "Physical AI" },
  { value: "something-else", label: "Something else" },
] as const;

export const contactInterestValues = [
  "custom-training-data",
  "off-the-shelf-datasets",
  "license-your-data",
  "rl-environments",
  "benchmarks-and-evals",
  "evaluation",
  "enterprise",
  "readiness",
  "monitoring",
  "fine-tuning",
  "physical-ai",
  "something-else",
] as const;

export type ContactInterest = (typeof contactInterestValues)[number];

export const serviceContactInterests = {
  benchmarking: "benchmarks-and-evals",
  evaluation: "evaluation",
  "enterprise-agents": "enterprise",
  readiness: "readiness",
  monitoring: "monitoring",
  "fine-tuning": "fine-tuning",
  "physical-ai": "physical-ai",
} as const satisfies Record<string, ContactInterest>;

export function getServiceContactInterest(
  service: string | string[] | undefined,
): ContactInterest | undefined {
  if (typeof service !== "string") return undefined;
  return Object.entries(serviceContactInterests).find(
    ([id]) => id === service,
  )?.[1];
}
