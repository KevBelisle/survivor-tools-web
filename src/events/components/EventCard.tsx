import {
	Box,
	Button,
	Flex,
	Grid,
	Heading,
	Text,
	useBreakpointValue,
} from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { LuMail } from "react-icons/lu";
import { SiKickstarter } from "react-icons/si";
import { CHANGE_TYPE_META, CHANGE_TYPE_ORDER } from "@/events/changeTypes";
import {
	EventChangeRows,
	EventChangeTile,
} from "@/events/components/EventChangeItem";
import { EventCounts } from "@/events/components/EventCounts";
import type { ChangeSummary, EventSummary } from "@/events/eventSummary";
import { formatCount } from "@/events/format";
import type { EventNewsItem } from "@/events/types";

const PREVIEW_COLUMNS = { base: 2, sm: 4, md: 6, lg: 8, xl: 10, "2xl": 12 };
const MAX_MATCHES = 12;

function NewsLink({ item, label }: { item: EventNewsItem; label: string }) {
	const isKickstarter = item.source === "kickstarter";
	return (
		<Flex asChild align="center" gap="1.5" minH={{ base: "11", sm: "7" }}>
			<Link
				to="/news/$itemId"
				params={{ itemId: String(item.id) }}
				className="group"
			>
				<Box color={isKickstarter ? "green.500" : "blue.500"} flexShrink={0}>
					{isKickstarter ? <SiKickstarter /> : <LuMail />}
				</Box>
				<Text
					as="span"
					overflowWrap="anywhere"
					_groupHover={{ textDecoration: "underline" }}
				>
					{label}
				</Text>
			</Link>
		</Flex>
	);
}

function EventCardHeader({ event }: { event: EventSummary }) {
	const { date, counts, mainNews } = event;
	const isLarge = event.size === "large";
	const typeCount = CHANGE_TYPE_ORDER.filter((type) => counts[type] > 0).length;
	const params = { eventId: String(event.id) };

	return (
		<Grid
			templateColumns={{
				base: "minmax(0, 1fr)",
				sm: "minmax(0, 1fr) auto",
				md: "128px minmax(0, 1fr) auto",
			}}
			columnGap="5"
			rowGap="1"
			px={{ base: "3", sm: "4" }}
			py={isLarge ? "5" : "3.5"}
			bg={{ base: "white", _dark: "gray.800" }}
			// Large events have the color strip here instead.
			borderBottomWidth={isLarge ? "0" : "1px"}
			borderColor={{ base: "gray.200", _dark: "gray.700" }}
		>
			<Flex
				direction={{ base: "row", md: "column" }}
				align="baseline"
				wrap="wrap"
				columnGap="2"
				gridColumn={{ sm: "1 / -1", md: "auto" }}
				fontSize="sm"
				color="fg.muted"
			>
				<Text
					color="fg"
					fontWeight="bold"
					fontSize={{ base: "lg", md: isLarge ? "3xl" : "xl" }}
					lineHeight="1.2"
				>
					{date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
				</Text>
				<span>
					{date.toLocaleDateString("en-US", { weekday: "short" })},{" "}
					{date.getFullYear()}
				</span>
				<span>
					~
					{date.toLocaleTimeString("en-US", {
						hour: "numeric",
						minute: "2-digit",
					})}
				</span>
			</Flex>

			<Box minW="0">
				<Heading
					as="h2"
					fontSize={isLarge ? { base: "2xl", md: "3xl" } : "lg"}
					lineHeight="1.2"
					letterSpacing="-0.01em"
					overflowWrap="anywhere"
					_hover={{ textDecoration: "underline" }}
				>
					<Link to="/events/$eventId" params={params}>
						{event.title}
					</Link>
				</Heading>
				{mainNews && (
					<Flex wrap="wrap" columnGap="4" fontSize="sm" color="fg.muted">
						<NewsLink
							item={mainNews}
							label={
								mainNews.source === "kickstarter"
									? "Read the Kickstarter update"
									: "Read the newsletter"
							}
						/>
						{event.otherNews.map((item) => (
							<NewsLink key={item.id} item={item} label={item.title} />
						))}
					</Flex>
				)}
				{(mainNews || typeCount > 1) && (
					<Box mt="1" fontSize={isLarge ? "md" : "sm"}>
						<EventCounts counts={counts} />
					</Box>
				)}
				{event.fact && (
					<Text mt="1" fontSize="sm" color="fg.muted">
						{event.fact}
					</Text>
				)}
			</Box>

			<Flex
				direction={{ base: "row", sm: "column", md: "row" }}
				align={{ base: "center", sm: "flex-end", md: "flex-start" }}
				justify="space-between"
				gap={{ base: "3", md: "5" }}
			>
				<Flex
					direction={{ base: "row", md: "column" }}
					align={{ base: "baseline", md: "flex-end" }}
					columnGap="2"
					fontSize="sm"
					color="fg.muted"
				>
					<Text
						color="fg"
						fontWeight="bold"
						fontSize={isLarge ? { base: "5xl", md: "6xl" } : "2xl"}
						lineHeight="1"
						letterSpacing="-0.03em"
						fontVariantNumeric="tabular-nums"
					>
						{event.productCount}
					</Text>
					{event.productCount === 1 ? "product" : "products"}
				</Flex>
				<Button
					asChild
					variant="outline"
					borderColor={{ base: "gray.300", _dark: "gray.600" }}
					size={{ base: "lg", sm: "sm" }}
				>
					<Link
						to="/events/$eventId"
						params={params}
						aria-label={`Details for ${date.toLocaleDateString("en-US", { dateStyle: "long" })}`}
					>
						Details →
					</Link>
				</Button>
			</Flex>
		</Grid>
	);
}

function AllChanges({ changes }: { changes: ChangeSummary[] }) {
	return CHANGE_TYPE_ORDER.map((type) => {
		const group = changes.filter((c) => c.type === type);
		if (group.length === 0) return null;
		const { sectionLabel, colorPalette } = CHANGE_TYPE_META[type];
		return (
			<Box key={type} mt="5" colorPalette={colorPalette}>
				<Heading
					as="h3"
					size="md"
					mb="1.5"
					pb="1.5"
					borderBottomWidth="2px"
					borderColor="colorPalette.solid"
					_firstLetter={{ textTransform: "uppercase" }}
				>
					{sectionLabel} ({group.length})
				</Heading>
				<EventChangeRows changes={group} />
			</Box>
		);
	});
}

interface EventCardProps {
	event: EventSummary;
	/** When filtering, the changes that match. Replaces the usual preview. */
	matches?: ChangeSummary[];
}

function EventCard({ event, matches }: EventCardProps) {
	const [isExpanded, setIsExpanded] = useState(false);
	const cardRef = useRef<HTMLDivElement>(null);
	const columns =
		useBreakpointValue(PREVIEW_COLUMNS, { ssr: false }) ?? PREVIEW_COLUMNS.base;
	const { changes, size, counts } = event;
	const isLarge = size === "large";

	const toggle = () => {
		setIsExpanded(!isExpanded);
		// Collapsing a long card would otherwise leave the reader far below it.
		if (isExpanded && (cardRef.current?.getBoundingClientRect().top ?? 0) < 0) {
			cardRef.current?.scrollIntoView();
		}
	};

	let body: React.ReactNode;
	let hiddenCount = 0;
	let expandLabel = `Show all ${changes.length} changes`;
	if (matches) {
		hiddenCount = Math.max(0, matches.length - MAX_MATCHES);
		expandLabel = `Show all ${matches.length} matches`;
		body = (
			<EventChangeRows
				changes={isExpanded ? matches : matches.slice(0, MAX_MATCHES)}
			/>
		);
	} else if (size === "small") {
		body = <EventChangeRows changes={changes} />;
	} else {
		// Large events fill two rows around a 2x2 lead tile.
		const previewCount = isLarge
			? Math.max(5, columns * 2 - 3)
			: Math.max(4, columns);
		hiddenCount = Math.max(0, changes.length - previewCount);
		body = (
			<>
				<Grid
					templateColumns={`repeat(${columns}, minmax(0, 1fr))`}
					columnGap="2.5"
					rowGap="3"
				>
					{changes.slice(0, previewCount).map((change, i) => (
						<EventChangeTile
							key={change.key}
							change={change}
							isLead={isLarge && i === 0}
						/>
					))}
				</Grid>
				{isExpanded && <AllChanges changes={changes} />}
			</>
		);
	}

	return (
		<Box
			as="article"
			ref={cardRef}
			bg={{ base: "white", _dark: "gray.900" }}
			borderWidth="1px"
			borderColor={{ base: "gray.200", _dark: "gray.700" }}
			borderRadius="lg"
			overflow="hidden"
			scrollMarginTop="3"
		>
			<EventCardHeader event={event} />
			{isLarge && (
				<Flex h="2px" gap="0.5" aria-hidden>
					{CHANGE_TYPE_ORDER.filter((type) => counts[type] > 0).map((type) => (
						<Box
							key={type}
							flexGrow={counts[type]}
							flexBasis="0"
							minW="1"
							colorPalette={CHANGE_TYPE_META[type].colorPalette}
							bg="colorPalette.solid"
						/>
					))}
				</Flex>
			)}
			{changes.length > 0 && (
				<Box px={{ base: "3", sm: "4" }} pt="3" pb="4">
					{body}
					{hiddenCount > 0 && (
						<Flex
							align="center"
							justify="space-between"
							wrap="wrap"
							columnGap="4"
							rowGap="2"
							mt="3.5"
						>
							<Text fontSize="sm" color="fg.muted">
								{!isExpanded &&
									`${formatCount(hiddenCount, "more change", "more changes")} not shown`}
							</Text>
							<Button
								variant="outline"
								borderColor={{ base: "gray.300", _dark: "gray.600" }}
								size={{ base: "lg", sm: "md" }}
								aria-expanded={isExpanded}
								onClick={toggle}
							>
								{isExpanded ? "Show fewer" : expandLabel}
							</Button>
						</Flex>
					)}
				</Box>
			)}
		</Box>
	);
}

export { EventCard };
