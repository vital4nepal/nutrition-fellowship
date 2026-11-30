import { Bar, BarChart, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { axisTick, chartColors } from '../../lib/chartColors';

const format = (value) => value.toLocaleString('en-US');

const IndicatorChart = ({ title, data }) => {
  const latest = data[data.length - 1];
  const previous = data.length > 1 ? data[data.length - 2] : undefined;
  const change = previous ? latest.value - previous.value : 0;
  const ChangeIcon = change < 0 ? TrendingDown : TrendingUp;

  return (
    <div className="border border-line bg-surface p-5">
      <h3 className="font-sans text-sm font-medium text-muted">{title}</h3>
      <p className="mt-1 font-serif text-3xl font-semibold text-green">{format(latest.value)}</p>
      <p className="flex min-h-6 items-center gap-1 text-sm text-muted">
        {previous && (
          <>
            <ChangeIcon className="h-4 w-4" aria-hidden="true" />
            {change > 0 ? '+' : ''}
            {format(change)} from {previous.name}
          </>
        )}
      </p>
      <div className="mt-3 h-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 22, right: 4, left: 4, bottom: 0 }}>
            <XAxis dataKey="name" tick={axisTick} tickLine={false} axisLine={{ stroke: chartColors.text }} />
            <YAxis hide domain={[0, 'dataMax']} />
            <Bar dataKey="value" name={title} fill={chartColors.strong} isAnimationActive={false}>
              <LabelList
                dataKey="value"
                position="top"
                formatter={format}
                fontSize={15}
                fill={chartColors.ink}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default IndicatorChart;
