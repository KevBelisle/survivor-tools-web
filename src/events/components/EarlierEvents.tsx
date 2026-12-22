import { Box, Grid, Heading, Text } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
import { EventCounts } from "@/events/components/EventCounts";
import type { EventSummary } from "@/events/eventSummary";
import { formatCount } from "@/events/format";

/** Compact list of older events, grouped by year. Expects newest first. */
function EarlierEvents({ events }: { events: EventSummary[] }) {
	const oldest = events.at(-1);
	if (!oldest) return null;

	const byYear = new Map<number, EventSummary[]>();
	for (const event of events) {
		const year = event.date.getFullYear();
		byYear.set(year, [...(byYear.get(year) ?? []), event]);
	}

	return (
		<Box as="section" mt="8" mb="8">
			<Heading as="h2" size="xl">
				Earlier events
			</Heading>
			<Text mb="3" fontSize="sm">
				{events.length} more, back to{" "}
				{oldest.date.toLocaleDateString("en-US", {
					month: "long",
					year: "numeric",
				})}
				.
			</Text>
			{[...byYear].map(([year, yearEvents]) => (
				<Box
					as="details"
					key={year}
					mb="2"
					bg={{ base: "white", _dark: "gray.900" }}
					borderWidth="1px"
					borderColor={{ base: "gray.200", _dark: "gray.700" }}
					borderRadius="lg"
					overflow="hidden"
				>
					<Box
						as="summary"
						cursor="pointer"
						px="4"
						py="3"
						fontWeight="semibold"
					>
						{year}{" "}
						<Text as="span" fontSize="sm" fontWeight="normal" color="fg.muted">
							{formatCount(yearEvents.length, "event", "events")}
						</Text>
					</Box>
					{yearEvents.map((event) => (
						<Grid
							asChild
							key={event.id}
							templateColumns={{
								base: "60px minmax(0, 1fr)",
								md: "72px minmax(0, 1fr) auto",
							}}
							columnGap="4"
							rowGap="1"
							alignItems="center"
							minH="11"
							px="4"
							py="2.5"
							borderTopWidth="1px"
							borderColor={{ base: "gray.200", _dark: "gray.700" }}
							fontSize="sm"
							_hover={{ bg: { base: "gray.50", _dark: "gray.800" } }}
						>
							<Link
								to="/events/$eventId"
								params={{ eventId: String(event.id) }}
							>
								<b>
									{event.date.toLocaleDateString("en-US", {
										month: "short",
										day: "numeric",
									})}
								</b>
								<Text as="span" overflowWrap="anywhere">
									{event.title}
								</Text>
								<Box gridColumn={{ base: "2", md: "auto" }} fontSize="xs">
									<EventCounts counts={event.counts} />
								</Box>
							</Link>
						</Grid>
					))}
				</Box>
			))}
		</Box>
	);
}

export { EarlierEvents };
