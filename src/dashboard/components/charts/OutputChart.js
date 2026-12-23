import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { useIsMobile } from '../../hooks/use-mobile';
import { axisLabel, axisTick, chartColors, tooltipStyle } from '../../lib/chartColors';

const OutputChart = ({
  data,
  title,
  dataKey = "name",
  barSize = 50,
  referenceValue,
  xAxisLabel,
  yAxisLabel,
}) => {
  const isMobile = useIsMobile();

  return (
    <div className="w-full h-full">
      <ResponsiveContainer width="100%" height="100%">
        {/* accessibilityLayer: the chart takes the focus and the arrow keys read each value. */}
        <BarChart accessibilityLayer title={title} data={data}margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={chartColors.grid} />
          <XAxis
            dataKey={dataKey}
            tick={axisTick}
            tickLine={false}
            axisLine={{ stroke: chartColors.text }}
            tickMargin={8}
            height={xAxisLabel ? 56 : 36}
            label={xAxisLabel ? { value: xAxisLabel, position: 'insideBottom', ...axisLabel } : undefined}
          />
          <YAxis
            tick={axisTick}
            tickLine={false}
            axisLine={false}
            width={isMobile ? 64 : 80}
            tickFormatter={(value) => value.toLocaleString()}
            tickCount={isMobile ? 4 : 5}
            label={yAxisLabel ? { value: yAxisLabel, angle: -90, position: 'insideLeft', offset: 8, style: { textAnchor: 'middle' }, ...axisLabel } : undefined}
          />
          <Tooltip
            {...tooltipStyle}
            formatter={(value) => [value.toLocaleString(), title]}
          />
          <Bar
            dataKey="value"
            fill={chartColors.strong}
            name={title}
            barSize={isMobile ? barSize * 0.7 : barSize}
            animationDuration={750}
          />
          {/* After the bars, so the line shows over them. The page prints its value above the chart. */}
          {referenceValue !== undefined && (
            <ReferenceLine
              y={referenceValue}
              stroke={chartColors.negativeStrong}
              strokeWidth={2}
              strokeDasharray="6 4"
              ifOverflow="extendDomain"
            />
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default OutputChart;
