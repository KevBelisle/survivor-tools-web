import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
import { CHANGE_TYPE_META } from "@/events/changeTypes";
import type { ChangeSummary } from "@/events/eventSummary";
import { formatPrice } from "@/events/format";

function ChangeLabel({ change }: { change: ChangeSummary }) {
	const { type, units, price } = change;
	const unitLabel = units?.toLocaleString("en-US");

	let content: React.ReactNode = CHANGE_TYPE_META[type].label;
	if (type === "new_product" && unitLabel) {
		content = `New, ${unitLabel} ${units === 1 ? "unit" : "units"}`;
	} else if (type === "restock" && unitLabel) {
		content = `Restocked +${unitLabel}`;
	} else if (price) {
		const percent =
			price.percent === null
				? ""
				: ` (${price.percent > 0 ? "+" : ""}${price.percent}%)`;
		content = (
			<>
				<Text as="span" color="fg.muted" fontWeight="normal">
					{formatPrice(price.from)}
				</Text>{" "}
				→ {formatPrice(price.to)}
				{percent}
			</>
		);
	}

	return (
		<Text
			fontSize="xs"
			fontWeight="semibold"
			color="colorPalette.fg"
			fontVariantNumeric="tabular-nums"
		>
			{content}
		</Text>
	);
}

/** Photo tile for an event's preview grid. The lead tile spans 2x2. */
function EventChangeTile({
	change,
	isLead = false,
}: {
	change: ChangeSummary;
	isLead?: boolean;
}) {
	return (
		<Flex
			asChild
			direction="column"
			gap="1.5"
			minW="0"
			borderRadius="md"
			colorPalette={CHANGE_TYPE_META[change.type].colorPalette}
			gridColumn={isLead ? "span 2" : undefined}
			gridRow={isLead ? { base: "auto", sm: "span 2" } : undefined}
		>
			<Link
				to="/shop/$productId"
				params={{ productId: change.productId }}
				className="group"
			>
				{change.image ? (
					<>
						<Box
							position="relative"
							bg="white"
							borderWidth="1px"
							borderColor={{ base: "gray.200", _dark: "gray.700" }}
							borderRadius="md"
							overflow="hidden"
							aspectRatio={isLead ? { base: 1.2, sm: "auto" } : 1}
							flex={isLead ? { sm: "1" } : undefined}
						>
							<Image
								src={change.image}
								alt=""
								loading="lazy"
								position="absolute"
								inset="0"
								w="full"
								h="full"
								objectFit="contain"
							/>
						</Box>
						<Text
							fontSize={isLead ? "md" : "sm"}
							fontWeight={isLead ? "semibold" : "normal"}
							lineHeight="short"
							overflowWrap="anywhere"
							_groupHover={{ textDecoration: "underline" }}
						>
							{change.title}
						</Text>
					</>
				) : (
					<Flex
						align="flex-end"
						p="2.5"
						bg="colorPalette.subtle"
						borderRadius="md"
						aspectRatio={isLead ? { base: 1.2, sm: "auto" } : 1}
						flex={isLead ? { sm: "1" } : undefined}
						fontWeight="semibold"
						lineHeight="short"
						overflow="hidden"
						overflowWrap="anywhere"
						_groupHover={{ textDecoration: "underline" }}
					>
						{change.title}
					</Flex>
				)}
				<ChangeLabel change={change} />
			</Link>
		</Flex>
	);
}

function EventChangeRow({ change }: { change: ChangeSummary }) {
	return (
		<Flex
			asChild
			align="center"
			gap="2.5"
			minW="0"
			minH="14"
			py="1"
			borderRadius="md"
			colorPalette={CHANGE_TYPE_META[change.type].colorPalette}
		>
			<Link
				to="/shop/$productId"
				params={{ productId: change.productId }}
				className="group"
			>
				{change.image ? (
					<Image
						src={change.image}
						alt=""
						loading="lazy"
						boxSize="52px"
						flexShrink={0}
						bg="white"
						borderWidth="1px"
						borderColor={{ base: "gray.200", _dark: "gray.700" }}
						borderRadius="md"
						objectFit="contain"
					/>
				) : (
					<Flex
						aria-hidden
						boxSize="52px"
						flexShrink={0}
						align="center"
						justify="center"
						bg="colorPalette.subtle"
						color="colorPalette.fg"
						borderRadius="md"
						fontSize="xl"
						fontWeight="bold"
					>
						{change.title.match(/[a-z0-9]/i)?.[0] ?? "?"}
					</Flex>
				)}
				<Box minW="0">
					<Text
						fontSize="sm"
						lineHeight="short"
						overflowWrap="anywhere"
						_groupHover={{ textDecoration: "underline" }}
					>
						{change.title}
					</Text>
					<ChangeLabel change={change} />
				</Box>
			</Link>
		</Flex>
	);
}

function EventChangeRows({ changes }: { changes: ChangeSummary[] }) {
	return (
		<Grid
			templateColumns="repeat(auto-fill, minmax(min(280px, 100%), 1fr))"
			columnGap="4"
			rowGap="1"
		>
			{changes.map((change) => (
				<EventChangeRow key={change.key} change={change} />
			))}
		</Grid>
	);
}

export { EventChangeRows, EventChangeTile };
