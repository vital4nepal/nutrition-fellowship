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
  referenceLabel,
  xAxisLabel,
  yAxisLabel,
}) => {
  const isMobile = useIsMobile();

  return (
    <div className="w-full h-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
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
          {referenceValue !== undefined && (
            <ReferenceLine
              y={referenceValue}
              stroke={chartColors.negativeStrong}
              strokeDasharray="6 4"
              ifOverflow="extendDomain"
              label={{ value: `${referenceLabel ?? 'Target'}: ${referenceValue}%`, position: 'insideTopRight', fill: chartColors.negativeStrong, fontSize: 15 }}
            />
          )}
          <Bar
            dataKey="value"
            fill={chartColors.strong}
            name={title}
            barSize={isMobile ? barSize * 0.7 : barSize}
            animationDuration={750}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default OutputChart;
