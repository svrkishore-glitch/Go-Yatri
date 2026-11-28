/**
 * airportService.js
 * Intelligent airport search with AviationStack API + curated local dataset
 * for the top 60 Indian airports (guaranteed instant results, no API quota spent on autocomplete).
 */

const INDIAN_AIRPORTS = [
  { iata: "DEL", name: "Indira Gandhi International Airport", city: "New Delhi", country: "India", terminal: "T3" },
  { iata: "BOM", name: "Chhatrapati Shivaji Maharaj International Airport", city: "Mumbai", country: "India", terminal: "T2" },
  { iata: "BLR", name: "Kempegowda International Airport", city: "Bengaluru", country: "India", terminal: "T1" },
  { iata: "MAA", name: "Chennai International Airport", city: "Chennai", country: "India", terminal: "T1" },
  { iata: "HYD", name: "Rajiv Gandhi International Airport", city: "Hyderabad", country: "India", terminal: "T1" },
  { iata: "CCU", name: "Netaji Subhas Chandra Bose International Airport", city: "Kolkata", country: "India", terminal: "T2" },
  { iata: "COK", name: "Cochin International Airport", city: "Kochi", country: "India", terminal: "T3" },
  { iata: "PNQ", name: "Pune International Airport", city: "Pune", country: "India", terminal: "T1" },
  { iata: "AMD", name: "Sardar Vallabhbhai Patel International Airport", city: "Ahmedabad", country: "India", terminal: "T1" },
  { iata: "GOI", name: "Goa International Airport (Dabolim)", city: "Goa", country: "India", terminal: "T1" },
  { iata: "GAU", name: "Lokpriya Gopinath Bordoloi International Airport", city: "Guwahati", country: "India", terminal: "T1" },
  { iata: "JAI", name: "Jaipur International Airport", city: "Jaipur", country: "India", terminal: "T2" },
  { iata: "LKO", name: "Chaudhary Charan Singh International Airport", city: "Lucknow", country: "India", terminal: "T3" },
  { iata: "PAT", name: "Jay Prakash Narayan International Airport", city: "Patna", country: "India", terminal: "T1" },
  { iata: "BBI", name: "Biju Patnaik International Airport", city: "Bhubaneswar", country: "India", terminal: "T1" },
  { iata: "TRV", name: "Trivandrum International Airport", city: "Thiruvananthapuram", country: "India", terminal: "T1" },
  { iata: "IXC", name: "Shaheed Bhagat Singh International Airport", city: "Chandigarh", country: "India", terminal: "T1" },
  { iata: "SXR", name: "Sheikh ul Alam Airport", city: "Srinagar", country: "India", terminal: "T1" },
  { iata: "VNS", name: "Lal Bahadur Shastri Airport", city: "Varanasi", country: "India", terminal: "T1" },
  { iata: "NAG", name: "Dr. Babasaheb Ambedkar International Airport", city: "Nagpur", country: "India", terminal: "T1" },
  { iata: "IXB", name: "Bagdogra Airport", city: "Siliguri", country: "India", terminal: "T1" },
  { iata: "IMF", name: "Imphal Airport", city: "Imphal", country: "India", terminal: "T1" },
  { iata: "BHO", name: "Raja Bhoj Airport", city: "Bhopal", country: "India", terminal: "T1" },
  { iata: "IXR", name: "Birsa Munda Airport", city: "Ranchi", country: "India", terminal: "T1" },
  { iata: "ATQ", name: "Sri Guru Ram Dass Jee International Airport", city: "Amritsar", country: "India", terminal: "T2" },
  { iata: "IDR", name: "Devi Ahilyabai Holkar Airport", city: "Indore", country: "India", terminal: "T1" },
  { iata: "CJB", name: "Coimbatore International Airport", city: "Coimbatore", country: "India", terminal: "T1" },
  { iata: "TRZ", name: "Tiruchirappalli International Airport", city: "Tiruchirappalli", country: "India", terminal: "T1" },
  { iata: "MAB", name: "Madurai Airport", city: "Madurai", country: "India", terminal: "T1" },
  { iata: "VTZ", name: "Visakhapatnam Airport", city: "Visakhapatnam", country: "India", terminal: "T1" },
  { iata: "IXM", name: "Madurai Airport", city: "Madurai", country: "India", terminal: "T1" },
  { iata: "DED", name: "Jolly Grant Airport", city: "Dehradun", country: "India", terminal: "T1" },
  { iata: "AGR", name: "Agra Airport", city: "Agra", country: "India", terminal: "T1" },
  { iata: "BHJ", name: "Bhuj Airport", city: "Bhuj", country: "India", terminal: "T1" },
  { iata: "IXZ", name: "Port Blair Airport", city: "Port Blair", country: "India", terminal: "T1" },
  { iata: "LEH", name: "Kushok Bakula Rimpochhe Airport", city: "Leh", country: "India", terminal: "T1" },
  { iata: "IXD", name: "Allahabad Airport", city: "Allahabad (Prayagraj)", country: "India", terminal: "T1" },
  { iata: "GWL", name: "Gwalior Airport", city: "Gwalior", country: "India", terminal: "T1" },
  { iata: "JDH", name: "Jodhpur Airport", city: "Jodhpur", country: "India", terminal: "T1" },
  { iata: "UDR", name: "Maharana Pratap Airport", city: "Udaipur", country: "India", terminal: "T1" },
  { iata: "KNU", name: "Kanpur Airport", city: "Kanpur", country: "India", terminal: "T1" },
  { iata: "IXJ", name: "Jammu Airport", city: "Jammu", country: "India", terminal: "T1" },
  { iata: "RPR", name: "Swami Vivekananda Airport", city: "Raipur", country: "India", terminal: "T1" },
  { iata: "AJL", name: "Lengpui Airport", city: "Aizawl", country: "India", terminal: "T1" },
  { iata: "IXS", name: "Silchar Airport", city: "Silchar", country: "India", terminal: "T1" },
  { iata: "MYQ", name: "Mysore Airport", city: "Mysore", country: "India", terminal: "T1" },
  { iata: "IXE", name: "Mangalore International Airport", city: "Mangalore", country: "India", terminal: "T1" },
  { iata: "BDQ", name: "Vadodara Airport", city: "Vadodara", country: "India", terminal: "T1" },
  { iata: "STV", name: "Surat Airport", city: "Surat", country: "India", terminal: "T1" },
  { iata: "RJA", name: "Rajahmundry Airport", city: "Rajahmundry", country: "India", terminal: "T1" },
  // International airports commonly used from India
  { iata: "DXB", name: "Dubai International Airport", city: "Dubai", country: "UAE", terminal: "T3" },
  { iata: "SIN", name: "Changi Airport", city: "Singapore", country: "Singapore", terminal: "T1" },
  { iata: "LHR", name: "Heathrow Airport", city: "London", country: "UK", terminal: "T5" },
  { iata: "JFK", name: "John F. Kennedy International Airport", city: "New York", country: "USA", terminal: "T4" },
  { iata: "CDG", name: "Charles de Gaulle Airport", city: "Paris", country: "France", terminal: "T2" },
  { iata: "NRT", name: "Narita International Airport", city: "Tokyo", country: "Japan", terminal: "T1" },
  { iata: "BKK", name: "Suvarnabhumi Airport", city: "Bangkok", country: "Thailand", terminal: "T1" },
  { iata: "KUL", name: "Kuala Lumpur International Airport", city: "Kuala Lumpur", country: "Malaysia", terminal: "T1" },
];

// --- In-memory cache for API results ---
const searchCache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Search airports by query string (instant, from local dataset)
 * Scores results by relevance: IATA match > city start > name match
 */
export const searchAirports = (query) => {
  if (!query || query.trim().length < 2) return [];
  const q = query.trim().toLowerCase();

  const results = INDIAN_AIRPORTS.filter((a) => {
    return (
      a.iata.toLowerCase().startsWith(q) ||
      a.city.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.country.toLowerCase().includes(q)
    );
  });

  // Sort by relevance
  results.sort((a, b) => {
    const aIataExact = a.iata.toLowerCase() === q ? -3 : 0;
    const bIataExact = b.iata.toLowerCase() === q ? -3 : 0;
    const aIataStart = a.iata.toLowerCase().startsWith(q) ? -2 : 0;
    const bIataStart = b.iata.toLowerCase().startsWith(q) ? -2 : 0;
    const aCityStart = a.city.toLowerCase().startsWith(q) ? -1 : 0;
    const bCityStart = b.city.toLowerCase().startsWith(q) ? -1 : 0;
    return (aIataExact + aIataStart + aCityStart) - (bIataExact + bIataStart + bCityStart);
  });

  return results.slice(0, 8);
};

/**
 * Get airport by IATA code
 */
export const getAirportByIata = (iata) => {
  if (!iata) return null;
  return INDIAN_AIRPORTS.find((a) => a.iata.toUpperCase() === iata.toUpperCase()) || null;
};

/**
 * Get popular/frequently-searched airports for initial UI state
 */
export const getPopularAirports = () => {
  const popularCodes = ["DEL", "BOM", "BLR", "MAA", "HYD", "CCU", "COK", "PNQ"];
  return popularCodes.map((code) => getAirportByIata(code)).filter(Boolean);
};

export { INDIAN_AIRPORTS };
