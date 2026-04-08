// ══════════════════════════════════════════════════════
// SKINCARE PRODUCT DATABASE
// Curated list of popular, widely-available products
// ══════════════════════════════════════════════════════

const SKINCARE_DB = [
  // ── CLEANSERS ─────────────────────────────────────────
  { name:'CeraVe Foaming Facial Cleanser', brand:'CeraVe', category:'cleanser', when:'AM', ingredients:'Niacinamide, Ceramides, Hyaluronic Acid', skinTypes:['oily','combination'], concern:'Removes excess oil without stripping', price:'$15' },
  { name:'CeraVe Hydrating Cleanser', brand:'CeraVe', category:'cleanser', when:'both', ingredients:'Ceramides, Hyaluronic Acid, Glycerin', skinTypes:['dry','normal'], concern:'Gentle hydrating cleanse', price:'$15' },
  { name:'La Roche-Posay Toleriane Hydrating Gentle Cleanser', brand:'La Roche-Posay', category:'cleanser', when:'both', ingredients:'Ceramides, Niacinamide, Glycerin', skinTypes:['sensitive','dry'], concern:'Soothing for sensitive skin', price:'$18' },
  { name:'Cetaphil Gentle Skin Cleanser', brand:'Cetaphil', category:'cleanser', when:'both', ingredients:'Glycerin, Panthenol', skinTypes:['sensitive','dry','normal'], concern:'Ultra-gentle, fragrance-free', price:'$12' },
  { name:'Fresh Soy Face Cleanser', brand:'Fresh', category:'cleanser', when:'both', ingredients:'Soy Proteins, Cucumber Extract, Rose Water', skinTypes:['all'], concern:'Brightening and balancing', price:'$39' },
  { name:'Vanicream Gentle Facial Cleanser', brand:'Vanicream', category:'cleanser', when:'both', ingredients:'Glycerin, Aloe Vera', skinTypes:['sensitive'], concern:'Dye-free, fragrance-free', price:'$10' },
  { name:'Tatcha The Rice Wash', brand:'Tatcha', category:'cleanser', when:'both', ingredients:'Japanese Rice, Hyaluronic Acid, Botanical Extract', skinTypes:['dry','normal'], concern:'Softening, brightening', price:'$38' },
  { name:'Paula\'s Choice Optimal Results Hydrating Cleanser', brand:'Paula\'s Choice', category:'cleanser', when:'both', ingredients:'Glycerin, Jojoba Esters, Ceramides', skinTypes:['dry','normal'], concern:'Hydrating, non-stripping', price:'$22' },
  { name:'Bioderma Sensibio H2O Micellar Water', brand:'Bioderma', category:'cleanser', when:'PM', ingredients:'Micellar solution, Cucumber extract', skinTypes:['sensitive','all'], concern:'Gentle makeup removal', price:'$15' },
  { name:'DHC Deep Cleansing Oil', brand:'DHC', category:'cleanser', when:'PM', ingredients:'Olive Oil, Rosemary Extract, Vitamin E', skinTypes:['all'], concern:'First cleanse, removes sunscreen & makeup', price:'$28' },
  { name:'Kiehl\'s Ultra Facial Cleanser', brand:'Kiehl\'s', category:'cleanser', when:'both', ingredients:'Squalane, Apricot Kernel Oil', skinTypes:['normal','dry'], concern:'Hydrating, creamy cleanse', price:'$22' },
  { name:'Neutrogena Hydro Boost Hydrating Cleansing Gel', brand:'Neutrogena', category:'cleanser', when:'both', ingredients:'Hyaluronic Acid, Glycerin', skinTypes:['oily','combination'], concern:'Hydrating gel for oily skin', price:'$11' },

  // ── TONERS / ESSENCES ─────────────────────────────────
  { name:'Klairs Supple Preparation Unscented Toner', brand:'Klairs', category:'toner', when:'both', ingredients:'Hyaluronic Acid, Beta-Glucan, Panthenol', skinTypes:['sensitive','dry'], concern:'Soothing hydration boost', price:'$22' },
  { name:'Some By Mi AHA BHA PHA 30 Days Miracle Toner', brand:'Some By Mi', category:'toner', when:'PM', ingredients:'AHA, BHA, PHA, Tea Tree', skinTypes:['oily','acne-prone'], concern:'Exfoliating, anti-acne', price:'$20' },
  { name:'Pyunkang Yul Essence Toner', brand:'Pyunkang Yul', category:'toner', when:'both', ingredients:'Astragalus Root Extract 91.3%, Glycerin', skinTypes:['dry','sensitive'], concern:'Deep hydration, minimalist formula', price:'$24' },
  { name:'COSRX AHA/BHA Clarifying Treatment Toner', brand:'COSRX', category:'toner', when:'PM', ingredients:'AHA, BHA, Mineral Water', skinTypes:['oily','acne-prone'], concern:'Gentle exfoliation', price:'$22' },
  { name:'Thayers Witch Hazel Toner', brand:'Thayers', category:'toner', when:'AM', ingredients:'Witch Hazel, Aloe Vera, Rose', skinTypes:['oily','combination'], concern:'Pore minimizing, balancing', price:'$13' },
  { name:'SK-II Facial Treatment Essence', brand:'SK-II', category:'toner', when:'both', ingredients:'Pitera (Galactomyces Ferment Filtrate) 90%', skinTypes:['all'], concern:'Brightening, anti-aging', price:'$185' },
  { name:'Laneige Cream Skin Toner & Moisturizer', brand:'Laneige', category:'toner', when:'AM', ingredients:'White Tea Water, Ceramides, Hyaluronic Acid', skinTypes:['dry','sensitive'], concern:'Hydrating toner-moisturizer hybrid', price:'$34' },

  // ── SERUMS / TREATMENTS ───────────────────────────────
  { name:'The Ordinary Niacinamide 10% + Zinc 1%', brand:'The Ordinary', category:'serum', when:'AM', ingredients:'Niacinamide 10%, Zinc PCA 1%', skinTypes:['oily','acne-prone'], concern:'Pore minimizing, oil control, brightening', price:'$6' },
  { name:'The Ordinary Hyaluronic Acid 2% + B5', brand:'The Ordinary', category:'serum', when:'both', ingredients:'Hyaluronic Acid 2%, Vitamin B5', skinTypes:['all'], concern:'Intense hydration', price:'$8' },
  { name:'The Ordinary Retinol 0.5% in Squalane', brand:'The Ordinary', category:'serum', when:'PM', ingredients:'Retinol 0.5%, Squalane', skinTypes:['normal','oily'], concern:'Anti-aging, smoothing', price:'$7' },
  { name:'The Ordinary Alpha Arbutin 2% + HA', brand:'The Ordinary', category:'serum', when:'AM', ingredients:'Alpha Arbutin 2%, Hyaluronic Acid', skinTypes:['all'], concern:'Hyperpigmentation, brightening', price:'$9' },
  { name:'SkinCeuticals C E Ferulic', brand:'SkinCeuticals', category:'serum', when:'AM', ingredients:'Vitamin C 15%, Vitamin E 1%, Ferulic Acid 0.5%', skinTypes:['all'], concern:'Antioxidant, brightening, anti-aging', price:'$182' },
  { name:'Paula\'s Choice C15 Super Booster', brand:'Paula\'s Choice', category:'serum', when:'AM', ingredients:'Vitamin C 15%, Vitamin E, Ferulic Acid', skinTypes:['all'], concern:'Brightening, antioxidant', price:'$52' },
  { name:'COSRX Advanced Snail 96 Mucin Power Essence', brand:'COSRX', category:'serum', when:'both', ingredients:'Snail Secretion Filtrate 96%, Sodium Hyaluronate', skinTypes:['all'], concern:'Repairing, hydrating, soothing', price:'$25' },
  { name:'Drunk Elephant B-Hydra Intensive Hydration Serum', brand:'Drunk Elephant', category:'serum', when:'both', ingredients:'Pro-Vitamin B5, Pineapple Ceramide', skinTypes:['all'], concern:'Lightweight hydration', price:'$52' },
  { name:'Tatcha The Dewy Skin Serum', brand:'Tatcha', category:'serum', when:'both', ingredients:'Hyaluronic Acid, Hadasei-3 Complex', skinTypes:['dry','normal'], concern:'Plumping, hydration', price:'$88' },
  { name:'Kiehl\'s Clearly Corrective Dark Spot Solution', brand:'Kiehl\'s', category:'serum', when:'AM', ingredients:'Vitamin C, White Birch, Peony', skinTypes:['all'], concern:'Dark spots, uneven tone', price:'$56' },
  { name:'Sunday Riley Good Genes Lactic Acid Treatment', brand:'Sunday Riley', category:'serum', when:'PM', ingredients:'Lactic Acid, Prickly Pear, Licorice Root', skinTypes:['all'], concern:'Exfoliating, smoothing, brightening', price:'$85' },
  { name:'Peter Thomas Roth Retinol Fusion PM', brand:'PTR', category:'serum', when:'PM', ingredients:'Retinol 1.5%, Vitamin E, Green Tea', skinTypes:['normal','oily'], concern:'Anti-aging, texture', price:'$65' },
  { name:'Isntree Hyaluronic Acid Water Essence', brand:'Isntree', category:'serum', when:'both', ingredients:'Hyaluronic Acid 50%, Green Tea Water', skinTypes:['all'], concern:'Hydration layering', price:'$22' },
  { name:'Glow Recipe Watermelon Glow Niacinamide Dew Drops', brand:'Glow Recipe', category:'serum', when:'AM', ingredients:'Niacinamide 3%, Watermelon Extract, Hyaluronic Acid', skinTypes:['oily','combination'], concern:'Glow, pore minimizing', price:'$35' },
  { name:'Paula\'s Choice BHA 2% Skin Perfecting Liquid', brand:'Paula\'s Choice', category:'exfoliant', when:'PM', ingredients:'Salicylic Acid 2%, Green Tea Extract', skinTypes:['oily','acne-prone'], concern:'Exfoliates inside pores, anti-acne', price:'$34' },
  { name:'The INKEY List Salicylic Acid Cleanser', brand:'The INKEY List', category:'exfoliant', when:'PM', ingredients:'Salicylic Acid 2%', skinTypes:['oily','acne-prone'], concern:'Unclogs pores', price:'$12' },
  { name:'Stridex Maximum Strength Pads', brand:'Stridex', category:'exfoliant', when:'PM', ingredients:'Salicylic Acid 2%', skinTypes:['oily','acne-prone'], concern:'Anti-acne, pore clearing', price:'$8' },
  { name:'Glow Recipe Watermelon Glow AHA Night Treatment', brand:'Glow Recipe', category:'exfoliant', when:'PM', ingredients:'AHA, Watermelon Extract, Hyaluronic Acid', skinTypes:['all'], concern:'Overnight exfoliation, glow', price:'$45' },

  // ── MOISTURISERS ──────────────────────────────────────
  { name:'CeraVe Moisturizing Cream', brand:'CeraVe', category:'moisturiser', when:'both', ingredients:'Ceramides, Hyaluronic Acid, MVE Technology', skinTypes:['dry','normal','sensitive'], concern:'Rich barrier repair', price:'$16' },
  { name:'CeraVe AM Facial Moisturizing Lotion SPF 30', brand:'CeraVe', category:'moisturiser', when:'AM', ingredients:'Ceramides, Niacinamide, SPF 30', skinTypes:['normal','oily'], concern:'Moisturize + protect in one', price:'$18' },
  { name:'Neutrogena Hydro Boost Water Gel', brand:'Neutrogena', category:'moisturiser', when:'both', ingredients:'Hyaluronic Acid, Dimethicone', skinTypes:['oily','combination'], concern:'Lightweight gel hydration', price:'$19' },
  { name:'La Roche-Posay Toleriane Double Repair Face Moisturizer', brand:'La Roche-Posay', category:'moisturiser', when:'AM', ingredients:'Ceramides, Niacinamide, Glycerin', skinTypes:['sensitive','normal','dry'], concern:'Barrier repair, long-lasting hydration', price:'$20' },
  { name:'Tatcha The Water Cream', brand:'Tatcha', category:'moisturiser', when:'AM', ingredients:'Japanese Wild Rose, Leopard Lily, Hyaluronic Acid', skinTypes:['oily','combination'], concern:'Oil-free, pore minimizing', price:'$68' },
  { name:'Drunk Elephant Lala Retro Whipped Cream', brand:'Drunk Elephant', category:'moisturiser', when:'PM', ingredients:'Ceramides, Squalane, 6 African Oils', skinTypes:['dry','sensitive'], concern:'Rich nourishment, barrier support', price:'$60' },
  { name:'First Aid Beauty Ultra Repair Cream', brand:'First Aid Beauty', category:'moisturiser', when:'both', ingredients:'Colloidal Oatmeal, Shea Butter, Ceramides', skinTypes:['dry','eczema-prone'], concern:'Intense moisture, soothing', price:'$36' },
  { name:'Kiehl\'s Ultra Facial Cream', brand:'Kiehl\'s', category:'moisturiser', when:'both', ingredients:'Glacial Glycoprotein, Fountain Plant Extract', skinTypes:['all'], concern:'24-hour hydration', price:'$34' },
  { name:'Belif The True Cream – Aqua Bomb', brand:'Belif', category:'moisturiser', when:'AM', ingredients:'Lady\'s Mantle Herb, Ceramide NP', skinTypes:['oily','combination'], concern:'Lightweight, refreshing hydration', price:'$42' },
  { name:'Clinique Dramatically Different Moisturizing Lotion+', brand:'Clinique', category:'moisturiser', when:'both', ingredients:'Glycerin, Hyaluronic Acid, Cucumber', skinTypes:['dry','combination'], concern:'Classic, reliable hydration', price:'$29' },
  { name:'Vanicream Moisturizing Skin Cream', brand:'Vanicream', category:'moisturiser', when:'both', ingredients:'Glycerin, White Petrolatum, Sorbitan Sesquioleate', skinTypes:['sensitive','eczema-prone'], concern:'Fragrance-free, dye-free barrier repair', price:'$14' },
  { name:'Glow Recipe Plum Plump Hyaluronic Cream', brand:'Glow Recipe', category:'moisturiser', when:'both', ingredients:'5 forms of Hyaluronic Acid, Plum Extract', skinTypes:['dry','normal'], concern:'Plumping, glass-skin effect', price:'$42' },

  // ── SPF ───────────────────────────────────────────────
  { name:'EltaMD UV Clear Broad-Spectrum SPF 46', brand:'EltaMD', category:'spf', when:'AM', ingredients:'Zinc Oxide 9%, Octinoxate, Niacinamide', skinTypes:['acne-prone','sensitive'], concern:'Lightweight, anti-acne SPF', price:'$39' },
  { name:'Supergoop! Unseen Sunscreen SPF 40', brand:'Supergoop!', category:'spf', when:'AM', ingredients:'Red Algae, Meadowfoam, SPF 40 chemical', skinTypes:['all'], concern:'Invisible, makeup-under base', price:'$38' },
  { name:'La Roche-Posay Anthelios Melt-In Sunscreen Milk SPF 60', brand:'La Roche-Posay', category:'spf', when:'AM', ingredients:'Mexoryl XL, Avobenzone, SPF 60', skinTypes:['sensitive','all'], concern:'High protection, body & face', price:'$22' },
  { name:'ISDIN Eryfotona Actinica SPF 50+', brand:'ISDIN', category:'spf', when:'AM', ingredients:'Zinc Oxide, DNA Repairsomes', skinTypes:['all'], concern:'Repairs existing UV damage', price:'$59' },
  { name:'Biore UV Aqua Rich Watery Essence SPF 50+', brand:'Biore', category:'spf', when:'AM', ingredients:'Hyaluronic Acid, SPF 50+ PA++++', skinTypes:['oily','combination'], concern:'Ultra-lightweight, Japanese formula', price:'$16' },
  { name:'Altruist SPF 50 Face Fluid', brand:'Altruist', category:'spf', when:'AM', ingredients:'SPF 50 PA++++', skinTypes:['all'], concern:'Budget-friendly high SPF', price:'$5' },
  { name:'Tatcha The Silk Sunscreen SPF 50+', brand:'Tatcha', category:'spf', when:'AM', ingredients:'SPF 50, Hadasei-3 Complex, Silk Extract', skinTypes:['all'], concern:'Serum-finish SPF', price:'$58' },
  { name:'Neutrogena Ultra Sheer Dry-Touch SPF 100', brand:'Neutrogena', category:'spf', when:'AM', ingredients:'Helioplex, SPF 100', skinTypes:['oily','all'], concern:'Maximum broad-spectrum protection', price:'$14' },

  // ── EXFOLIANTS ────────────────────────────────────────
  { name:'The Ordinary AHA 30% + BHA 2% Peeling Solution', brand:'The Ordinary', category:'exfoliant', when:'PM', ingredients:'Glycolic Acid 30%, Salicylic Acid 2%, Hyaluronic Acid', skinTypes:['normal','oily'], concern:'Intensive weekly exfoliation', price:'$8' },
  { name:'Sunday Riley Good Genes All-In-One Lactic Acid Treatment', brand:'Sunday Riley', category:'exfoliant', when:'PM', ingredients:'Lactic Acid, Licorice Root, Prickly Pear', skinTypes:['all'], concern:'Smoothing, brightening', price:'$85' },
  { name:'Drunk Elephant T.L.C. Framboos Glycolic Night Serum', brand:'Drunk Elephant', category:'exfoliant', when:'PM', ingredients:'Glycolic, Tartaric, Lactic, Citric Acids', skinTypes:['normal','oily'], concern:'Overnight resurfacing', price:'$90' },
  { name:'Peter Thomas Roth Glycolic Acid 10% Toning Complex', brand:'PTR', category:'exfoliant', when:'PM', ingredients:'Glycolic Acid 10%, Aloe Vera', skinTypes:['normal','oily'], concern:'Brightening, smoothing texture', price:'$52' },

  // ── MASKS ─────────────────────────────────────────────
  { name:'Glow Recipe Watermelon Glow Sleeping Mask', brand:'Glow Recipe', category:'mask', when:'PM', ingredients:'Watermelon Extract, AHA, Hyaluronic Acid', skinTypes:['all'], concern:'Overnight hydration, glow', price:'$45' },
  { name:'Summer Fridays Jet Lag Mask', brand:'Summer Fridays', category:'mask', when:'both', ingredients:'Niacinamide, Hyaluronic Acid, Chickpea Flour', skinTypes:['dry','sensitive'], concern:'Instant soothing, travel skin', price:'$48' },
  { name:'Innisfree Super Volcanic Pore Clay Mask', brand:'Innisfree', category:'mask', when:'weekly', ingredients:'Volcanic Ash, Kaolin Clay, Salicylic Acid', skinTypes:['oily','combination'], concern:'Deep pore cleansing', price:'$22' },
  { name:'Tatcha The Dewy Skin Mask', brand:'Tatcha', category:'mask', when:'weekly', ingredients:'Hyaluronic Acid, Hadasei-3, Japanese Algae', skinTypes:['dry','normal'], concern:'Intense hydration boost', price:'$68' },
  { name:'Peter Thomas Roth Cucumber Gel Mask', brand:'PTR', category:'mask', when:'weekly', ingredients:'Cucumber Extract, Aloe Vera, Vitamins', skinTypes:['sensitive','all'], concern:'Cooling, de-puffing', price:'$52' },
  { name:'Origins Clear Improvement Active Charcoal Mask', brand:'Origins', category:'mask', when:'weekly', ingredients:'White China Clay, Charcoal, Black Willow Bark', skinTypes:['oily','acne-prone'], concern:'Detox, pore purifying', price:'$30' },

  // ── EYE CREAMS ────────────────────────────────────────
  { name:'CeraVe Eye Repair Cream', brand:'CeraVe', category:'eye', when:'both', ingredients:'Ceramides, Hyaluronic Acid, Niacinamide', skinTypes:['all'], concern:'Dark circles, puffiness, dryness', price:'$14' },
  { name:'Kiehl\'s Creamy Eye Treatment with Avocado', brand:'Kiehl\'s', category:'eye', when:'PM', ingredients:'Avocado Oil, Shea Butter, Beta-Carotene', skinTypes:['dry','all'], concern:'Rich hydration for dry eye area', price:'$52' },
  { name:'La Roche-Posay Pigmentclar Eye Cream', brand:'La Roche-Posay', category:'eye', when:'AM', ingredients:'Phe-Resorcinol, Caffeine, LHA', skinTypes:['all'], concern:'Dark circles, brightening', price:'$39' },
  { name:'Drunk Elephant C-Tango Multivitamin Eye Cream', brand:'Drunk Elephant', category:'eye', when:'AM', ingredients:'Vitamin C, 5 Peptides, 8 Ceramides', skinTypes:['all'], concern:'Brightening, firming', price:'$64' },
];

// ── Search function ────────────────────────────────────
function searchSkincareDB(query, category=''){
  if(!query || query.length < 2) return [];
  const q = query.toLowerCase();
  return SKINCARE_DB.filter(p => {
    const matchesQuery =
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.ingredients.toLowerCase().includes(q) ||
      p.concern.toLowerCase().includes(q);
    const matchesCat = !category || category === 'all' || p.category === category;
    return matchesQuery && matchesCat;
  }).slice(0, 8);
}
