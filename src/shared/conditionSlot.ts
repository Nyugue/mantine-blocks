import { createContext } from "react";
import type { FilterCondition } from "../core/filters";

interface ConditionSlot {
	condition: FilterCondition;
	setCondition: (condition: FilterCondition | undefined) => void;
}

export const ConditionSlotContext = createContext<ConditionSlot | null>(null);
