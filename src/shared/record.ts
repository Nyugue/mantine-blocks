import { createContext } from "react";
import type { ResourceDefinition } from "./resources";

/** The record of the `RecordPage` around, with its resource */
export const RecordContext = createContext<{ resource: ResourceDefinition; record: unknown } | null>(null);
