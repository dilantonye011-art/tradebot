'use client';

import { useEffect, useRef } from 'react';
import { createChart, ColorType, IChartApi, LineData } from 'lightweight-charts';

interface PriceChartProps {
  data: LineData[];
  height?: number;
}

// Graphique en courbe (évolution du solde, prix simple)
// basé sur Lightweight Charts, thémé pour le mode sombre.
export function PriceChart({ data, height = 300 }: PriceChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      height,
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#848E9C',
      },
      grid: {
        vertLines: { color: '#2B3139' },
        horzLines: { color: '#2B3139' },
      },
      rightPriceScale: { borderColor: '#2B3139' },
      timeScale: { borderColor: '#2B3139' },
    });

    const series = chart.addAreaSeries({
      lineColor: '#F0B90B',
      topColor: 'rgba(240, 185, 11, 0.3)',
      bottomColor: 'rgba(240, 185, 11, 0.0)',
      lineWidth: 2,
    });

    series.setData(data);
    chart.timeScale().fitContent();
    chartRef.current = chart;

    const handleResize = () => {
      if (containerRef.current) chart.applyOptions({ width: containerRef.current.clientWidth });
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [data, height]);

  return <div ref={containerRef} className="w-full" />;
}
