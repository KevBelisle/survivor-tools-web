import {
	Button,
	Container,
	Flex,
	Heading,
	Input,
	NativeSelect,
	Text,
} from "@chakra-ui/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";

import { fetchEvents } from "@/events/api";
import { CHANGE_TYPE_ORDER } from "@/events/changeTypes";
import { EarlierEvents } from "@/events/components/EarlierEvents";
import { EventCard } from "@/events/components/EventCard";
import { filterChanges, summarizeEvent } from "@/events/eventSummary";
import type { EventChangeType } from "@/events/types";

const PAGE_SIZE = 20;

const TYPE_OPTIONS: Record<EventChangeType, string> = {
	new_product: "New products",
	restock: "Restocks",
	price_decrease: "Price cuts",
	price_increase: "Price increases",
};

type EventSearch = {
	query?: string;
	type?: EventChangeType;
};

export const Route = createFileRoute("/events/")({
	loader: async ({ context: { queryClient } }) => {
		return queryClient.ensureQueryData({
			queryKey: ["salesEvents"],
			queryFn: () => fetchEvents(),
		});
	},
	validateSearch: (search: Record<string, unknown>): EventSearch => ({
		// The router parses a query such as ?query=1.6 as a number
		query: search.query ? String(search.query) : undefined,
		type: CHANGE_TYPE_ORDER.find((type) => type === search.type),
	}),
	component: RouteComponent,
});

function RouteComponent() {
	const { data } = useSuspenseQuery({
		queryKey: ["salesEvents"],
		queryFn: () => fetchEvents(),
	});
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	const inputRef = useRef<HTMLInputElement>(null);

	const events = useMemo(
		() =>
			data.events
				.map(summarizeEvent)
				.sort((a, b) => b.date.getTime() - a.date.getTime() || b.id - a.id),
		[data.events],
	);

	// Rendering many cards is slow, so let typing get ahead of the results
	const { query = "", type } = useDeferredValue(search);
	const isFiltering = query.trim() !== "" || type !== undefined;
	const results = useMemo(
		() =>
			isFiltering
				? events
						.map((event) => ({
							event,
							matches: filterChanges(event.changes, query, type),
						}))
						.filter(({ matches }) => matches.length > 0)
				: [],
		[events, isFiltering, query, type],
	);

	const filterKey = `${type ?? ""}:${query}`;
	const [page, setPage] = useState({ filterKey, limit: PAGE_SIZE });
	const limit = page.filterKey === filterKey ? page.limit : PAGE_SIZE;

	// The input is uncontrolled so the URL never overwrites text being typed.
	// Clear it when the query is dropped elsewhere, such as by the nav tab.
	useEffect(() => {
		const input = inputRef.current;
		if (!search.query && input && input !== document.activeElement) {
			input.value = "";
		}
	}, [search.query]);

	const updateSearch = (next: EventSearch) =>
		navigate({
			search: (prev) => ({ ...prev, ...next }),
			replace: true,
			resetScroll: false,
		});

	if (events.length === 0) {
		return (
			<Text textAlign="center" py="8">
				No sales events found.
			</Text>
		);
	}

	const fieldStyles = {
		bg: { base: "white", _dark: "gray.900" },
		borderColor: { base: "gray.300", _dark: "gray.700" },
	};

	return (
		<Container py="6">
			<Heading as="h1" size="3xl" letterSpacing="-0.02em">
				Sales events
			</Heading>
			<Text fontSize="sm">
				Every burst of activity in the Kingdom Death shop: new products,
				restocks and price changes.
			</Text>

			<Flex gap="2" my="4" direction={{ base: "column", sm: "row" }}>
				<Input
					ref={inputRef}
					type="search"
					size="lg"
					flex={{ sm: "1" }}
					{...fieldStyles}
					_placeholder={{ color: "fg.muted" }}
					placeholder="Find a product in any event"
					aria-label="Find a product in any event"
					defaultValue={search.query ?? ""}
					onChange={(e) => updateSearch({ query: e.target.value || undefined })}
				/>
				<NativeSelect.Root size="lg" width={{ base: "full", sm: "48" }}>
					<NativeSelect.Field
						{...fieldStyles}
						aria-label="Filter by type of change"
						value={search.type ?? ""}
						onChange={(e) =>
							updateSearch({
								type: CHANGE_TYPE_ORDER.find((t) => t === e.target.value),
							})
						}
					>
						<option value="">All changes</option>
						{CHANGE_TYPE_ORDER.map((t) => (
							<option key={t} value={t}>
								{TYPE_OPTIONS[t]}
							</option>
						))}
					</NativeSelect.Field>
					<NativeSelect.Indicator />
				</NativeSelect.Root>
			</Flex>

			<Text role="status" fontSize="sm" mb={isFiltering ? "3" : "0"}>
				{isFiltering &&
					(results.length > 0
						? `${results.length} of ${events.length} events match, newest first.`
						: "No events match.")}
			</Text>

			<Flex direction="column" gap="4">
				{isFiltering
					? results
							.slice(0, limit)
							.map(({ event, matches }) => (
								<EventCard key={event.id} event={event} matches={matches} />
							))
					: events
							.slice(0, PAGE_SIZE)
							.map((event) => <EventCard key={event.id} event={event} />)}
			</Flex>

			{isFiltering && results.length > limit && (
				<Flex justify="center" mt="4">
					<Button
						variant="surface"
						size="lg"
						onClick={() => setPage({ filterKey, limit: limit + PAGE_SIZE })}
					>
						Show more events
					</Button>
				</Flex>
			)}
			{!isFiltering && <EarlierEvents events={events.slice(PAGE_SIZE)} />}
		</Container>
	);
}
