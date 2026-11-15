import "client-only";

import { zodResolver } from "@hookform/resolvers/zod";
import type { Resolver, FieldValues } from "react-hook-form";
import type { z } from "zod";

/**
 * zodResolver with the form's declared value type — zod v4 + transforms make
 * the inferred resolver generics drift from `z.input`, so we pin them here.
 */
export function formResolver<TValues extends FieldValues>(
  schema: z.ZodTypeAny,
): Resolver<TValues> {
  return zodResolver(schema as never) as unknown as Resolver<TValues>;
}
