/* ============================================================
   KLADI SETTINGS: this is the only file you need to edit
   ============================================================ */
// Prices, delivery fees, WhatsApp and till saved on the orders page (orders.html)
// replace the ones below. These are only the starting values.
const CONFIG = {
  whatsapp: '',            // your order number, e.g. '254712345678' (no + or spaces)
  instagram: 'kladi_urban_wear',           // your handle without the @
  till: '',                // M-Pesa till number, shown in the bag if filled in
  logo: '',                // e.g. 'logo.png' uploaded next to this file; empty = text logo
  samplePrices: true,      // set to false once the prices below are your real ones
  customFee: 300,          // added per piece when a customer designs their own
  ticker: ['KLADI URBAN WEAR', 'LOOK GOOD! FEEL GOOD!', 'NAIROBI', 'DESIGN YOUR OWN', 'FORM NI GANI', 'CREWS & BRANDS'],
  bulk: [[10, 10], [30, 15], [50, 20]],   // [pieces, % off]
  delivery: [
    ['Pick up in Nairobi', 0],
    ['Rider within Nairobi', 250],
    ['Parcel to other towns', 400]
  ],
  garments: {
    tee:     { name: 'Oversized tee',   price: 1200, sizes: ['S','M','L','XL','XXL'] },
    hoodie:  { name: 'Hoodie',          price: 2800, sizes: ['S','M','L','XL','XXL'] },
    varsity: { name: 'Varsity jacket',  price: 4500, sizes: ['S','M','L','XL'] },
    jersey:  { name: 'Football jersey', price: 1800, sizes: ['S','M','L','XL','XXL'] },
    tank:    { name: 'Tank top',        price: 900,  sizes: ['S','M','L','XL'] },
    tote:    { name: 'Tote bag',        price: 700,  sizes: ['One size'] }
  },
  // Where orders are saved. These values are public by design; the database rules protect the orders.
  firebase: {
    apiKey: 'AIzaSyCHtA7QzTO7XLhbiEfoQzMPIpS55IBGXmI',
    authDomain: 'kladi-urban-wear-674d2.firebaseapp.com',
    projectId: 'kladi-urban-wear-674d2',
    appId: '1:232698865546:web:f95751ca7f99ef6df8ca73'
  }
};
