import {Injectable} from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class GoogleMap {

  getMapInfo(url: string): any {
    if (!url) return null;

    let lat: number | null = null;
    let lng: number | null = null;
    let place: string | undefined;

    // Try to extract place name (regular URLs)
    // Matches: /place/Starbucks+Coffee or /place/Central+Park
    // Pattern: /place/ followed by anything except / or @
    const placeMatch = url.match(/\/place\/([^\/@]+)/);
    if (placeMatch) {
      place = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
    }

    // Method 1: @ format (regular share URLs)
    // Matches: @40.7580,-73.9855
    // Pattern: @ followed by two numbers (lat, lng) separated by comma
    const atMatch = url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
    if (atMatch) {
      lat = parseFloat(atMatch[1]);
      lng = parseFloat(atMatch[2]);
    }

    // Method 2: !3d/!4d format (some URLs)
    // Matches: !3d40.7580!4d-73.9855
    // Pattern: Google's internal parameter format
      const dataMatch = url.match(/!3d(-?\d+\.?\d*)!4d(-?\d+\.?\d*)/);
      if (dataMatch) {
        lat = parseFloat(dataMatch[1]);
        lng = parseFloat(dataMatch[2]);
      }

    // Method 3: Embed URL format (!2d is lng, !3d is lat)
    if (lat === null || lng === null) {
      const embedMatch = url.match(/!2d(-?\d+\.?\d*)!3d(-?\d+\.?\d*)/);
      if (embedMatch) {
        lng = parseFloat(embedMatch[1]);
        lat = parseFloat(embedMatch[2]);
      }
    }

    // Extract place from embed URL if not found yet
    if (!place) {
      const embedPlaceMatch = url.match(/!2s([^!]+)(?:!|$)/);
      if (embedPlaceMatch) {
        place = decodeURIComponent(embedPlaceMatch[1].replace(/\+/g, ' '));
      }
    }

    if (lat === null || lng === null) return null;

    console.log({lat, lng, place});
    return {lat, lng, place};

  }
}
