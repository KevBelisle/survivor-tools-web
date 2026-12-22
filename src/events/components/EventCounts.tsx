import { Box, Flex } from "@chakra-ui/react";
import { CHANGE_TYPE_META, CHANGE_TYPE_ORDER } from "@/events/changeTypes";
import type { EventSummary } from "@/events/eventSummary";
import type { EventChangeType } from "@/events/types";

const LABELS: Record<EventChangeType, [string, string]> = {
	new_product: ["new", "new"],
	restock: ["restocked", "restocked"],
	price_decrease: ["price cut", "price cuts"],
	price_increase: ["price increase", "price increases"],
};

function EventCounts({ counts }: { counts: EventSummary["counts"] }) {
	return (
		<Flex wrap="wrap" columnGap="4" rowGap="0.5">
			{CHANGE_TYPE_ORDER.filter((type) => counts[type] > 0).map((type) => (
				<Flex
					key={type}
					align="center"
					gap="1.5"
					colorPalette={CHANGE_TYPE_META[type].colorPalette}
				>
					<Box boxSize="2.5" borderRadius="xs" bg="colorPalette.solid" />
					<span>
						<b>{counts[type]}</b> {LABELS[type][counts[type] === 1 ? 0 : 1]}
					</span>
				</Flex>
			))}
		</Flex>
	);
}

export { EventCounts };
