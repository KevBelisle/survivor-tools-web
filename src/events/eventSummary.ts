import { CHANGE_TYPE_ORDER, dedupeProductChanges } from "@/events/changeTypes";
import { formatCount, roundToQuarterHour } from "@/events/format";
import type {
	EventCategory,
	EventChangeType,
	EventNewsItem,
	EventProductChange,
	SalesEvent,
} from "@/events/types";

export interface ChangeSummary {
	key: string;
	productId: string;
	title: string;
	image: string | null;
	type: EventChangeType;
	/** Units added, for new products and restocks. */
	units: number | null;
	/** Prices, for price changes. */
	price: { from: number; to: number; percent: number | null } | null;
}

export interface EventSummary {
	id: number;
	category: EventCategory;
	date: Date;
	title: string;
	/** A plain description of the changes, for events with no news title. */
	fact: string | null;
	/** The news item that gave the event its title. */
	mainNews: EventNewsItem | null;
	otherNews: EventNewsItem[];
	counts: Record<EventChangeType, number>;
	/** Distinct products: one product can have several types of change. */
	productCount: number;
	size: "small" | "medium" | "large";
	/** Best preview candidates first. */
	changes: ChangeSummary[];
}

const COUNT_LABELS: Record<EventChangeType, [string, string]> = {
	new_product: ["new product", "new products"],
	restock: ["product restocked", "products restocked"],
	price_decrease: ["price cut", "price cuts"],
	price_increase: ["price increase", "price increases"],
};

const PREVIEW_PRIORITY: Record<EventChangeType, number> = {
	new_product: 0,
	price_decrease: 1,
	restock: 2,
	price_increase: 3,
};

function parseNumber(value: string | null): number | null {
	if (value === null) return null;
	const n = Number.parseFloat(value);
	return Number.isFinite(n) ? n : null;
}

function summarizeChange(change: EventProductChange): ChangeSummary {
	const { product, changeType: type } = change;
	const from = parseNumber(change.oldValue);
	const to = parseNumber(change.newValue);

	let units: number | null = null;
	if (type === "new_product") units = to;
	if (type === "restock" && from !== null && to !== null) units = to - from;

	const isPrice = type === "price_increase" || type === "price_decrease";
	const image = product.primaryImage;

	return {
		key: `${change.productId}-${type}`,
		productId: product.id,
		title: product.title,
		image: image?.previewUri ?? image?.uri ?? image?.thumbnailUri ?? null,
		type,
		units: units !== null && units > 0 ? units : null,
		price:
			isPrice && from !== null && to !== null
				? {
						from,
						to,
						percent: from > 0 ? Math.round((to / from - 1) * 100) : null,
					}
				: null,
	};
}

function describeCounts(
	counts: Record<EventChangeType, number>,
	productCount: number,
): string {
	const present = CHANGE_TYPE_ORDER.filter((type) => counts[type] > 0).sort(
		(a, b) => counts[b] - counts[a],
	);
	if (present.length === 0) return "No product changes";
	// One type covering nearly everything is the story; skip the stragglers.
	const shown =
		counts[present[0]] > productCount * 0.9 ? present.slice(0, 1) : present;
	return shown
		.slice(0, 2)
		.map((type) => formatCount(counts[type], ...COUNT_LABELS[type]))
		.join(" and ");
}

function describeChanges(changes: ChangeSummary[]): string | null {
	const facts: string[] = [];

	const restocks = changes.flatMap((c) =>
		c.type === "restock" && c.units !== null
			? [{ title: c.title, units: c.units }]
			: [],
	);
	if (restocks.length > 0) {
		const top = restocks.reduce((a, b) => (b.units > a.units ? b : a));
		const units = restocks.reduce((sum, c) => sum + c.units, 0);
		const topLabel = `+${top.units.toLocaleString("en-US")}`;
		facts.push(
			restocks.length === 1
				? `${top.title}: ${topLabel}`
				: `${formatCount(units, "unit", "units")} restocked, the most for ${top.title} (${topLabel})`,
		);
	}

	for (const [type, label] of [
		["price_increase", "Increases"],
		["price_decrease", "Cuts"],
	] as const) {
		const percents = changes.flatMap((c) =>
			c.type === type && c.price?.percent != null
				? [Math.abs(c.price.percent)]
				: [],
		);
		if (percents.length === 0) continue;
		const min = Math.min(...percents);
		const max = Math.max(...percents);
		facts.push(`${label} of ${min === max ? `${min}%` : `${min}% to ${max}%`}`);
	}

	return facts.length > 0 ? facts.join(". ") : null;
}

/** Stands in for the API's category until it is deployed. Same rule. */
function categorize({ newsItems, productChanges }: SalesEvent): EventCategory {
	const count = (type: EventChangeType) =>
		productChanges.filter((c) => c.changeType === type).length;
	const isSaleEnding =
		productChanges.length > 0 &&
		count("new_product") === 0 &&
		count("price_increase") * 10 >= productChanges.length * 9;
	return newsItems.length > 0 && !isSaleEnding ? "sale" : "restock";
}

export function summarizeEvent(event: SalesEvent): EventSummary {
	const changes = dedupeProductChanges(event.productChanges).map(
		summarizeChange,
	);
	const counts: Record<EventChangeType, number> = {
		new_product: 0,
		restock: 0,
		price_decrease: 0,
		price_increase: 0,
	};
	for (const change of changes) counts[change.type]++;
	const productCount = new Set(changes.map((c) => c.productId)).size;

	const mostlyIncreases = counts.price_increase > productCount * 0.9;
	const priority = (c: ChangeSummary) =>
		mostlyIncreases && c.type === "price_increase"
			? -1
			: PREVIEW_PRIORITY[c.type];
	const weight = (c: ChangeSummary) => c.units ?? c.price?.to ?? 0;
	changes.sort(
		(a, b) =>
			Number(a.image === null) - Number(b.image === null) ||
			priority(a) - priority(b) ||
			weight(b) - weight(a) ||
			a.title.localeCompare(b.title),
	);

	const mainNews =
		event.newsItems.find((item) => item.source === "kickstarter") ??
		event.newsItems[0] ??
		null;

	return {
		id: event.id,
		category: event.category ?? categorize(event),
		date: roundToQuarterHour(event.startedAt),
		title: mainNews?.title ?? describeCounts(counts, productCount),
		fact: mainNews ? null : describeChanges(changes),
		mainNews,
		otherNews: event.newsItems.filter((item) => item !== mainNews),
		counts,
		productCount,
		size:
			productCount >= 100 ? "large" : productCount <= 12 ? "small" : "medium",
		changes,
	};
}

export function filterChanges(
	changes: ChangeSummary[],
	query: string,
	type: EventChangeType | undefined,
): ChangeSummary[] {
	const needle = query.trim().toLowerCase();
	return changes.filter(
		(c) => (!type || c.type === type) && c.title.toLowerCase().includes(needle),
	);
}
