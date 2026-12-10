# Moon Operations Lab

Mert Açar's portfolio of four interactive lunar mission and analysis tools.

[Open the portfolio](https://mertacar-git.github.io/space-lab/)

- **FARSHORE** compares lunar power networks under a shared crossing failure.
- **UMBRA** compares two lunar rover recovery decisions on real elevation data.
- **Apollo Blind** estimates lunar impact locations from archival seismic observations.
- **Lunar Relay** compares packet delivery schedules for a rover relay.

Serve `docs/` with a static HTTP server for local preview. The public deployment is static, and its pinned source commits are listed in [build.json](docs/build.json). Source project links require repository access.

To refresh the builds, place the four source repositories next to this one, install UMBRA and FARSHORE dependencies with `npm ci`, and run `node scripts/build-demos.mjs`. The GitHub Pages source is `main:/docs`.

The demos use data from [NASA LOLA](https://pgda.gsfc.nasa.gov/data/LOLA_5mpp/), [JPL Horizons](https://ssd-api.jpl.nasa.gov/doc/horizons.html), the [Apollo XA seismic archive](https://doi.org/10.7914/SN/XA_1969) and the [Apollo lunar seismic catalog](https://doi.org/10.5281/zenodo.7787610). The Moon texture comes from [NASA LROC / Scientific Visualization Studio](https://svs.gsfc.nasa.gov/4720/). Lunar Relay uses a simulated contact schedule.
