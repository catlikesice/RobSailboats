// Sample catalog. Replace these yachts, prices and routes with the real fleet.

export const SEASON = { startMonth: 5, startDay: 1, endMonth: 10, endDay: 15 };
export const RON_PER_EUR = 5;
export const MAX_NIGHTS = 7;
export const LONG_STAY_NIGHTS = 5;
export const LONG_STAY_DISCOUNT = 0.1;

export const yachts = [
  {
    id: 'briza',
    name: 'Briza',
    type: 'Sailing yacht',
    tagline: 'Engine off, sails full, nothing but the wind.',
    description:
      'Briza is a classic 12-metre sloop for people who want to feel the sea. Take the helm with our skipper beside you, or stretch out on the foredeck while the Casino drifts past.',
    length: 12,
    guests: 6,
    overnightGuests: 4,
    cabins: 2,
    speed: 7,
    crew: 'Skipper',
    art: 'sail',
    theme: 'dawn',
    prices: { half: 320, sunset: 240, full: 520, night: 480 },
    features: ['Teak cockpit', 'Swim ladder', 'Bluetooth speakers', 'Cooler with ice', 'Galley and head', 'Hands-on sailing lesson'],
  },
  {
    id: 'delfin',
    name: 'Delfin',
    type: 'Catamaran',
    tagline: 'Wide, steady decks built for the whole crew.',
    description:
      'Delfin sails flat and steady on two hulls, so it suits families and first-timers. Two trampolines at the bow, a shaded lounge at the stern and room for twelve make it our favourite for birthdays.',
    length: 14,
    guests: 12,
    overnightGuests: 8,
    cabins: 4,
    speed: 8,
    crew: 'Skipper and deckhand',
    art: 'cat',
    theme: 'noon',
    prices: { half: 590, sunset: 450, full: 950, night: 890 },
    features: ['Twin bow trampolines', 'Shaded aft lounge', 'Paddleboards', 'Snorkelling gear', 'Outdoor shower', 'Four double cabins'],
  },
  {
    id: 'tomis',
    name: 'Tomis',
    type: 'Motor yacht',
    tagline: 'A flybridge, a sun deck and plenty of speed.',
    description:
      'Tomis covers the coast from Mamaia to Vama Veche in a single day. Watch the horizon from the flybridge, cool off in the air-conditioned salon, or drop anchor for a swim off the stern platform.',
    length: 20,
    guests: 10,
    overnightGuests: 6,
    cabins: 3,
    speed: 22,
    crew: 'Captain and host',
    art: 'motor',
    theme: 'dusk',
    prices: { half: 1150, sunset: 890, full: 1900, night: 1750 },
    features: ['Flybridge lounge', 'Air-conditioned salon', 'Hydraulic swim platform', 'Seabob water scooter', 'Towels and robes', 'Fuel included'],
  },
];

export const trips = [
  { id: 'half', name: 'Half day', hours: 4, times: ['09:00', '14:00'], blurb: '4 hours' },
  { id: 'sunset', name: 'Sunset cruise', hours: 3, times: ['18:00'], blurb: '3 hours' },
  { id: 'full', name: 'Full day', hours: 8, times: ['09:30'], blurb: '8 hours' },
  { id: 'night', name: 'Multi-day', hours: 24, times: ['10:00'], blurb: '2–7 days' },
];

// x/y are positions on the 400 x 560 coast map.
export const harbour = { name: 'Port Tomis', x: 196, y: 262 };

export const routes = [
  {
    id: 'casino',
    name: 'Casino & the old town',
    stop: 'Constanța Casino',
    x: 186, y: 292,
    km: 6,
    minHours: 3,
    text: 'Glide past the Art Nouveau Casino and the Genoese lighthouse, then anchor off the peninsula for a swim.',
  },
  {
    id: 'mamaia',
    name: 'Mamaia coastline',
    stop: 'Mamaia',
    x: 178, y: 170,
    km: 16,
    minHours: 3,
    text: 'Head north along eight kilometres of sandy beach and watch for dolphins off the shore.',
  },
  {
    id: 'midia',
    name: 'Cape Midia',
    stop: 'Cape Midia',
    x: 206, y: 62,
    km: 40,
    minHours: 8,
    text: 'Follow the coast past Năvodari to the quieter water near Cape Midia, with a long lunch at anchor.',
  },
  {
    id: 'eforie',
    name: 'Eforie & Tuzla',
    stop: 'Tuzla lighthouse',
    x: 192, y: 392,
    km: 44,
    minHours: 8,
    text: 'Cross south to the cliffs of Eforie and the striped lighthouse at Cape Tuzla.',
  },
  {
    id: 'vama',
    name: 'Vama Veche escape',
    stop: 'Vama Veche',
    x: 150, y: 530,
    km: 100,
    minHours: 8,
    fastOnly: true,
    text: 'Run the length of the southern coast to the bohemian beach near the Bulgarian border.',
  },
];

export const extras = [
  { id: 'wine', name: 'Dobrogea wine pairing', note: 'Three local wines, per guest', price: 25, per: 'guest' },
  { id: 'lunch', name: 'Black Sea seafood platter', note: 'Mussels, anchovies and grilled fish, per guest', price: 35, per: 'guest' },
  { id: 'chef', name: 'Private chef', note: 'Cooks on board, per day', price: 220, per: 'day' },
  { id: 'photo', name: 'Photographer', note: 'Edited gallery, per booking', price: 150, per: 'booking' },
  { id: 'transfer', name: 'Hotel transfer', note: 'Constanța or Mamaia, round trip', price: 60, per: 'booking' },
];

export const faqs = [
  ['Do I need sailing experience?', 'No. Every charter comes with a licensed skipper. If you would like to try steering, just ask.'],
  ['Where do we board?', 'All three yachts leave from Port Tomis, the marina in central Constanța. Please arrive 15 minutes before departure.'],
  ['When is the season?', 'We sail from 1 May to 15 October. June and September bring calmer water and quieter anchorages.'],
  ['What if the weather turns?', 'If the skipper decides it is unsafe to sail, you can move to another date or get a full refund.'],
  ['Can I cancel?', 'Yes. Cancel from “My bookings” any time before your departure date.'],
];
