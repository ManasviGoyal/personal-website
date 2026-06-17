import https from "node:https";
import { feature } from "topojson-client";

https
  .get("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json", (res) => {
    let data = "";
    res.on("data", (c) => (data += c));
    res.on("end", () => {
      const topo = JSON.parse(data);
      const names = feature(topo, topo.objects.countries)
        .features.map((f) => f.properties.name)
        .sort();
      console.log(names.join("\n"));
    });
  })
  .on("error", console.error);
