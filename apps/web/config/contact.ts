export const contactInterestOptions = [
  { value: "custom-training-data", label: "Custom training data" },
  { value: "off-the-shelf-datasets", label: "Off-the-shelf datasets" },
  { value: "license-your-data", label: "License your data" },
  { value: "rl-environments", label: "RL environments" },
  { value: "benchmarks-and-evals", label: "Benchmarks and evals" },
  { value: "enterprise", label: "Enterprise" },
  { value: "something-else", label: "Something else" },
] as const;

export const contactInterestValues = [
  "custom-training-data",
  "off-the-shelf-datasets",
  "license-your-data",
  "rl-environments",
  "benchmarks-and-evals",
  "enterprise",
  "something-else",
] as const;
