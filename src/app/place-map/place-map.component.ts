import {
  afterNextRender,
  Component,
  DestroyRef,
  type ElementRef,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type * as Leaflet from 'leaflet';
import type { Coordinates } from '../../core/place';
import { markerClass } from '../place-marker';

/** A place as a pin on the map. */
export interface MapPin {
  readonly id: string;
  /**
   * The number or letter shown on the pin, the same as on its card and in the list: a number
   * for an office for the student's steps, a letter for an everyday place.
   */
  readonly label: string;
  readonly name: string;
  readonly coordinates: Coordinates;
  /** True for an everyday place: a square pin on the everyday layer (#143). */
  readonly everyday?: boolean;
}

interface LoadedMap {
  readonly L: typeof Leaflet;
  readonly map: Leaflet.Map;
  /** The offices for the student's steps. */
  readonly steps: Leaflet.LayerGroup;
  /** The everyday places (#143), a layer of their own. */
  readonly everyday: Leaflet.LayerGroup;
}

/** Where the map opens when there are no places to show. */
const BOLZANO: Leaflet.LatLngTuple = [46.4983, 11.3548];
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const CREDIT =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/**
 * The map of the places (#133, sketch 14), with OpenStreetMap street images and a pin for each
 * place: round and numbered for the offices for the student's steps, square and lettered for
 * everyday places, which sit on a layer of their own (#143). Leaflet and the street images load only when this component is shown, so
 * the other pages make no request to OpenStreetMap. The map never asks for the student's
 * location.
 *
 * Tapping a pin selects its place; selecting a place elsewhere (the list) highlights its pin and
 * moves the map to it if it is out of view.
 */
@Component({
  selector: 'app-place-map',
  templateUrl: './place-map.component.html',
  host: { class: 'block' },
})
export class PlaceMap {
  readonly pins = input.required<readonly MapPin[]>();
  /** The id of the selected place. */
  readonly selected = model<string | null>(null);

  protected readonly failed = signal(false);

  private readonly container = viewChild.required<ElementRef<HTMLElement>>('map');
  private readonly loaded = signal<LoadedMap | null>(null);
  private readonly markers = new Map<string, { marker: Leaflet.Marker; pin: MapPin }>();

  constructor() {
    const destroyRef = inject(DestroyRef);
    let destroyed = false;
    destroyRef.onDestroy(() => {
      destroyed = true;
      this.loaded()?.map.remove();
    });

    // Loading Leaflet and setting up the map both sit in the try, so any failure shows the
    // "could not load" message instead of an empty box.
    afterNextRender(async () => {
      try {
        const L = leafletFrom(await import('leaflet'));
        if (destroyed) return;
        const map = L.map(this.container().nativeElement, { scrollWheelZoom: false });
        map.attributionControl.setPrefix(false);
        L.tileLayer(TILES, { maxZoom: 19, attribution: CREDIT }).addTo(map);
        this.loaded.set({
          L,
          map,
          steps: L.layerGroup().addTo(map),
          everyday: L.layerGroup().addTo(map),
        });
      } catch {
        this.failed.set(true);
      }
    });

    // New places (the filter changed): draw the pins again and fit the map to them.
    effect(() => {
      const loaded = this.loaded();
      const pins = this.pins();
      if (loaded) untracked(() => this.draw(loaded, pins));
    });

    // Another place selected: highlight its pin and bring it into view.
    effect(() => {
      const loaded = this.loaded();
      const selected = this.selected();
      if (loaded) untracked(() => this.highlight(loaded, selected));
    });
  }

  private draw({ L, map, steps, everyday }: LoadedMap, pins: readonly MapPin[]): void {
    steps.clearLayers();
    everyday.clearLayers();
    this.markers.clear();
    const selected = this.selected();

    for (const pin of pins) {
      const isSelected = pin.id === selected;
      const marker = L.marker([pin.coordinates.lat, pin.coordinates.lon], {
        icon: markerIcon(L, pin, isSelected),
        keyboard: true,
        zIndexOffset: isSelected ? 1000 : 0,
      });
      marker.on('click', () => this.selected.set(pin.id));
      marker.addTo(pin.everyday ? everyday : steps);
      describeMarker(marker, pin, isSelected);
      this.markers.set(pin.id, { marker, pin });
    }

    if (pins.length === 0) {
      map.setView(BOLZANO, 14);
    } else if (pins.length === 1) {
      map.setView([pins[0].coordinates.lat, pins[0].coordinates.lon], 16);
    } else {
      const bounds = L.latLngBounds(pins.map((p) => [p.coordinates.lat, p.coordinates.lon]));
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: 16 });
    }
  }

  private highlight({ L, map }: LoadedMap, selected: string | null): void {
    for (const [id, { marker, pin }] of this.markers) {
      const isSelected = id === selected;
      // Change the pin in place rather than with setIcon(), so a pin focused by keyboard keeps
      // the focus when it is selected.
      marker.options.icon = markerIcon(L, pin, isSelected);
      const element = marker.getElement();
      if (element) element.innerHTML = markerHtml(pin, isSelected);
      marker.setZIndexOffset(isSelected ? 1000 : 0);
      describeMarker(marker, pin, isSelected);
    }
    const chosen = selected ? this.markers.get(selected) : undefined;
    if (chosen && !map.getBounds().contains(chosen.marker.getLatLng())) {
      map.panTo(chosen.marker.getLatLng());
    }
  }
}

/**
 * Leaflet 1.9 is a UMD bundle: in the production build `import('leaflet')` gives it under
 * `default`, while the tests get its exports directly. Take whichever is there.
 */
export function leafletFrom(module: typeof Leaflet): typeof Leaflet {
  return (module as { default?: typeof Leaflet }).default ?? module;
}

/**
 * Both states sit in the same 36 px box, so the pin stays on its point when it grows. The outer
 * span centres the marker, since Leaflet's own styles make the pin element a block.
 */
function markerHtml(pin: MapPin, selected: boolean): string {
  const marker = markerClass(!!pin.everyday, selected);
  return `<span class="flex size-9 items-center justify-center"><span class="${marker}">${escapeHtml(pin.label)}</span></span>`;
}

function markerIcon(L: typeof Leaflet, pin: MapPin, selected: boolean): Leaflet.DivIcon {
  return L.divIcon({
    // No class of our own: Leaflet's default one draws a white box around the pin.
    className: '',
    html: markerHtml(pin, selected),
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

/** Leaflet makes a pin a focusable button; give it the place's name and its state. */
function describeMarker(marker: Leaflet.Marker, pin: MapPin, selected: boolean): void {
  const element = marker.getElement();
  element?.setAttribute('aria-label', `${pin.label}. ${pin.name}`);
  element?.setAttribute('aria-pressed', String(selected));
}

/** The label goes into the pin's HTML, so it is escaped even though it is only a number or letter. */
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
