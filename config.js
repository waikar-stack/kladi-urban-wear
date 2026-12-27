/* ============================================================
   KLADI SETTINGS: this is the only file you need to edit
   ============================================================ */
const CONFIG = {
  whatsapp: '',            // your order number, e.g. '254712345678' (no + or spaces)
  instagram: '',           // your handle without the @
  till: '',                // M-Pesa till number, shown in the bag if filled in
  logo: '',                // e.g. 'logo.png' uploaded next to this file; empty = text logo
  samplePrices: true,      // set to false once the prices below are your real ones
  customFee: 300,          // added per piece when a customer designs their own
  ticker: ['KLADI URBAN WEAR', 'NAIROBI', 'DESIGN YOUR OWN', 'FORM NI GANI', 'CREWS & BRANDS'],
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
  }
};
