"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as topojson from "topojson-client";
import { geoPath, geoConicEqualArea } from "d3-geo";
import { zoom } from "d3-zoom";
import { select } from "d3-selection";
import us from "us-atlas/counties-10m.json";

const width = 960;
const height = 600;

type CountyColor = "white" | "blue" | "red";

const NEXT_COLOR: Record<CountyColor, CountyColor> = {
  white: "blue",
  blue: "red",
  red: "white",
};

const FILL_CLASS: Record<CountyColor, string> = {
  white: "fill-white hover:fill-gray-100",
  blue: "fill-blue-500 hover:fill-blue-400",
  red: "fill-red-500 hover:fill-red-400",
};

export default function Texas() {
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement>(null);
  const labelsRef = useRef<SVGGElement>(null);

  const [colors, setColors] = useState<Record<string, CountyColor>>({});


  const cycleCounty = (id: string) => {
    setColors((prev) => {
      const current = prev[id] ?? "white";
      return { ...prev, [id]: NEXT_COLOR[current] };
    });
  };
  // Projection + path strings computed once, not on every render
  const paths = useMemo(() => {
    const counties = topojson
      .feature(us, us.objects.counties)
      .features.filter((d) => d.id.startsWith("48"));

    const projection = geoConicEqualArea()
      .parallels([27.5, 35])
      .rotate([100, 0])
      .fitExtent(
        [[20, 20], [width - 20, height - 20]],
        { type: "FeatureCollection", features: counties }
      );

    const pathGenerator = geoPath(projection);
    return counties.map((c) => ({
      id: c.id,
      d: pathGenerator(c),
      name: c.properties.name,
      centroid: pathGenerator.centroid(c),
    }));
  }, []);

  useEffect(() => {
    const svg = select(svgRef.current);


    const z = zoom()
      .scaleExtent([1, 8])
      .translateExtent([[0, 0], [width, height]])
      .on("zoom", (event) => {
        const { k } = event.transform;
        gRef.current?.setAttribute("transform", event.transform.toString());
        labelsRef.current?.setAttribute("font-size", String(15 / k));
        labelsRef.current?.setAttribute("visibility", k >= 2 ? "visible" : "hidden");
      });

    svg.call(z);
    return () => {
      svg.on(".zoom", null);
    };
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full border border-gray-200 rounded-lg bg-slate-50"
      >
        <g ref={gRef} className="counties">
          {paths.map(({ id, d }) => {
            const color = colors[id] ?? "white";
            return (
              <path
                key={id}
                d={d}
                vectorEffect="non-scaling-stroke"
                onClick={() => cycleCounty(id)}
                className={`cursor-pointer stroke-black stroke-[1.5] transition-colors duration-200 ${FILL_CLASS[color]}`}
              />
            );
          })}
          <g ref={labelsRef} fontSize={10} visibility="hidden"
            className="fill-gray-700 select-none pointer-events-none">
            {paths.map(({ id, name, centroid: [x, y] }) => (
              <text key={id} x={x} y={y} textAnchor="middle" dominantBaseline="central">
                {name}
              </text>
            ))}
            </g>
        </g>
      </svg>
    </div>
  );
}
