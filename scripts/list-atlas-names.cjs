const https = require("https");
const fs = require("fs");
const { feature } = require("topojson-client");

https.get("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json", (res) => {
  let data = "";
  res.on("data", (c) => (data += c));
  res.on("end", () => {
    const topo = JSON.parse(data);
    const names = feature(topo, topo.objects.countries)
      .features.map((f) => f.properties.name)
      .sort();
    fs.writeFileSync("atlas-names.txt", names.join("\n"));
    console.log("wrote", names.length);
  });
});
