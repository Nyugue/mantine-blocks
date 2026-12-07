import { createContext } from "react";
import type { ResourceDefinition } from "./resources";

export const RecordContext = createContext<{ resource: ResourceDefinition; record: unknown } | null>(null);
