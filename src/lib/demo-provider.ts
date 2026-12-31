import { FlightSearchProvider, HotelSearchProvider } from "./providers";
import { flightDeals, hotelDeals } from "./demo-data";

export class DemoFlightProvider implements FlightSearchProvider {
  async search(query: unknown): Promise<typeof flightDeals> {
    void query;
    return flightDeals;
  }
}

export class DemoHotelProvider implements HotelSearchProvider {
  async search(query: unknown): Promise<typeof hotelDeals> {
    void query;
    return hotelDeals;
  }
}
