# OpenCage Geocoding Control for Leaflet

A [Leaflet](http://leafletjs.com/) geocoding control that uses OpenCage's [geocoding API](https://opencagedata.com).

Check out a demo page in `/demo`. Or take a look at the live [demo](https://opencagedata.com/tutorials/geocode-in-leaflet).

Note: if you want location autosuggest then what you want is [OpenCage's geosearch](https://opencagedata.com/geosearch), not geocoding.

## Dependencies

Leaflet version 1.9.x or 2.0 (from version 2.6 of this plugin; tested against 2.0.0-beta.6). The same package and the same files work with both: see [Leaflet 2](#leaflet-2).

Browsers: Chrome/Edge 111+, Firefox 114+, Safari 16.4+ (the default build target of [Vite](https://vite.dev/config/build-options.html#build-target), which builds this plugin). Internet Explorer is not supported.

## Breaking changes

Starting with version 2.1, Bower is no longer supported. The package is now published on npm in both UMD and ESM formats.

Starting with version 2.4, this plugin uses the native [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) instead of JSONP.

## Installation

### Via npm

```bash
npm install @opencage/leaflet-opencage-geocoding
# or
pnpm add @opencage/leaflet-opencage-geocoding
# or
yarn add @opencage/leaflet-opencage-geocoding
```

The package includes both UMD and ESM builds, which you can import based on your project setup:

```javascript
// ESM
import '@opencage/leaflet-opencage-geocoding';

// CommonJS
require('@opencage/leaflet-opencage-geocoding');
```

### Via CDN (for vanilla JS/HTML projects)

For classic HTML projects, you can use the CDN:

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@opencage/leaflet-opencage-geocoding@2.5.0/dist/css/L.Control.OpenCageGeocoding.min.css"
/>
<script src="https://cdn.jsdelivr.net/npm/@opencage/leaflet-opencage-geocoding@2.5.0/dist/js/L.Control.OpenCageGeocoding.min.js"></script>
```

### Other options

- Clone from GitHub: `git@github.com:opencagedata/leaflet-opencage-geocoding.git`
- Download a [zip or tarball archive](https://github.com/opencagedata/leaflet-opencage-geocoding/tags)

## Usage

Load the plugin's CSS and JavaScript files:

```HTML
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@opencage/leaflet-opencage-geocoding@2.5.0/dist/css/L.Control.OpenCageGeocoding.min.css" />
<script src="https://cdn.jsdelivr.net/npm/@opencage/leaflet-opencage-geocoding@2.5.0/dist/js/L.Control.OpenCageGeocoding.min.js"></script>
```

Add the plugin's control to an `L.Map` instance:

```javascript
var map = new L.Map('map').setView([51.52255, -0.10249], 13);
var options = {
  key: 'your-api-key-here',
  limit: 10,
};
var control = L.Control.openCageGeocoding(options).addTo(map);
new L.TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution:
    '&copy; <a href="https://osm.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);
```

The examples in this README use constructors such as `new L.Map()` rather than
factories such as `L.map()`, so they run on both Leaflet 1.9 and 2.0.

## Leaflet 2

Leaflet 2.0 removed the `L.map()`-style factory functions and only sets the
global `L` in its `leaflet-global.js` build. The plugin works the same way on
both versions; only how you load Leaflet changes.

With script tags, load `leaflet-global.js` before the plugin:

```html
<link
  rel="stylesheet"
  href="https://unpkg.com/leaflet@2.0.0-beta.6/dist/leaflet.css"
/>
<script src="https://unpkg.com/leaflet@2.0.0-beta.6/dist/leaflet-global.js"></script>
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@opencage/leaflet-opencage-geocoding@2.6.0/dist/css/L.Control.OpenCageGeocoding.min.css"
/>
<script src="https://cdn.jsdelivr.net/npm/@opencage/leaflet-opencage-geocoding@2.6.0/dist/js/L.Control.OpenCageGeocoding.min.js"></script>
```

`L.Control.OpenCageGeocoding` and `L.Control.openCageGeocoding()` are then
available as with Leaflet 1.9.

With a bundler, import the classes:

```javascript
import { Map, TileLayer } from 'leaflet';
import { OpenCageGeocodingControl } from '@opencage/leaflet-opencage-geocoding';
import '@opencage/leaflet-opencage-geocoding/dist/css/L.Control.OpenCageGeocoding.min.css';

const map = new Map('map').setView([51.52255, -0.10249], 13);
new OpenCageGeocodingControl({ key: 'your-api-key-here' }).addTo(map);
```

Leaflet 2 has no CommonJS build, so `require()` only works with Leaflet 1.9.

## Customizing

By default, when a geocoding result is found, the control will centre the map on it and place a marker
at its location. This can be customised by overwriting the control's markGeocode function to perform
any action desired.

For example:

```javascript
var control = L.Control.openCageGeocoding(options).addTo(map);

control.markGeocode = function (result) {
  var bounds = result.bounds; // an L.LatLngBounds, absent for some results
  if (!bounds) {
    return;
  }
  new L.Polygon([
    bounds.getSouthEast(),
    bounds.getNorthEast(),
    bounds.getNorthWest(),
    bounds.getSouthWest(),
  ]).addTo(map);
};
```

This will add a polygon representing the result's bounding box when a result is selected.

## Options

You can overwrite the following options, for example, to translate.

```javascript
var options = {
    key: '', // your OpenCage API key
    limit: 5 // number of results to be displayed
    position: 'topright',
    placeholder: 'Search...', // the text in the empty search box
    iconLabel: 'Search', // screen-reader name of the button that opens the control
    errorMessage: 'Nothing found.',
    showResultIcons: false,
    collapsed: true,
    expand: 'click',
    addResultToMap: true, // if a map marker should be added after the user clicks a result
    onResultClick: undefined, // callback with result as first parameter
    resultExtension: {
        geohash: "annotations.geohash",
        what3words: "annotations.what3words",
        addressComponents: "components"
    }, //if additional attributes from OpenCage search API should be added to the result
    geocodingQueryParams: {}, // extra query parameters sent with forward geocoding requests
    reverseQueryParams: {} // extra query parameters sent with reverse geocoding requests
};

var control = L.Control.openCageGeocoding(options).addTo(map);

```

Any [OpenCage API parameter](https://opencagedata.com/api#forward-opt) can be
passed via `geocodingQueryParams` and `reverseQueryParams`, for example
`{ language: 'de', countrycode: 'de' }`.

## Reverse geocoding

The geocoder can also be used directly, without the control, to turn coordinates
into a place name or addresss:

```javascript
var geocoder = L.Control.OpenCageGeocoding.geocoder({
  key: 'your-api-key-here',
});

map.on('click', function (e) {
  // the second argument (scale) is ignored
  geocoder.reverse(e.latlng, map.getZoom(), function (results) {
    if (results[0]) {
      new L.Marker(results[0].center).addTo(map);
    }
  });
});
```

`reverse()` accepts an `L.LatLng` object, a `[lat, lng]` array or `{lat, lng}`
(the shapes Leaflet 1.x's `L.latLng()` accepts). It throws a `TypeError` for
anything else.

## Contributing

See `CONTRIBUTING.md` file.

## License

See `LICENSE` file.

### Who is OpenCage GmbH?

<a href="https://opencagedata.com"><img src="opencage_logo_300_150.png"></a>

We run the [OpenCage Geocoder](https://opencagedata.com). Learn more [about us](https://opencagedata.com/about).

We also run [Geomob](https://thegeomob.com), a series of regular meetups for location based service creators, where we do our best to highlight geoinnovation. If you like geo stuff, you will probably enjoy [the Geomob podcast](https://thegeomob.com/podcast/).
