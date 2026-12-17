import { describe, it, expect, beforeEach, afterEach, inject } from 'vitest';
import * as L from 'leaflet';
import OpenCageGeocodingControl, {
  OpenCageGeocoder,
  openCageGeocoding,
} from '../src/js/L.Control.OpenCageGeocoding.js';

// Runs once per Leaflet version (see the projects in vitest.config.js),
// against a real map rather than mocks.
describe(`with Leaflet ${L.version}`, () => {
  let map;

  beforeEach(() => {
    const div = document.createElement('div');
    document.body.appendChild(div);
    map = new L.Map(div).setView([51.5, -0.12], 10);
  });

  afterEach(() => {
    map.remove();
    document.body.replaceChildren();
  });

  it('runs against the Leaflet version this project is for', () => {
    expect(L.version.startsWith(inject('leafletVersion'))).toBe(true);
  });

  it('registers the control on L.Control', () => {
    expect(L.Control.OpenCageGeocoding).toBe(OpenCageGeocodingControl);
    expect(L.Control.openCageGeocoding).toBe(openCageGeocoding);
    expect(L.Control.OpenCageGeocoding.Geocoder).toBe(OpenCageGeocoder);
  });

  it('is a Leaflet control that keeps its default and given options', () => {
    const control = L.Control.openCageGeocoding({ key: 'k', limit: 3 });
    expect(control).toBeInstanceOf(L.Control);
    expect(control.options).toMatchObject({
      key: 'k',
      limit: 3,
      position: 'topright',
    });
  });

  it('adds itself to the map', () => {
    const control = new OpenCageGeocodingControl({ key: 'k' }).addTo(map);
    const container = control.getContainer();

    expect(map.getContainer().contains(container)).toBe(true);
    expect(container.parentNode.className).toContain('leaflet-right');
    expect(container.querySelector('input[role="combobox"]')).not.toBeNull();

    control.remove();
    expect(map.getContainer().contains(container)).toBe(false);
  });

  it('expands and collapses when the button is clicked', () => {
    const control = new OpenCageGeocodingControl({ key: 'k' }).addTo(map);
    const button = control.getContainer().querySelector('button');
    const click = () =>
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    click();
    expect(control.getContainer().classList).toContain(
      'leaflet-control-opencage-geocoding-expanded'
    );
    click();
    expect(control.getContainer().classList).not.toContain(
      'leaflet-control-opencage-geocoding-expanded'
    );
  });

  it('turns API results into Leaflet LatLng and LatLngBounds', () => {
    const [result] = new OpenCageGeocoder()._processResults({
      results: [
        {
          formatted: 'London',
          geometry: { lat: 51.5, lng: -0.12 },
          bounds: {
            southwest: { lat: 51.3, lng: -0.5 },
            northeast: { lat: 51.7, lng: 0.3 },
          },
        },
      ],
    });

    expect(result.center).toBeInstanceOf(L.LatLng);
    expect(result.bounds).toBeInstanceOf(L.LatLngBounds);
    expect(result.bounds.contains(result.center)).toBe(true);
  });

  it('puts a marker with a popup on the map for a selected result', () => {
    const control = new OpenCageGeocodingControl({ key: 'k' }).addTo(map);
    const result = { name: '<b>London</b>', center: new L.LatLng(51.5, -0.12) };

    control.markGeocode(result);
    const marker = control._geocodeMarker;
    expect(marker).toBeInstanceOf(L.Marker);
    expect(map.hasLayer(marker)).toBe(true);
    expect(marker.getLatLng().equals(result.center)).toBe(true);
    // the name is shown as text, not parsed as HTML
    expect(marker.getPopup().getContent().textContent).toBe('<b>London</b>');

    // a second result replaces the first marker
    control.markGeocode({ ...result, center: new L.LatLng(48.85, 2.35) });
    expect(map.hasLayer(marker)).toBe(false);
  });

  it('reverse geocodes any location shape', () => {
    const geocoder = new OpenCageGeocoder({ key: 'k' });
    const queries = [];
    geocoder._makeRequest = (url, params) => queries.push(params.q);

    for (const location of [
      new L.LatLng(51.5, -0.12),
      [51.5, -0.12],
      [51.5, -0.12, 30],
      { lat: 51.5, lng: -0.12 },
      { lat: 51.5, lon: -0.12 },
    ]) {
      geocoder.reverse(location, 10, () => {});
    }

    expect(new Set(queries)).toEqual(new Set(['51.5,-0.12']));
    expect(queries).toHaveLength(5);
  });
});
