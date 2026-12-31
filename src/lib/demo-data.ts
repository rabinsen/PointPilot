import { FlightDeal, HotelDeal } from "./types";
import { calculateCpp, classifyCpp } from "./valuation";

const lastChecked = "2026-12-31T15:36:22-05:00";

function flight(
  values: Omit<FlightDeal, "cpp" | "valuation" | "lastChecked">,
): FlightDeal {
  const cpp = calculateCpp(values.cashPrice, values.taxes, values.chasePoints);
  return { ...values, cpp, valuation: classifyCpp(cpp), lastChecked };
}

export const flightDeals: FlightDeal[] = [
  flight({
    id: "demo-ac-pit-kath",
    airline: "Air Canada",
    operatingAirline: "Air Canada",
    origin: "PIT",
    destination: "KTM",
    departureDate: "Mar 18, 2027",
    arrivalDate: "Mar 19, 2027",
    departureTime: "8:35 PM",
    arrivalTime: "9:15 PM",
    duration: "20h 40m",
    stops: 1,
    cabin: "Economy",
    partner: "Air Canada Aeroplan",
    awardPoints: 75000,
    chasePoints: 75000,
    transferRatio: "1:1",
    taxes: 85,
    cashPrice: 1450,
    status: "estimated",
    bookingUrl: "https://www.aircanada.com/",
  }),
  flight({
    id: "demo-united-pit-kath",
    airline: "United Airlines",
    operatingAirline: "United Airlines",
    origin: "PIT",
    destination: "KTM",
    departureDate: "Apr 9, 2027",
    arrivalDate: "Apr 10, 2027",
    departureTime: "6:20 PM",
    arrivalTime: "10:05 PM",
    duration: "22h 45m",
    stops: 1,
    cabin: "Economy",
    partner: "United MileagePlus",
    awardPoints: 88000,
    chasePoints: 88000,
    transferRatio: "1:1",
    taxes: 112,
    cashPrice: 1520,
    status: "estimated",
    bookingUrl: "https://www.united.com/",
  }),
  flight({
    id: "demo-ba-pit-kath",
    airline: "British Airways",
    operatingAirline: "British Airways",
    origin: "PIT",
    destination: "LHR",
    departureDate: "May 5, 2027",
    arrivalDate: "May 6, 2027",
    departureTime: "9:10 PM",
    arrivalTime: "10:20 AM",
    duration: "18h 10m",
    stops: 2,
    cabin: "Premium Economy",
    partner: "British Airways Executive Club",
    awardPoints: 112000,
    chasePoints: 112000,
    transferRatio: "1:1",
    taxes: 260,
    cashPrice: 2050,
    status: "estimated",
    bookingUrl: "https://www.britishairways.com/",
  }),
];

function hotel(values: Omit<HotelDeal, "cpp" | "valuation" | "lastChecked">): HotelDeal {
  const cpp = calculateCpp(values.cashPrice, values.taxesAndFees, values.chasePoints);
  return { ...values, cpp, valuation: classifyCpp(cpp), lastChecked };
}

export const hotelDeals: HotelDeal[] = [
  hotel({
    id: "demo-hyatt-kathmandu",
    name: "Hyatt Regency Kathmandu",
    city: "Kathmandu",
    brand: "Hyatt",
    category: 4,
    checkIn: "Mar 18, 2027",
    checkOut: "Mar 23, 2027",
    nights: 5,
    roomType: "King Room",
    partner: "World of Hyatt",
    awardPoints: 20000,
    chasePoints: 30000,
    transferRatio: "1:1.5",
    taxesAndFees: 85,
    cashPrice: 920,
    status: "estimated",
    bookingUrl: "https://www.hyatt.com/",
  }),
  hotel({
    id: "demo-marriott-kathmandu",
    name: "Kathmandu Marriott Hotel",
    city: "Kathmandu",
    brand: "Marriott",
    category: 5,
    checkIn: "Apr 9, 2027",
    checkOut: "Apr 14, 2027",
    nights: 5,
    roomType: "Deluxe King",
    partner: "Marriott Bonvoy",
    awardPoints: 85000,
    chasePoints: 42500,
    transferRatio: "1:1",
    taxesAndFees: 120,
    cashPrice: 1150,
    status: "estimated",
    bookingUrl: "https://www.marriott.com/",
  }),
];
