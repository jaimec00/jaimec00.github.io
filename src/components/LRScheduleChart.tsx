import { useMemo, useState } from 'react';
import {
	CartesianGrid,
	Line,
	LineChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
	type TooltipContentProps,
} from 'recharts';
import '../styles/viz.css';

/*
 * An interactive figure: three learning-rate schedules, with the warmup length
 * and run length under the reader's control.
 *
 * This is the pattern to copy for any interactive chart in a post. The shape:
 *   - state lives in the component, so the chart is a self-contained island
 *   - colors come from CSS classes (see viz.css), never hardcoded hex, so the
 *     figure follows light/dark without re-rendering
 *   - a table view mirrors the chart, so no value is reachable only by hovering
 *
 * Drop it in an .mdx post with a client directive:
 *   <LRScheduleChart client:visible />
 * `client:visible` defers hydration until it scrolls into view, so a reader who
 * never reaches the figure never downloads its JavaScript.
 */

const PEAK = 3.0; // learning rate in units of 1e-4, so the axis reads 0–3
const SAMPLES = 140;

type Row = { step: number; cosine: number; linear: number; constant: number };

const SERIES = [
	{ key: 'cosine', label: 'Cosine decay', cls: 's1' },
	{ key: 'linear', label: 'Linear decay', cls: 's2' },
	{ key: 'constant', label: 'Constant', cls: 's3' },
] as const;

function buildData(warmup: number, total: number): Row[] {
	// Warmup can't outlast the run; keep a step of decay so the ratio is finite.
	const w = Math.min(warmup, total - 1);
	const rows: Row[] = [];

	for (let i = 0; i <= SAMPLES; i++) {
		const step = Math.round((i / SAMPLES) * total);

		if (w > 0 && step < w) {
			const ramp = PEAK * (step / w);
			rows.push({ step, cosine: ramp, linear: ramp, constant: ramp });
			continue;
		}

		const progress = (step - w) / (total - w);
		rows.push({
			step,
			cosine: PEAK * 0.5 * (1 + Math.cos(Math.PI * progress)),
			linear: PEAK * (1 - progress),
			constant: PEAK,
		});
	}

	return rows;
}

const fmtStep = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : `${n}`);
const fmtLR = (n: number) => n.toFixed(2);

function ChartTooltip({ active, payload, label }: TooltipContentProps<number, string>) {
	if (!active || !payload?.length) return null;

	return (
		<div className="viz-tooltip">
			<div className="x">step {fmtStep(Number(label))}</div>
			<dl>
				{payload.map((entry) => {
					const series = SERIES.find((s) => s.key === entry.dataKey);
					return (
						<div key={String(entry.dataKey)} style={{ display: 'contents' }}>
							<span className={`key ${series?.cls ?? ''}`} aria-hidden="true" />
							<dt>{series?.label ?? String(entry.dataKey)}</dt>
							<dd>{fmtLR(Number(entry.value))}</dd>
						</div>
					);
				})}
			</dl>
		</div>
	);
}

export default function LRScheduleChart() {
	const [warmup, setWarmup] = useState(500);
	const [total, setTotal] = useState(10000);
	const [showTable, setShowTable] = useState(false);

	const data = useMemo(() => buildData(warmup, total), [warmup, total]);

	// A dozen evenly spaced rows — enough to read the shape without a wall of numbers.
	const tableRows = useMemo(() => {
		const stride = Math.ceil(data.length / 12);
		return data.filter((_, i) => i % stride === 0 || i === data.length - 1);
	}, [data]);

	return (
		<figure className="viz-root">
			<figcaption>
				<h3 className="viz-title">Learning rate over a run</h3>
				<p className="viz-subtitle">
					Three schedules sharing a warmup. Drag either control to see how the shape responds.
				</p>
			</figcaption>

			<div className="viz-controls">
				<div className="viz-control">
					<label htmlFor="lr-warmup">
						Warmup steps <b>{fmtStep(warmup)}</b>
					</label>
					<input
						id="lr-warmup"
						type="range"
						min={0}
						max={2000}
						step={50}
						value={warmup}
						onChange={(e) => setWarmup(Number(e.target.value))}
					/>
				</div>

				<div className="viz-control">
					<label htmlFor="lr-total">
						Total steps <b>{fmtStep(total)}</b>
					</label>
					<input
						id="lr-total"
						type="range"
						min={2000}
						max={20000}
						step={500}
						value={total}
						onChange={(e) => setTotal(Number(e.target.value))}
					/>
				</div>
			</div>

			<ul className="viz-legend">
				{SERIES.map((s) => (
					<li key={s.key}>
						<span className={`key ${s.cls}`} aria-hidden="true" />
						{s.label}
					</li>
				))}
			</ul>

			<div style={{ width: '100%', height: 280 }}>
				<ResponsiveContainer>
					<LineChart data={data} margin={{ top: 4, right: 12, bottom: 4, left: 0 }}>
						{/* Horizontal hairlines only — vertical rules duplicate the crosshair. */}
						<CartesianGrid stroke="var(--viz-grid)" strokeWidth={1} vertical={false} />
						<XAxis
							dataKey="step"
							type="number"
							domain={[0, total]}
							tickFormatter={fmtStep}
							tick={{ fill: 'var(--viz-text-muted)', fontSize: 11 }}
							stroke="var(--viz-axis)"
							tickLine={false}
						/>
						<YAxis
							domain={[0, PEAK]}
							tickFormatter={fmtLR}
							tick={{ fill: 'var(--viz-text-muted)', fontSize: 11 }}
							stroke="var(--viz-axis)"
							tickLine={false}
							width={44}
							label={{
								value: 'LR (×10⁻⁴)',
								angle: -90,
								position: 'insideLeft',
								style: { fill: 'var(--viz-text-muted)', fontSize: 11, textAnchor: 'middle' },
							}}
						/>
						{/* One tooltip lists every series at that x, so the pointer never
						    has to land on a 2px line to get a value. */}
						<Tooltip
							content={ChartTooltip}
							cursor={{ stroke: 'var(--viz-axis)', strokeWidth: 1 }}
						/>
						{SERIES.map((s) => (
							<Line
								key={s.key}
								className={s.cls}
								type="monotone"
								dataKey={s.key}
								strokeWidth={2}
								strokeLinecap="round"
								strokeLinejoin="round"
								dot={false}
								activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--viz-surface)' }}
								isAnimationActive={false}
							/>
						))}
					</LineChart>
				</ResponsiveContainer>
			</div>

			<button
				type="button"
				className="viz-table-toggle"
				aria-expanded={showTable}
				onClick={() => setShowTable((v) => !v)}
			>
				{showTable ? 'Hide data table' : 'Show data table'}
			</button>

			{showTable && (
				<div className="viz-table-wrap">
					<table className="viz-table">
						<caption className="viz-subtitle" style={{ captionSide: 'bottom', textAlign: 'left' }}>
							Learning rate (×10⁻⁴), sampled across the run.
						</caption>
						<thead>
							<tr>
								<th scope="col">Step</th>
								{SERIES.map((s) => (
									<th key={s.key} scope="col">
										{s.label}
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{tableRows.map((row) => (
								<tr key={row.step}>
									<td>{fmtStep(row.step)}</td>
									{SERIES.map((s) => (
										<td key={s.key}>{fmtLR(row[s.key])}</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</figure>
	);
}
