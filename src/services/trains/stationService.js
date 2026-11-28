/**
 * stationService.js
 * High-performance local station dataset for instant autocomplete in train searches.
 */

const POPULAR_STATIONS = [
  /**AP Stations */

  { code: "BZA", name: "Vijayawada Junction", city: "Vijayawada", state: "Andhra Pradesh" },
  { code: "VSKP", name: "Visakhapatnam Junction", city: "Visakhapatnam", state: "Andhra Pradesh" },
  { code: "TPTY", name: "Tirupati", city: "Tirupati", state: "Andhra Pradesh" },
  { code: "RU", name: "Renigunta Junction", city: "Tirupati", state: "Andhra Pradesh" },
  { code: "GDR", name: "Gudur Junction", city: "Tirupati", state: "Andhra Pradesh" },
  { code: "RJY", name: "Rajahmundry", city: "Rajamahendravaram", state: "Andhra Pradesh" },
  { code: "SLO", name: "Samalkot Junction", city: "Kakinada", state: "Andhra Pradesh" },
  { code: "CCT", name: "Kakinada Town", city: "Kakinada", state: "Andhra Pradesh" },
  { code: "COA", name: "Kakinada Port", city: "Kakinada", state: "Andhra Pradesh" },
  { code: "ANV", name: "Annavaram", city: "Kakinada", state: "Andhra Pradesh" },
  { code: "TUNI", name: "Tuni", city: "Kakinada", state: "Andhra Pradesh" },
  { code: "NDD", name: "Nidadavolu Junction", city: "West Godavari", state: "Andhra Pradesh" },
  { code: "EE", name: "Eluru", city: "Eluru", state: "Andhra Pradesh" },
  { code: "TNKU", name: "Tanuku", city: "West Godavari", state: "Andhra Pradesh" },
  { code: "BVRT", name: "Bhimavaram Town", city: "Bhimavaram", state: "Andhra Pradesh" },
  { code: "BVRM", name: "Bhimavaram Junction", city: "Bhimavaram", state: "Andhra Pradesh" },
  { code: "AKVD", name: "Akividu", city: "West Godavari", state: "Andhra Pradesh" },
  { code: "NS", name: "Narasapur", city: "Narasapuram", state: "Andhra Pradesh" },
  { code: "MTM", name: "Machilipatnam", city: "Machilipatnam", state: "Andhra Pradesh" },
  { code: "GDV", name: "Gudivada Junction", city: "Krishna", state: "Andhra Pradesh" },

  { code: "TEL", name: "Tenali Junction", city: "Tenali", state: "Andhra Pradesh" },
  { code: "DIG", name: "Duggirala", city: "Guntur", state: "Andhra Pradesh" },
  { code: "GNT", name: "Guntur Junction", city: "Guntur", state: "Andhra Pradesh" },
  { code: "NLPD", name: "Nallapadu Junction", city: "Guntur", state: "Andhra Pradesh" },
  { code: "SAP", name: "Sattenapalle", city: "Palnadu", state: "Andhra Pradesh" },
  { code: "PGRL", name: "Piduguralla", city: "Palnadu", state: "Andhra Pradesh" },

  { code: "BPP", name: "Bapatla", city: "Bapatla", state: "Andhra Pradesh" },
  { code: "NDO", name: "Nidubrolu", city: "Bapatla", state: "Andhra Pradesh" },
  { code: "CLX", name: "Chirala", city: "Chirala", state: "Andhra Pradesh" },
  { code: "OGL", name: "Ongole", city: "Prakasam", state: "Andhra Pradesh" },
  { code: "SKM", name: "Singarayakonda", city: "Prakasam", state: "Andhra Pradesh" },

  { code: "KVZ", name: "Kavali", city: "Nellore", state: "Andhra Pradesh" },
  { code: "NLR", name: "Nellore", city: "Nellore", state: "Andhra Pradesh" },

  { code: "KHT", name: "Sri Kalahasti", city: "Tirupati", state: "Andhra Pradesh" },
  { code: "PAK", name: "Pakala Junction", city: "Chittoor", state: "Andhra Pradesh" },
  { code: "CTO", name: "Chittoor", city: "Chittoor", state: "Andhra Pradesh" },
  { code: "PIL", name: "Piler", city: "Annamayya", state: "Andhra Pradesh" },
  { code: "MPL", name: "Madanapalle Road", city: "Annamayya", state: "Andhra Pradesh" },

  { code: "HX", name: "Kadapa", city: "Kadapa", state: "Andhra Pradesh" },
  { code: "YA", name: "Yerraguntla", city: "Kadapa", state: "Andhra Pradesh" },
  { code: "MOO", name: "Muddanuru", city: "Kadapa", state: "Andhra Pradesh" },
  { code: "RJP", name: "Razampeta", city: "Annamayya", state: "Andhra Pradesh" },
  { code: "NRE", name: "Nandalur", city: "Annamayya", state: "Andhra Pradesh" },
  { code: "KOU", name: "Koduru", city: "Annamayya", state: "Andhra Pradesh" },

  { code: "KRNT", name: "Kurnool City", city: "Kurnool", state: "Andhra Pradesh" },
  { code: "KOLA", name: "Kotla", city: "Kurnool", state: "Andhra Pradesh" },
  { code: "NDL", name: "Nandyal Junction", city: "Nandyal", state: "Andhra Pradesh" },
  { code: "DHNE", name: "Dhone Junction", city: "Nandyal", state: "Andhra Pradesh" },
  { code: "ALPR", name: "Alampur Road", city: "Kurnool", state: "Andhra Pradesh" },
  { code: "AD", name: "Adoni", city: "Kurnool", state: "Andhra Pradesh" },

  { code: "GY", name: "Gooty Junction", city: "Anantapur", state: "Andhra Pradesh" },
  { code: "ATP", name: "Anantapur", city: "Anantapur", state: "Andhra Pradesh" },
  { code: "DMM", name: "Dharmavaram Junction", city: "Sri Sathya Sai", state: "Andhra Pradesh" },
  { code: "SSPN", name: "Sri Sathya Sai Prasanthi Nilayam", city: "Puttaparthi", state: "Andhra Pradesh" },
  { code: "PKD", name: "Penukonda", city: "Sri Sathya Sai", state: "Andhra Pradesh" },
  { code: "HUP", name: "Hindupur", city: "Sri Sathya Sai", state: "Andhra Pradesh" },

  { code: "VZM", name: "Vizianagaram Junction", city: "Vizianagaram", state: "Andhra Pradesh" },
  { code: "VBL", name: "Bobbili Junction", city: "Vizianagaram", state: "Andhra Pradesh" },
  { code: "PVP", name: "Parvatipuram", city: "Parvatipuram", state: "Andhra Pradesh" },

  { code: "CHE", name: "Srikakulam Road", city: "Srikakulam", state: "Andhra Pradesh" },
  { code: "PSA", name: "Palasa", city: "Srikakulam", state: "Andhra Pradesh" },

  { code: "DVD", name: "Duvvada", city: "Visakhapatnam", state: "Andhra Pradesh" },
  { code: "SCM", name: "Simhachalam", city: "Visakhapatnam", state: "Andhra Pradesh" },
  { code: "AKP", name: "Anakapalle", city: "Anakapalle", state: "Andhra Pradesh" },
  { code: "YLM", name: "Elamanchili", city: "Anakapalle", state: "Andhra Pradesh" },
  { code: "NRP", name: "Narsipatnam Road", city: "Anakapalle", state: "Andhra Pradesh" },

  { code: "KAQ", name: "Kolanukonda", city: "Guntur", state: "Andhra Pradesh" },
  { code: "REP", name: "Repalle", city: "Repalle", state: "Andhra Pradesh" },

  { code: "PAP", name: "Pithapuram", city: "Kakinada", state: "Andhra Pradesh" },
  { code: "KVR", name: "Kovvur", city: "East Godavari", state: "Andhra Pradesh" },

  { code: "APT", name: "Anakapalle", city: "Anakapalle", state: "Andhra Pradesh" },
  { code: "MLK", name: "Malkapuram", city: "Visakhapatnam", state: "Andhra Pradesh" },

  { code: "KJJ", name: "Kodavaluru", city: "Nellore", state: "Andhra Pradesh" },
  { code: "OBM", name: "Obulavaripalli", city: "Annamayya", state: "Andhra Pradesh" },

  { code: "MRK", name: "Markapur Road", city: "Prakasam", state: "Andhra Pradesh" },

  { code: "KDP", name: "Kondapuram", city: "Kadapa", state: "Andhra Pradesh" },

  { code: "TPH", name: "Tinpahar Junction", city: "Kurnool", state: "Andhra Pradesh" },

  { code: "PDT", name: "Peddapalli", city: "Peddapalli", state: "Andhra Pradesh" },

  { code: "AJK", name: "Ajjakollu", city: "West Godavari", state: "Andhra Pradesh" },
  { code: "ALM", name: "Alamanda", city: "Vizianagaram", state: "Andhra Pradesh" },
  { code: "BDCR", name: "Bhadrachalam Road", city: "Alluri Sitharama Raju", state: "Andhra Pradesh" },
  { code: "BTNR", name: "Bharath Nagar", city: "Vijayawada", state: "Andhra Pradesh" },

  { code: "GTL", name: "Guntakal Junction", city: "Anantapur", state: "Andhra Pradesh" },
  { code: "PRDT", name: "Proddatur", city: "Kadapa", state: "Andhra Pradesh" },
  { code: "RAL", name: "Repalle", city: "Bapatla", state: "Andhra Pradesh" },
  { code: "NYP", name: "Naupada Junction", city: "Srikakulam", state: "Andhra Pradesh" },
  { code: "MDR", name: "Maddikera", city: "Kurnool", state: "Andhra Pradesh" },

  { code: "KLU", name: "Kalluru", city: "Kurnool", state: "Andhra Pradesh" },
  { code: "DKD", name: "Donakonda", city: "Prakasam", state: "Andhra Pradesh" },
  { code: "GVMH", name: "Gangavaram", city: "Visakhapatnam", state: "Andhra Pradesh" },
  { code: "NYPD", name: "Naupada", city: "Srikakulam", state: "Andhra Pradesh" },
  { code: "SRPM", name: "Siripuram", city: "Visakhapatnam", state: "Andhra Pradesh" },

  { code: "MBD", name: "Mustabada", city: "Krishna", state: "Andhra Pradesh" },
  { code: "PAV", name: "Pedana", city: "Krishna", state: "Andhra Pradesh" },
  { code: "VTM", name: "Vetapalem", city: "Bapatla", state: "Andhra Pradesh" },
  { code: "IPM", name: "Ichchapuram", city: "Srikakulam", state: "Andhra Pradesh" },
  { code: "CMZ", name: "Chimakurthi", city: "Prakasam", state: "Andhra Pradesh" },

  { code: "NML", name: "Nellimarla", city: "Vizianagaram", state: "Andhra Pradesh" },
  { code: "DWP", name: "Dwarapudi", city: "East Godavari", state: "Andhra Pradesh" },
  { code: "GLP", name: "Gollaprolu", city: "Kakinada", state: "Andhra Pradesh" },
  { code: "APTP", name: "Anantapur Town", city: "Anantapur", state: "Andhra Pradesh" },
  { code: "VDE", name: "Vedayapalem", city: "Nellore", state: "Andhra Pradesh" },

  { code: "RLO", name: "Rayalcheruvu", city: "Anantapur", state: "Andhra Pradesh" },
  { code: "TU", name: "Tadipatri", city: "Anantapur", state: "Andhra Pradesh" },
  { code: "MUM", name: "Mangapatnam", city: "Kadapa", state: "Andhra Pradesh" },
  { code: "KCM", name: "Kalasamudram", city: "Anantapur", state: "Andhra Pradesh" },
  { code: "CBM", name: "Cumbum", city: "Prakasam", state: "Andhra Pradesh" },

  
  { code: "NDLS", name: "New Delhi", city: "New Delhi", state: "Delhi" },
  { code: "CSMT", name: "Chhatrapati Shivaji Maharaj Terminus", city: "Mumbai", state: "Maharashtra" },
  { code: "BCT", name: "Mumbai Central", city: "Mumbai", state: "Maharashtra" },
  { code: "LTT", name: "Lokmanya Tilak Terminus", city: "Mumbai", state: "Maharashtra" },
  { code: "SBC", name: "KSR Bengaluru City Junction", city: "Bengaluru", state: "Karnataka" },
  { code: "YPR", name: "Yesvantpur Junction", city: "Bengaluru", state: "Karnataka" },
  { code: "MAS", name: "MGR Chennai Central", city: "Chennai", state: "Tamil Nadu" },
  { code: "MS", name: "Chennai Egmore", city: "Chennai", state: "Tamil Nadu" },
  { code: "HWH", name: "Howrah Junction", city: "Kolkata", state: "West Bengal" },
  { code: "SDAH", name: "Sealdah", city: "Kolkata", state: "West Bengal" },
  { code: "KOAA", name: "Kolkata", city: "Kolkata", state: "West Bengal" },
  { code: "SC", name: "Secunderabad Junction", city: "Hyderabad", state: "Telangana" },
  { code: "HYB", name: "Hyderabad Deccan Nampally", city: "Hyderabad", state: "Telangana" },
  { code: "KCG", name: "Kacheguda", city: "Hyderabad", state: "Telangana" },
  { code: "ADI", name: "Ahmedabad Junction", city: "Ahmedabad", state: "Gujarat" },
  { code: "PUNE", name: "Pune Junction", city: "Pune", state: "Maharashtra" },
  { code: "PNBE", name: "Patna Junction", city: "Patna", state: "Bihar" },
  { code: "CNB", name: "Kanpur Central", city: "Kanpur", state: "Uttar Pradesh" },
  { code: "LKO", name: "Lucknow NR", city: "Lucknow", state: "Uttar Pradesh" },
  { code: "BPL", name: "Bhopal Junction", city: "Bhopal", state: "Madhya Pradesh" },
  { code: "JP", name: "Jaipur Junction", city: "Jaipur", state: "Rajasthan" },
  { code: "GHY", name: "Guwahati", city: "Guwahati", state: "Assam" },
  { code: "BBS", name: "Bhubaneswar", city: "Bhubaneswar", state: "Odisha" },
  { code: "TBM", name: "Tambaram", city: "Chennai", state: "Tamil Nadu" },
  { code: "ERS", name: "Ernakulam Junction", city: "Kochi", state: "Kerala" },
  { code: "TVC", name: "Thiruvananthapuram Central", city: "Thiruvananthapuram", state: "Kerala" },
  { code: "CDG", name: "Chandigarh", city: "Chandigarh", state: "Chandigarh" },
  { code: "NZM", name: "Hazrat Nizamuddin", city: "New Delhi", state: "Delhi" },
  { code: "ANVT", name: "Anand Vihar Terminal", city: "New Delhi", state: "Delhi" },
  { code: "DLI", name: "Old Delhi", city: "Delhi", state: "Delhi" },
  { code: "VSKP", name: "Visakhapatnam", city: "Visakhapatnam", state: "Andhra Pradesh" },
  { code: "BZA", name: "Vijayawada Junction", city: "Vijayawada", state: "Andhra Pradesh" },
  { code: "GKP", name: "Gorakhpur Junction", city: "Gorakhpur", state: "Uttar Pradesh" },
  { code: "BSB", name: "Varanasi Junction", city: "Varanasi", state: "Uttar Pradesh" },
  { code: "INDB", name: "Indore Junction", city: "Indore", state: "Madhya Pradesh" },
  { code: "AGC", name: "Agra Cantt", city: "Agra", state: "Uttar Pradesh" },
  { code: "ASR", name: "Amritsar Junction", city: "Amritsar", state: "Punjab" },
  { code: "LDH", name: "Ludhiana Junction", city: "Ludhiana", state: "Punjab" },
  { code: "JAT", name: "Jammu Tawi", city: "Jammu", state: "Jammu & Kashmir" },
  { code: "R", name: "Raipur Junction", city: "Raipur", state: "Chhattisgarh" },
  { code: "NGP", name: "Nagpur Junction", city: "Nagpur", state: "Maharashtra" },
  { code: "RNC", name: "Ranchi", city: "Ranchi", state: "Jharkhand" },
  { code: "LGH", name: "Lalgarh Junction", city: "Bikaner", state: "Rajasthan" },
  { code: "JU", name: "Jodhpur Junction", city: "Jodhpur", state: "Rajasthan" },
  { code: "AII", name: "Ajmer Junction", city: "Ajmer", state: "Rajasthan" },
  { code: "UJN", name: "Ujjain Junction", city: "Ujjain", state: "Madhya Pradesh" },
  { code: "JBP", name: "Jabalpur", city: "Jabalpur", state: "Madhya Pradesh" },
  { code: "MYS", name: "Mysuru Junction", city: "Mysuru", state: "Karnataka" },
  { code: "MAQ", name: "Mangaluru Central", city: "Mangaluru", state: "Karnataka" },
  { code: "CBE", name: "Coimbatore Junction", city: "Coimbatore", state: "Tamil Nadu" },
  { code: "MDU", name: "Madurai Junction", city: "Madurai", state: "Tamil Nadu" },
];

/**
 * Perform a fast local search over the station dataset.
 */
export const searchStations = (query) => {
  if (!query || query.trim().length < 2) return [];

  const lowerQ = query.toLowerCase().trim();
  
  // Exact match by code gets highest priority
  const exactCodeMatch = POPULAR_STATIONS.filter(s => s.code.toLowerCase() === lowerQ);
  
  // Contains match by city or name
  const otherMatches = POPULAR_STATIONS.filter(s => 
    s.code.toLowerCase() !== lowerQ && (
      s.city.toLowerCase().includes(lowerQ) ||
      s.name.toLowerCase().includes(lowerQ) ||
      s.code.toLowerCase().includes(lowerQ)
    )
  );

  return [...exactCodeMatch, ...otherMatches].slice(0, 8);
};

export const getPopularStations = () => {
  return POPULAR_STATIONS.slice(0, 10);
};
