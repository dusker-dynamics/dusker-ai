import type { ComponentType } from "react";
import { z } from "zod";
import careersJson from "@/data/careers.json";
import AiEngineerDescription from "@/career-descriptions/ai-engineer.mdx";
import AiEvaluationEngineerDescription from "@/career-descriptions/ai-evaluation-engineer.mdx";
import EnterpriseSalesLeadDescription from "@/career-descriptions/enterprise-sales-lead.mdx";
import PeopleOperationsTalentPartnerDescription from "@/career-descriptions/people-operations-talent-partner.mdx";
import ProductManagerAiPlatformDescription from "@/career-descriptions/product-manager-ai-platform.mdx";
import TechnicalProgramManagerDescription from "@/career-descriptions/technical-program-manager.mdx";

const careerDataSchema = z.object({
  categories: z.array(
    z.object({
      id: z.string().min(1),
      label: z.string().min(1),
      description: z.string().min(1),
    }),
  ),
  positions: z.array(
    z.object({
      id: z.string().min(1),
      slug: z.string().min(1),
      title: z.string().min(1),
      categoryId: z.string().min(1),
      department: z.string().min(1),
      location: z.string().min(1),
      workplaceType: z.string().min(1),
      employmentType: z.string().min(1),
      experience: z.string().min(1),
      postedAt: z.iso.date(),
      applyEmail: z.string().email(),
      mdxFile: z.string().endsWith(".mdx"),
    }),
  ),
});

const parsedCareerData = careerDataSchema.parse(careersJson);

export type CareerCategory = (typeof parsedCareerData.categories)[number];
export type CareerPosition = (typeof parsedCareerData.positions)[number];

const descriptionComponents: Record<string, ComponentType> = {
  "ai-engineer.mdx": AiEngineerDescription,
  "ai-evaluation-engineer.mdx": AiEvaluationEngineerDescription,
  "product-manager-ai-platform.mdx": ProductManagerAiPlatformDescription,
  "technical-program-manager.mdx": TechnicalProgramManagerDescription,
  "enterprise-sales-lead.mdx": EnterpriseSalesLeadDescription,
  "people-operations-talent-partner.mdx":
    PeopleOperationsTalentPartnerDescription,
};

for (const position of parsedCareerData.positions) {
  if (!descriptionComponents[position.mdxFile]) {
    throw new Error(`Missing career MDX file: ${position.mdxFile}`);
  }

  if (
    !parsedCareerData.categories.some(
      (category) => category.id === position.categoryId,
    )
  ) {
    throw new Error(`Unknown career category: ${position.categoryId}`);
  }
}

export const careerCategories = parsedCareerData.categories;
export const careerPositions = parsedCareerData.positions;

export function getCareerPosition(slug: string) {
  return careerPositions.find((position) => position.slug === slug);
}

export function getCareerCategory(categoryId: string) {
  return careerCategories.find((category) => category.id === categoryId);
}

export function getCareerDescription(mdxFile: string) {
  return descriptionComponents[mdxFile];
}

export function getPositionsByCategory(categoryId: string) {
  return careerPositions.filter(
    (position) => position.categoryId === categoryId,
  );
}
