/* THE LANDMARKS EACH METRO IS KNOWN FOR (2026-12-05; the owner: "landmarks people know or famous photos
   relevant per city"). The searches netlify/lib/placephotos.mjs makes on Wikimedia Commons for an area in one
   of these metros, before the generic ones for the town itself. Read by the function (the gallery a customer
   approves) and by scripts/fetch_landmarks.mjs (the library's own place photographs).

   The first twenty are the metros the library holds (motion/metros.js, same keys); the rest are the next
   largest, so a customer there still sees the places their customers know. Centre and reach in miles as in
   scripts/build_metros.mjs.

   Each landmark is a search, in quotes where it is a name: what people know the place by, seen from the
   street or the water. Never: a trademark the photograph would be about (the Hollywood Sign, the Hollywood
   Walk of Fame, the Space Needle, the Empire State Building, the Golden Gate Bridge alone: a skyline with one
   in it is kept, as in the library), a theme park, an artwork or a sculpture, a stadium by its sponsor's
   name. */
export const LANDMARK_METROS = [
  { key: 'new-york', name: 'New York', lat: 40.75, lon: -73.98, r: 40, landmarks: ['"Brooklyn Bridge"', '"Manhattan skyline"', '"Central Park"', '"Grand Central Terminal" exterior', '"DUMBO" Brooklyn', '"Coney Island"', '"Staten Island Ferry"', '"Manhattan Bridge"', '"Hudson River" skyline', '"Washington Square Park"', '"High Line" Manhattan', '"Bow Bridge" Central Park', '"Queensboro Bridge"', '"Williamsburg Bridge"', '"Brooklyn Heights Promenade"', '"Prospect Park"'] },
  { key: 'los-angeles', name: 'Los Angeles', lat: 33.95, lon: -118.15, r: 38, landmarks: ['"Griffith Observatory"', '"Santa Monica Pier"', '"Venice Beach"', '"Los Angeles City Hall"', '"Union Station" Los Angeles', '"Angels Flight"', '"Long Beach" "Queen Mary"', '"Malibu Pier"', '"Manhattan Beach Pier"', '"Huntington Beach Pier"', '"Echo Park Lake"', '"Olvera Street"', '"Downtown Los Angeles" palm trees'] },
  { key: 'chicago', name: 'Chicago', lat: 41.88, lon: -87.68, r: 40, landmarks: ['"Chicago skyline"', '"Chicago River"', '"Navy Pier"', '"Willis Tower"', '"Buckingham Fountain"', '"Chicago Riverwalk"', '"Wrigley Building"', '"Chicago Theatre"', '"Michigan Avenue" Chicago', '"Lake Shore Drive"', '"Chicago L" Loop'] },
  { key: 'dallas', name: 'Dallas–Fort Worth', lat: 32.82, lon: -97.05, r: 42, landmarks: ['"Dallas skyline"', '"Reunion Tower"', '"Margaret Hunt Hill Bridge"', '"Dealey Plaza"', '"Fort Worth Stockyards"', '"Fort Worth" skyline', '"Klyde Warren Park"', '"Deep Ellum"', '"Pegasus" Dallas', '"Sundance Square"'] },
  { key: 'houston', name: 'Houston', lat: 29.76, lon: -95.4, r: 40, landmarks: ['"Houston skyline"', '"Buffalo Bayou"', '"Discovery Green"', '"Williams Tower"', '"Hermann Park"', '"Texas Medical Center"', '"Galveston" "Pleasure Pier"', '"Houston City Hall"', '"Market Square" Houston'] },
  { key: 'atlanta', name: 'Atlanta', lat: 33.76, lon: -84.39, r: 38, landmarks: ['"Atlanta skyline"', '"Centennial Olympic Park"', '"Piedmont Park"', '"Fox Theatre" Atlanta', '"Georgia State Capitol"', '"Atlanta BeltLine"', '"Midtown Atlanta"', '"Stone Mountain"', '"Ponce City Market"'] },
  { key: 'washington', name: 'Washington', lat: 38.9, lon: -77.05, r: 32, landmarks: ['"Washington Monument"', '"United States Capitol"', '"Lincoln Memorial"', '"Jefferson Memorial"', '"National Mall"', '"White House" exterior', '"Georgetown" Washington', '"Union Station" Washington', '"Tidal Basin" cherry blossoms', '"Arlington Memorial Bridge"'] },
  { key: 'philadelphia', name: 'Philadelphia', lat: 39.98, lon: -75.16, r: 30, landmarks: ['"Philadelphia skyline"', '"Independence Hall"', '"Liberty Bell"', '"Philadelphia City Hall"', '"Philadelphia Museum of Art" steps', '"Benjamin Franklin Bridge"', '"Boathouse Row"', '"Elfreth\'s Alley"', '"Reading Terminal Market"', '"Rittenhouse Square"'] },
  { key: 'miami', name: 'Miami', lat: 26.15, lon: -80.2, r: 48, landmarks: ['"Miami skyline"', '"South Beach" Miami', '"Ocean Drive" Miami Beach', '"Art Deco Historic District"', '"Brickell"', '"Bayside Marketplace"', '"Fort Lauderdale beach"', '"Biscayne Bay"', '"Lummus Park"', '"Vizcaya" Miami', '"Miami Beach"', '"Cape Florida Lighthouse"', '"Venetian Causeway"', '"Coral Gables"', '"Venetian Pool"', '"Miami River"', '"Freedom Tower" Miami', '"Bayfront Park"', '"Hollywood Beach" Florida', '"Key Biscayne"'] },
  { key: 'phoenix', name: 'Phoenix', lat: 33.45, lon: -112.0, r: 38, landmarks: ['"Phoenix skyline"', '"Camelback Mountain"', '"Papago Park"', '"Tempe Town Lake"', '"Arizona State Capitol"', '"South Mountain" Phoenix', '"Old Town Scottsdale"', '"Saguaro" Phoenix', '"Hole-in-the-Rock" Papago', '"Piestewa Peak"', '"Desert Botanical Garden"', '"Mill Avenue" Tempe', '"Superstition Mountains"', '"Heritage Square" Phoenix', '"Encanto Park"', '"Roosevelt Row"'] },
  { key: 'boston', name: 'Boston', lat: 42.36, lon: -71.08, r: 32, landmarks: ['"Boston skyline"', '"Zakim Bridge"', '"Faneuil Hall"', '"Quincy Market"', '"Boston Public Garden"', '"Acorn Street"', '"Massachusetts State House"', '"Charles River" Boston', '"Longfellow Bridge"', '"Old North Church"', '"Boston Common"'] },
  { key: 'inland-empire', name: 'Inland Empire', lat: 34.02, lon: -117.3, r: 34, landmarks: ['"Mission Inn"', '"Mount Rubidoux"', '"Downtown Riverside"', '"Palm Springs"', '"Big Bear Lake"', '"Lake Arrowhead"', '"Temecula" Old Town', '"Joshua Tree"', '"San Bernardino Mountains"', '"Redlands" Smiley Library'] },
  { key: 'san-francisco', name: 'San Francisco Bay', lat: 37.75, lon: -122.3, r: 28, landmarks: ['"San Francisco skyline"', '"Painted Ladies"', '"Bay Bridge" San Francisco', '"Ferry Building"', '"Lombard Street"', '"Coit Tower"', '"Cable car" San Francisco', '"Fisherman\'s Wharf"', '"Oakland" "Lake Merritt"', '"San Jose" downtown', '"Twin Peaks" San Francisco'] },
  { key: 'detroit', name: 'Detroit', lat: 42.43, lon: -83.15, r: 32, landmarks: ['"Detroit skyline"', '"Renaissance Center"', '"Detroit Riverwalk"', '"Belle Isle"', '"Ambassador Bridge"', '"Fox Theatre" Detroit', '"Guardian Building"', '"Campus Martius"', '"Michigan Central Station"'] },
  { key: 'seattle', name: 'Seattle', lat: 47.55, lon: -122.3, r: 34, landmarks: ['"Seattle skyline"', '"Pike Place Market"', '"Kerry Park"', '"Mount Rainier"', '"Seattle waterfront"', '"Gas Works Park"', '"Lake Union"', '"Elliott Bay"', '"Smith Tower"', '"Fremont Bridge"', '"Alki Beach"', '"Discovery Park" Seattle', '"Pioneer Square" Seattle', '"Ballard Locks"', '"Green Lake" Seattle', '"Seattle Great Wheel"', '"Lake Washington"', '"Washington State Ferries" Seattle'] },
  { key: 'minneapolis', name: 'Minneapolis–St. Paul', lat: 44.96, lon: -93.2, r: 30, landmarks: ['"Minneapolis skyline"', '"Stone Arch Bridge"', '"Saint Paul" skyline', '"Minnesota State Capitol"', '"Cathedral of Saint Paul"', '"Mill City"', '"Minnehaha Falls"', '"Lake of the Isles"', '"Nicollet Mall"'] },
  { key: 'tampa', name: 'Tampa Bay', lat: 27.93, lon: -82.6, r: 32, landmarks: ['"Tampa skyline"', '"Tampa Riverwalk"', '"Bayshore Boulevard"', '"Plant Hall"', '"Ybor City"', '"St. Petersburg" pier', '"Sunshine Skyway Bridge"', '"Clearwater Beach"', '"St. Pete Beach"'] },
  { key: 'san-diego', name: 'San Diego', lat: 32.8, lon: -117.1, r: 30, landmarks: ['"San Diego skyline"', '"Balboa Park"', '"La Jolla Cove"', '"Coronado Bridge"', '"Hotel del Coronado"', '"Gaslamp Quarter"', '"Ocean Beach Pier"', '"Mission Beach" San Diego', '"Point Loma"', '"Old Town San Diego"'] },
  { key: 'denver', name: 'Denver', lat: 39.72, lon: -104.95, r: 28, landmarks: ['"Denver skyline"', '"Denver Union Station"', '"Colorado State Capitol"', '"Red Rocks"', '"Larimer Square"', '"16th Street Mall"', '"City Park" Denver', '"Boulder Flatirons"', '"Confluence Park" Denver'] },
  { key: 'orlando', name: 'Orlando', lat: 28.53, lon: -81.38, r: 28, landmarks: ['"Orlando skyline"', '"Lake Eola"', '"Church Street" Orlando', '"Winter Park" Florida', '"Lake Eola" fountain', '"Downtown Orlando"', '"Wekiwa Springs"', '"Cocoa Beach" pier', '"Lake Lucerne" Orlando', '"Leu Gardens"', '"Thornton Park" Orlando', '"Lake Ivanhoe"', '"Mount Dora"', '"Park Avenue" "Winter Park"', '"Blue Spring State Park"', '"Kissimmee" lakefront'] },
  { key: 'baltimore', name: 'Baltimore', lat: 39.29, lon: -76.61, r: 26, landmarks: ['"Inner Harbor"', '"Baltimore skyline"', '"Fort McHenry"', '"Fells Point"', '"Federal Hill" Baltimore', '"Washington Monument" Baltimore', '"Domino Sugars" sign'] },
  { key: 'st-louis', name: 'St. Louis', lat: 38.63, lon: -90.2, r: 30, landmarks: ['"Gateway Arch"', '"St. Louis skyline"', '"Forest Park" St. Louis', '"Union Station" St. Louis', '"Old Courthouse" St. Louis', '"Eads Bridge"'] },
  { key: 'charlotte', name: 'Charlotte', lat: 35.23, lon: -80.84, r: 30, landmarks: ['"Charlotte skyline"', '"Uptown Charlotte"', '"Romare Bearden Park"', '"Freedom Park" Charlotte', '"NoDa"', '"Lake Norman"'] },
  { key: 'san-antonio', name: 'San Antonio', lat: 29.42, lon: -98.49, r: 30, landmarks: ['"San Antonio River Walk"', '"The Alamo"', '"Tower of the Americas"', '"Mission San José"', '"San Fernando Cathedral"', '"Pearl" San Antonio', '"San Antonio skyline"'] },
  { key: 'portland', name: 'Portland', lat: 45.52, lon: -122.68, r: 28, landmarks: ['"Portland skyline" Oregon', '"Tilikum Crossing"', '"Pioneer Courthouse Square"', '"Mount Hood"', '"Steel Bridge" Portland', '"St. Johns Bridge"', '"Multnomah Falls"', '"Portland Oregon" sign'] },
  { key: 'sacramento', name: 'Sacramento', lat: 38.58, lon: -121.49, r: 26, landmarks: ['"Tower Bridge" Sacramento', '"California State Capitol"', '"Old Sacramento"', '"Sacramento skyline"', '"Tower Theatre" Sacramento', '"American River"'] },
  { key: 'pittsburgh', name: 'Pittsburgh', lat: 40.44, lon: -79.99, r: 28, landmarks: ['"Pittsburgh skyline"', '"Duquesne Incline"', '"Mount Washington" Pittsburgh', '"Point State Park"', '"Roberto Clemente Bridge"', '"Cathedral of Learning"', '"Strip District"'] },
  { key: 'austin', name: 'Austin', lat: 30.27, lon: -97.74, r: 28, landmarks: ['"Austin skyline"', '"Texas State Capitol"', '"Lady Bird Lake"', '"Congress Avenue Bridge"', '"Pennybacker Bridge"', '"South Congress"', '"Zilker Park"', '"Barton Springs"'] },
  { key: 'las-vegas', name: 'Las Vegas', lat: 36.13, lon: -115.17, r: 28, landmarks: ['"Las Vegas Strip"', '"Fremont Street"', '"Welcome to Fabulous Las Vegas"', '"Red Rock Canyon" Nevada', '"Hoover Dam"', '"Lake Mead"', '"Downtown Las Vegas"'] },
  { key: 'cincinnati', name: 'Cincinnati', lat: 39.1, lon: -84.51, r: 26, landmarks: ['"Cincinnati skyline"', '"Roebling Suspension Bridge"', '"Fountain Square" Cincinnati', '"Over-the-Rhine"', '"Union Terminal" Cincinnati', '"Eden Park" Cincinnati'] },
  { key: 'kansas-city', name: 'Kansas City', lat: 39.1, lon: -94.58, r: 28, landmarks: ['"Kansas City skyline"', '"Union Station" Kansas City', '"Liberty Memorial"', '"Country Club Plaza"', '"Power and Light District"', '"Kauffman Center"'] },
  { key: 'columbus', name: 'Columbus', lat: 39.96, lon: -83.0, r: 26, landmarks: ['"Columbus skyline" Ohio', '"Scioto Mile"', '"Ohio Statehouse"', '"German Village"', '"Short North"', '"LeVeque Tower"'] },
  { key: 'indianapolis', name: 'Indianapolis', lat: 39.77, lon: -86.16, r: 26, landmarks: ['"Indianapolis skyline"', '"Soldiers\' and Sailors\' Monument"', '"Monument Circle"', '"Indianapolis Canal Walk"', '"Indiana Statehouse"', '"Mass Ave" Indianapolis'] },
  { key: 'cleveland', name: 'Cleveland', lat: 41.5, lon: -81.69, r: 26, landmarks: ['"Cleveland skyline"', '"Terminal Tower"', '"Cleveland Public Square"', '"Flats" Cleveland', '"Edgewater Park" Cleveland', '"West Side Market"', '"Hope Memorial Bridge"'] },
  { key: 'nashville', name: 'Nashville', lat: 36.16, lon: -86.78, r: 28, landmarks: ['"Nashville skyline"', '"Broadway" Nashville', '"Ryman Auditorium"', '"John Seigenthaler Pedestrian Bridge"', '"The Parthenon" Nashville', '"Tennessee State Capitol"', '"Printer\'s Alley"'] },
  { key: 'virginia-beach', name: 'Virginia Beach–Norfolk', lat: 36.85, lon: -76.18, r: 28, landmarks: ['"Virginia Beach Boardwalk"', '"Norfolk" skyline', '"Cape Henry Lighthouse"', '"Waterside" Norfolk', '"Chesapeake Bay Bridge"'] },
  { key: 'jacksonville', name: 'Jacksonville', lat: 30.33, lon: -81.66, r: 30, landmarks: ['"Jacksonville skyline"', '"Main Street Bridge" Jacksonville', '"Jacksonville Beach Pier"', '"St. Johns River" Jacksonville', '"Friendship Fountain"', '"St. Augustine"'] },
  { key: 'providence', name: 'Providence', lat: 41.82, lon: -71.41, r: 22, landmarks: ['"Providence skyline"', '"Rhode Island State House"', '"WaterFire"', '"Federal Hill" Providence', '"Newport" "Cliff Walk"', '"Providence River"'] },
  { key: 'milwaukee', name: 'Milwaukee', lat: 43.04, lon: -87.91, r: 24, landmarks: ['"Milwaukee skyline"', '"Milwaukee Art Museum" exterior', '"Milwaukee Riverwalk"', '"Hoan Bridge"', '"Milwaukee City Hall"', '"Third Ward" Milwaukee'] },
  { key: 'raleigh', name: 'Raleigh–Durham', lat: 35.86, lon: -78.75, r: 28, landmarks: ['"Raleigh skyline"', '"North Carolina State Capitol"', '"Duke Chapel"', '"American Tobacco Campus"', '"Fayetteville Street" Raleigh', '"Downtown Durham"'] },
  { key: 'oklahoma-city', name: 'Oklahoma City', lat: 35.47, lon: -97.52, r: 26, landmarks: ['"Oklahoma City skyline"', '"Bricktown"', '"Skydance Bridge"', '"Oklahoma State Capitol"', '"Scissortail Park"', '"Myriad Botanical Gardens"'] },
  { key: 'memphis', name: 'Memphis', lat: 35.15, lon: -90.05, r: 24, landmarks: ['"Beale Street"', '"Memphis skyline"', '"Hernando de Soto Bridge"', '"Memphis Pyramid"', '"Mud Island" Memphis', '"Big River Crossing"'] },
  { key: 'louisville', name: 'Louisville', lat: 38.25, lon: -85.76, r: 24, landmarks: ['"Louisville skyline"', '"Big Four Bridge"', '"Waterfront Park" Louisville', '"Fourth Street Live"', '"Churchill Downs" twin spires', '"Ohio River" Louisville'] },
  { key: 'salt-lake-city', name: 'Salt Lake City', lat: 40.76, lon: -111.89, r: 28, landmarks: ['"Salt Lake City skyline"', '"Utah State Capitol"', '"Wasatch Range"', '"Salt Lake Temple"', '"Great Salt Lake"', '"Liberty Park" Salt Lake'] },
  { key: 'new-orleans', name: 'New Orleans', lat: 29.95, lon: -90.07, r: 24, landmarks: ['"French Quarter"', '"Jackson Square"', '"St. Louis Cathedral" New Orleans', '"Bourbon Street"', '"St. Charles Avenue" streetcar', '"Crescent City Connection"', '"Frenchmen Street"', '"Garden District" New Orleans'] },
  { key: 'richmond', name: 'Richmond', lat: 37.54, lon: -77.44, r: 22, landmarks: ['"Richmond skyline" Virginia', '"Virginia State Capitol"', '"Belle Isle" Richmond', '"Monument Avenue"', '"Shockoe Slip"', '"James River" Richmond'] },
  { key: 'buffalo', name: 'Buffalo', lat: 42.89, lon: -78.85, r: 22, landmarks: ['"Buffalo skyline"', '"Buffalo City Hall"', '"Canalside" Buffalo', '"Niagara Falls"', '"Peace Bridge"', '"Buffalo Lighthouse"'] },
  { key: 'honolulu', name: 'Honolulu', lat: 21.31, lon: -157.86, r: 26, landmarks: ['"Diamond Head"', '"Waikiki Beach"', '"Aloha Tower"', '"Iolani Palace"', '"Honolulu skyline"', '"Hanauma Bay"'] },
  { key: 'albuquerque', name: 'Albuquerque', lat: 35.08, lon: -106.65, r: 24, landmarks: ['"Sandia Mountains"', '"Old Town Albuquerque"', '"Route 66" Albuquerque', '"KiMo Theatre"', '"Albuquerque skyline"', '"Balloon Fiesta" field'] },
  { key: 'fresno', name: 'Fresno', lat: 36.74, lon: -119.79, r: 24, landmarks: ['"Fresno" "Tower District"', '"Tower Theatre" Fresno', '"Fresno skyline"', '"Woodward Park" Fresno', '"Fresno Water Tower"', '"Yosemite"'] },
];

/* LANDMARKS BY WHERE THEY STAND (2026-12-06; the owner: "would the shots be only proper recognizable landmarks in
   our city / locality?", "Like orange county / beach cities.. piers?"). A metro's list is what the whole metro is
   known by, and a shop in Long Beach is not near the Griffith Observatory: its customers know the Queen Mary, the
   Belmont Pier, Second Street, the piers down the coast. Where a town has landmarks of its own within LOCAL_MILES,
   these are searched instead, nearest first (placephotos.mjs). Each is a search and the point it stands at.
   Only public places outdoors: no mall (a mall is a private property dressed in its tenants' marks, and its own
   name is one), no stadium, no theme park. Southern California first, where the house's own customers are. */
export const LOCAL_MILES = 25;
export const LOCAL_LANDMARKS = [
  // Long Beach
  { q: '"Welcome to Long Beach" OR "Long Beach" welcome sign', lat: 33.77, lon: -118.19 }, { q: '"Queen Mary" Long Beach', lat: 33.7529, lon: -118.1897 }, { q: '"Long Beach skyline"', lat: 33.765, lon: -118.19 },
  { q: '"Shoreline Village"', lat: 33.7615, lon: -118.1883 }, { q: '"Rainbow Harbor"', lat: 33.762, lon: -118.192 },
  { q: '"Belmont Pier" OR "Belmont Veterans Memorial Pier"', lat: 33.7578, lon: -118.1462 }, { q: '"Naples" "Long Beach" canal', lat: 33.7553, lon: -118.1236 },
  { q: '"Belmont Shore" "Second Street"', lat: 33.759, lon: -118.137 }, { q: '"Pine Avenue" Long Beach', lat: 33.7695, lon: -118.1925 },
  { q: '"Bluff Park" Long Beach', lat: 33.762, lon: -118.163 }, { q: '"El Dorado" park "Long Beach"', lat: 33.81, lon: -118.09 },
  { q: '"Vincent Thomas Bridge"', lat: 33.749, lon: -118.272 }, { q: '"Long Beach International Gateway" OR "Gerald Desmond Bridge"', lat: 33.765, lon: -118.217 },
  // the South Bay and the harbour
  { q: '"Redondo Beach Pier"', lat: 33.8395, lon: -118.3925 }, { q: '"Hermosa Beach Pier"', lat: 33.8618, lon: -118.4012 },
  { q: '"Manhattan Beach Pier"', lat: 33.884, lon: -118.412 }, { q: '"Point Vicente Lighthouse"', lat: 33.742, lon: -118.411 },
  { q: '"Point Fermin Lighthouse"', lat: 33.7055, lon: -118.2937 }, { q: '"Cabrillo Beach"', lat: 33.709, lon: -118.285 },
  // Orange County
  { q: '"Seal Beach Pier"', lat: 33.7372, lon: -118.1076 }, { q: '"Huntington Beach Pier"', lat: 33.6556, lon: -118.005 },
  { q: '"Main Street" "Huntington Beach"', lat: 33.659, lon: -118.0005 }, { q: '"Bolsa Chica"', lat: 33.69, lon: -118.04 },
  { q: '"Newport Beach Pier" OR "Newport Pier"', lat: 33.6072, lon: -117.93 }, { q: '"Balboa Pier"', lat: 33.5995, lon: -117.9005 },
  { q: '"Balboa Island"', lat: 33.607, lon: -117.894 }, { q: '"Newport Harbor" "Newport Beach"', lat: 33.605, lon: -117.89 },
  { q: '"Crystal Cove"', lat: 33.5735, lon: -117.84 }, { q: '"Laguna Beach" "Main Beach"', lat: 33.5425, lon: -117.7855 },
  { q: '"Heisler Park"', lat: 33.545, lon: -117.7905 }, { q: '"Dana Point Harbor"', lat: 33.46, lon: -117.698 },
  { q: '"San Clemente Pier"', lat: 33.419, lon: -117.6205 }, { q: '"Mission San Juan Capistrano"', lat: 33.502, lon: -117.6625 },
  { q: '"Old Towne Orange" OR "Orange Plaza"', lat: 33.7875, lon: -117.853 }, { q: '"Downtown Fullerton"', lat: 33.8703, lon: -117.9243 },
  { q: '"Old Orange County Courthouse"', lat: 33.7493, lon: -117.8673 },
  // Los Angeles and the Westside
  { q: '"Griffith Observatory"', lat: 34.1184, lon: -118.3004 }, { q: '"Santa Monica Pier"', lat: 34.0086, lon: -118.4986 },
  { q: '"Venice Beach"', lat: 33.985, lon: -118.4725 }, { q: '"Los Angeles City Hall"', lat: 34.0537, lon: -118.2427 },
  { q: '"Union Station" Los Angeles', lat: 34.056, lon: -118.2365 }, { q: '"Angels Flight"', lat: 34.0513, lon: -118.2502 },
  { q: '"Echo Park Lake"', lat: 34.0726, lon: -118.2606 }, { q: '"Olvera Street"', lat: 34.0575, lon: -118.2377 },
  { q: '"Downtown Los Angeles" skyline', lat: 34.05, lon: -118.25 }, { q: '"Marina del Rey"', lat: 33.98, lon: -118.45 },
  { q: '"Malibu Pier"', lat: 34.0378, lon: -118.6773 }, { q: '"Pasadena City Hall"', lat: 34.1478, lon: -118.1437 },
  { q: '"Colorado Street Bridge"', lat: 34.1453, lon: -118.1655 },
];
/** The landmarks within LOCAL_MILES of a point, nearest first, each with its distance in miles. */
export function localLandmarksAt(lat, lon) {
  return LOCAL_LANDMARKS.map((l) => ({ state: 'California|Calif\\.|CA', ...l, miles: milesBetween(lat, lon, l.lat, l.lon) })).filter((l) => l.miles <= LOCAL_MILES).sort((a, b) => a.miles - b.miles);
}

export const milesBetween = (a, b, c, d) => {
  const R = 3958.8, t = (x) => x * Math.PI / 180, h = Math.sin(t(c - a) / 2) ** 2 + Math.cos(t(a)) * Math.cos(t(c)) * Math.sin(t(d - b) / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
};
/** The metro a point is in: the nearest whose reach (half again, for its outer towns) takes it in, or null. */
export function landmarkMetroAt(lat, lon) {
  let best = null, bd = 1e9;
  for (const m of LANDMARK_METROS) {
    const d = milesBetween(lat, lon, m.lat, m.lon), reach = m.r * (m.key === 'inland-empire' ? 1.6 : 1.5);
    if (d <= reach && d / m.r < bd) { bd = d / m.r; best = m; }
  }
  return best;
}
