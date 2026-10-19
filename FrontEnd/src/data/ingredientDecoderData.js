/**
 * CookVerse Ingredient Decoder Knowledge Base
 * 
 * Verified, objective ingredient explanations based on international food standards
 * (Codex Alimentarius, US FDA GRAS / CFR, European Food Safety Authority EFSA).
 * 
 * Each entry provides:
 * - displayName: Standard readable title
 * - shortExplanation: Everyday explanation in ~2-4 words
 * - category: Functional classification
 * - whatItIs: Objective description of origin and substance
 * - whyItIsUsed: Manufacturing and culinary purpose
 * - whatToKnow: Nutritional facts, metabolism, and evidence-based considerations
 * - sources: Scientific and regulatory references
 * - aliases: Common naming variations and synonyms
 * - eNumbers: Verified E-numbers and INS identifiers
 */

export const INGREDIENT_KNOWLEDGE_BASE = {
  // ─────────────────────────────────────────────────────────────
  // 1. SWEETENERS AND SUGARS
  // ─────────────────────────────────────────────────────────────
  maltodextrin: {
    displayName: "Maltodextrin",
    shortExplanation: "Fast-digesting carbohydrate",
    category: "Carbohydrate",
    whatItIs: "A carbohydrate commonly produced by breaking down plant starches such as corn, potato, wheat, or tapioca.",
    whyItIsUsed: "Provides bulk, improves texture and mouthfeel, helps bind ingredients, and extends shelf stability.",
    whatToKnow: "Digested quickly by the body and has a high glycemic index, meaning it can raise blood glucose rapidly. It provides energy but minimal other micronutrients.",
    sources: ["FDA GRAS Notice", "EFSA Panel on Dietetic Products", "Codex Alimentarius"],
    aliases: ["maltodextrine", "malto-dextrin"],
    eNumbers: [],
  },

  sugar: {
    displayName: "Sugar",
    shortExplanation: "Sweetener",
    category: "Sweetener",
    whatItIs: "A simple carbohydrate (sucrose) extracted from sugar cane or sugar beet.",
    whyItIsUsed: "Adds sweetness, enhances flavor balance, preserves freshness, and aids in browning and texture.",
    whatToKnow: "Provides easily accessible calories. Health guidelines recommend moderating added sugar intake for cardiovascular and metabolic wellness.",
    sources: ["WHO Guideline on Sugars Intake", "US Dietary Guidelines"],
    aliases: ["sucrose", "cane sugar", "beet sugar", "refined sugar", "white sugar", "granulated sugar"],
    eNumbers: [],
  },

  glucose_syrup: {
    displayName: "Glucose Syrup",
    shortExplanation: "Sugar-based sweetener",
    category: "Sweetener",
    whatItIs: "A concentrated liquid solution of glucose and other saccharides derived from hydrolyzed starch.",
    whyItIsUsed: "Adds mild sweetness, prevents sugar crystallization in confectioneries, and retains moisture.",
    whatToKnow: "A source of rapidly absorbed simple sugars. Contributes directly to the total carbohydrate and sugar content.",
    sources: ["Codex Standard for Sugars", "FDA CFR Title 21"],
    aliases: ["glucose", "corn syrup", "liquid glucose", "glucose-fructose syrup"],
    eNumbers: [],
  },

  fructose: {
    displayName: "Fructose",
    shortExplanation: "Fruit-derived simple sugar",
    category: "Sweetener",
    whatItIs: "A simple monosaccharide sugar naturally found in fruits, honey, and root vegetables.",
    whyItIsUsed: "Provides intense sweetness with lower quantities than sucrose, enhancing fruity and sweet flavor profiles.",
    whatToKnow: "Metabolized primarily by the liver. High consumption of concentrated isolated fructose is recommended to be moderated.",
    sources: ["EFSA Scientific Opinion on Fructose", "US FDA"],
    aliases: ["fruit sugar", "crystalline fructose"],
    eNumbers: [],
  },

  dextrose: {
    displayName: "Dextrose",
    shortExplanation: "Simple glucose sugar",
    category: "Sweetener",
    whatItIs: "A simple sugar chemically identical to blood glucose, typically manufactured from corn starch.",
    whyItIsUsed: "Quickly dissolves, provides clean sweetness, and supports baking fermentation.",
    whatToKnow: "Has a high glycemic index and is absorbed almost immediately into the bloodstream.",
    sources: ["FDA GRAS Inventory", "EFSA"],
    aliases: ["d-glucose", "dextrose monohydrate"],
    eNumbers: [],
  },

  high_fructose_corn_syrup: {
    displayName: "High-Fructose Corn Syrup",
    shortExplanation: "Corn-derived liquid sweetener",
    category: "Sweetener",
    whatItIs: "A liquid sweetener made from corn starch that has undergone enzymatic processing to convert glucose into fructose.",
    whyItIsUsed: "Blends easily into liquids, provides stable sweetness, and maintains shelf moisture at a lower cost.",
    whatToKnow: "Nutritionally similar in caloric density and sugar composition to regular sucrose (table sugar). Moderation of all added caloric sweeteners is widely advised.",
    sources: ["US FDA Nutrition Guidance", "American Medical Association"],
    aliases: ["hfcs", "hfcs-55", "hfcs-42", "isoglucose", "glucose-fructose"],
    eNumbers: [],
  },

  invert_sugar: {
    displayName: "Invert Sugar Syrup",
    shortExplanation: "Moisture-retaining liquid sweetener",
    category: "Sweetener",
    whatItIs: "A mixture of equal parts glucose and fructose created by splitting sucrose.",
    whyItIsUsed: "Sweetens while resisting crystallization and keeping baked goods soft and moist.",
    whatToKnow: "Functions nutritionally as an added sugar, providing standard carbohydrate calories.",
    sources: ["Codex Alimentarius", "FDA CFR Title 21"],
    aliases: ["invert sugar", "inverted sugar", "invert sugar syrup"],
    eNumbers: [],
  },

  aspartame: {
    displayName: "Aspartame",
    shortExplanation: "Zero-calorie artificial sweetener",
    category: "Non-nutritive Sweetener",
    whatItIs: "An intense, low-calorie artificial sweetener composed of two amino acids: aspartic acid and phenylalanine.",
    whyItIsUsed: "Provides approximately 200 times the sweetness of table sugar without contributing significant calories.",
    whatToKnow: "Approved by global authorities (WHO/JECFA, FDA, EFSA) within established Acceptable Daily Intake (ADI) levels. Must carry warnings for individuals with phenylketonuria (PKU).",
    sources: ["WHO/IARC & JECFA Joint Assessment", "EFSA Comprehensive Re-evaluation", "US FDA"],
    aliases: ["nutrasweet", "equal"],
    eNumbers: ["e951", "951", "ins 951"],
  },

  sucralose: {
    displayName: "Sucralose",
    shortExplanation: "Zero-calorie artificial sweetener",
    category: "Non-nutritive Sweetener",
    whatItIs: "A heat-stable zero-calorie artificial sweetener synthesized from chlorinated sucrose.",
    whyItIsUsed: "Provides intense sweetness (around 600 times sweeter than sugar) that remains stable during cooking and baking.",
    whatToKnow: "Passes through the digestive tract largely unabsorbed. Widely evaluated and authorized for safe consumption by international food safety bodies.",
    sources: ["US FDA Food Additive Status", "EFSA Scientific Opinion on Sucralose"],
    aliases: ["splenda"],
    eNumbers: ["e955", "955", "ins 955"],
  },

  stevia: {
    displayName: "Stevia (Steviol Glycosides)",
    shortExplanation: "Plant-derived zero-calorie sweetener",
    category: "Non-nutritive Sweetener",
    whatItIs: "Sweet compounds extracted and purified from the leaves of the Stevia rebaudiana plant.",
    whyItIsUsed: "Provides intense sweetness (200–300 times sugar) without carbohydrates or calories.",
    whatToKnow: "Recognized as safe globally. Does not impact blood glucose or insulin levels, making it popular for reduced-sugar formulations.",
    sources: ["EFSA Safety Assessment of Steviol Glycosides", "US FDA GRAS"],
    aliases: ["steviol glycosides", "stevia extract", "reb a", "rebaudioside a", "stevioside"],
    eNumbers: ["e960", "960", "ins 960", "ins 960a"],
  },

  sorbitol: {
    displayName: "Sorbitol",
    shortExplanation: "Sugar alcohol sweetener",
    category: "Polyol / Sweetener",
    whatItIs: "A slow-metabolizing sugar alcohol naturally present in stone fruits and synthesized from glucose.",
    whyItIsUsed: "Adds mild sweetness with fewer calories and acts as a humectant to retain food moisture.",
    whatToKnow: "Absorbed incompletely in the small intestine. Large quantities may have a mild laxative effect.",
    sources: ["FDA GRAS", "EFSA Health Claims"],
    aliases: ["d-sorbitol", "sorbitol syrup"],
    eNumbers: ["e420", "420", "ins 420"],
  },

  xylitol: {
    displayName: "Xylitol",
    shortExplanation: "Tooth-friendly sugar alcohol",
    category: "Polyol / Sweetener",
    whatItIs: "A natural sugar alcohol with sweetness comparable to sugar, derived from birch bark or corn fibers.",
    whyItIsUsed: "Sweetens foods and chewing gums while inhibiting bacteria that cause dental cavities.",
    whatToKnow: "Does not promote tooth decay and has a low glycemic impact. Note: Highly toxic to domestic dogs.",
    sources: ["EFSA Dental Health Opinion", "US FDA"],
    aliases: ["birch sugar"],
    eNumbers: ["e967", "967", "ins 967"],
  },

  erythritol: {
    displayName: "Erythritol",
    shortExplanation: "Zero-calorie sugar alcohol",
    category: "Polyol / Sweetener",
    whatItIs: "A four-carbon sugar alcohol produced via yeast fermentation of glucose.",
    whyItIsUsed: "Delivers clean sweetness with virtually zero calories and high digestive tolerance compared to other polyols.",
    whatToKnow: "Mostly absorbed into the bloodstream and excreted unchanged in urine, minimizing common polyol digestive symptoms.",
    sources: ["EFSA Safety Opinion on Erythritol", "FDA GRAS"],
    aliases: [],
    eNumbers: ["e968", "968", "ins 968"],
  },

  // ─────────────────────────────────────────────────────────────
  // 2. OILS AND FATS
  // ─────────────────────────────────────────────────────────────
  palm_oil: {
    displayName: "Palm Oil",
    shortExplanation: "Vegetable oil",
    category: "Fats & Oils",
    whatItIs: "An edible vegetable oil derived from the mesocarp (reddish pulp) of the fruit of oil palms.",
    whyItIsUsed: "Naturally semi-solid at room temperature, providing creamy texture and high heat stability without artificial hydrogenation.",
    whatToKnow: "Contains roughly equal proportions of saturated and unsaturated fatty acids. Dietary guidelines recommend balancing saturated fats.",
    sources: ["Codex Alimentarius Standard for Named Vegetable Oils", "WHO Nutrition Guidelines"],
    aliases: ["refined palm oil", "palmolein", "palm olein", "fractionated palm oil"],
    eNumbers: [],
  },

  palm_kernel_oil: {
    displayName: "Palm Kernel Oil",
    shortExplanation: "Semi-solid vegetable fat",
    category: "Fats & Oils",
    whatItIs: "An edible plant oil derived from the kernel (seed) inside the oil palm fruit.",
    whyItIsUsed: "Has a firm consistency and sharp melting point, widely used in confectioneries and chocolate coatings.",
    whatToKnow: "Contains a higher percentage of saturated fatty acids (predominantly lauric acid) than standard palm fruit oil.",
    sources: ["Codex Standard for Named Vegetable Oils", "USDA FoodData"],
    aliases: ["palm kernel", "refined palm kernel oil"],
    eNumbers: [],
  },

  hydrogenated_vegetable_oil: {
    displayName: "Hydrogenated Vegetable Oil",
    shortExplanation: "Modified plant-based fat",
    category: "Fats & Oils",
    whatItIs: "Vegetable oil treated with hydrogen to increase solid consistency and oxidative stability.",
    whyItIsUsed: "Provides solid structure, shelf life extension, and flaky texture in baked goods.",
    whatToKnow: "Partially hydrogenated oils contain artificial trans fats (banned or strictly restricted in many countries). Fully hydrogenated oils contain saturated fats rather than trans fats.",
    sources: ["US FDA Trans Fat Determination", "WHO REPLACE Initiative"],
    aliases: [
      "hydrogenated vegetable oils",
      "partially hydrogenated vegetable oil",
      "partially hydrogenated oil",
      "fully hydrogenated oil",
      "hydrogenated fat",
      "vanaspati",
    ],
    eNumbers: [],
  },

  vegetable_oil: {
    displayName: "Vegetable Oil",
    shortExplanation: "Plant-derived cooking oil",
    category: "Fats & Oils",
    whatItIs: "A general term for edible oils extracted from seeds, nuts, or plant fruits (often soy, canola, or sunflower).",
    whyItIsUsed: "Carries flavors, provides moisture, and enables smooth blending in sauces and baked goods.",
    whatToKnow: "Predominantly composed of unsaturated fats, providing essential fatty acids and vitamin E.",
    sources: ["Codex Standard for Vegetable Oils", "AHA Dietary Guidelines"],
    aliases: ["vegetable oils", "edible vegetable oil", "plant oil", "refined vegetable oil"],
    eNumbers: [],
  },

  sunflower_oil: {
    displayName: "Sunflower Oil",
    shortExplanation: "Seed-derived cooking oil",
    category: "Fats & Oils",
    whatItIs: "A light, golden vegetable oil cold-pressed or extracted from the seeds of sunflowers.",
    whyItIsUsed: "Neutral flavor and high smoke point make it versatile for frying and preserving dressings.",
    whatToKnow: "Rich in unsaturated fats (linoleic or oleic acid) and natural antioxidant vitamin E.",
    sources: ["Codex Standard for Named Vegetable Oils", "USDA FoodData Central"],
    aliases: ["sunflower seed oil", "refined sunflower oil", "high oleic sunflower oil"],
    eNumbers: [],
  },

  coconut_oil: {
    displayName: "Coconut Oil",
    shortExplanation: "Tropical plant-derived fat",
    category: "Fats & Oils",
    whatItIs: "An edible oil pressed from the dried kernel (copra) or fresh meat of mature coconuts.",
    whyItIsUsed: "Provides distinct aroma and solid consistency at room temperature, popular in cooking and vegan confectionery.",
    whatToKnow: "Very high in saturated fatty acids (approximately 90%), predominantly medium-chain lauric acid.",
    sources: ["American Heart Association Advisory", "Codex Alimentarius"],
    aliases: ["pure coconut oil", "virgin coconut oil", "refined coconut oil"],
    eNumbers: [],
  },

  canola_oil: {
    displayName: "Canola Oil",
    shortExplanation: "Low-saturated plant oil",
    category: "Fats & Oils",
    whatItIs: "A vegetable oil extracted from cultivars of rapeseed bred for low erucic acid and glucosinolates.",
    whyItIsUsed: "Neutral taste, high heat tolerance, and smooth emulsion stability in dressings and spreads.",
    whatToKnow: "Low in saturated fat (about 7%) and high in heart-healthy monounsaturated and omega-3 alpha-linolenic fats.",
    sources: ["US FDA Health Claim for Canola Oil", "Health Canada"],
    aliases: ["rapeseed oil", "low erucic acid rapeseed oil"],
    eNumbers: [],
  },

  soybean_oil: {
    displayName: "Soybean Oil",
    shortExplanation: "Soy-derived vegetable oil",
    category: "Fats & Oils",
    whatItIs: "A widely utilized cooking oil extracted from the seeds of the soybean plant.",
    whyItIsUsed: "Economical, neutral-tasting base oil that blends effortlessly into dressings and baked recipes.",
    whatToKnow: "Primary source of polyunsaturated omega-6 and omega-3 fatty acids. Highly refined soybean oil is generally exempt from soy allergen labeling as protein is removed.",
    sources: ["FDA Allergen FAQs", "Codex Alimentarius"],
    aliases: ["soya oil", "soy oil", "refined soy oil"],
    eNumbers: [],
  },

  olive_oil: {
    displayName: "Olive Oil",
    shortExplanation: "Cold-pressed fruit oil",
    category: "Fats & Oils",
    whatItIs: "An edible oil expressed directly from the fruit of the olive tree (Olea europaea).",
    whyItIsUsed: "Celebrated for its fruity flavor, culinary versatility, and Mediterranean cuisine heritage.",
    whatToKnow: "Rich in oleic acid (monounsaturated fat) and polyphenol antioxidants that support cardiovascular health.",
    sources: ["International Olive Council", "EFSA Olive Oil Polyphenol Opinion"],
    aliases: ["extra virgin olive oil", "virgin olive oil", "refined olive oil"],
    eNumbers: [],
  },

  cocoa_butter: {
    displayName: "Cocoa Butter",
    shortExplanation: "Natural chocolate fat",
    category: "Fats & Oils",
    whatItIs: "The pale-yellow, edible fat naturally extracted from roasted cacao beans.",
    whyItIsUsed: "Melts right at human body temperature (~34–38°C), giving chocolate its signature silky mouthfeel.",
    whatToKnow: "A balanced mixture of stearic, palmitic, and oleic fatty acids. Stearic acid has a neutral effect on blood cholesterol.",
    sources: ["Codex Standard for Cocoa Butters", "International Cocoa Organization"],
    aliases: ["theobroma oil", "cacao butter"],
    eNumbers: [],
  },

  // ─────────────────────────────────────────────────────────────
  // 3. ADDITIVES & EMULSIFIERS
  // ─────────────────────────────────────────────────────────────
  emulsifier: {
    displayName: "Emulsifier",
    shortExplanation: "Helps ingredients mix",
    category: "Food Additive",
    whatItIs: "A substance with both water-loving and oil-loving ends that allows oil and water to combine uniformly.",
    whyItIsUsed: "Prevents separation of ingredients, enhances smooth texture, and improves shelf consistency.",
    whatToKnow: "Approved food emulsifiers undergo extensive toxicological scrutiny by regulatory authorities before clearance.",
    sources: ["Codex General Standard for Food Additives", "EFSA Food Additives Panel"],
    aliases: ["emulsifiers", "emulsifying agent", "emulsifying agents"],
    eNumbers: [],
  },

  lecithin: {
    displayName: "Lecithin",
    shortExplanation: "Natural plant emulsifier",
    category: "Emulsifier",
    whatItIs: "A naturally occurring fatty substance (phospholipids) extracted from soybeans, sunflower seeds, or egg yolks.",
    whyItIsUsed: "Reduces viscosity in chocolate, prevents fat separation, and keeps doughs pliable.",
    whatToKnow: "A natural source of choline. Soya-derived lecithin must be noted on packaging for individuals with severe soy allergies.",
    sources: ["US FDA GRAS", "EFSA Re-evaluation of Lecithins"],
    aliases: [
      "soy lecithin",
      "soya lecithin",
      "sunflower lecithin",
      "egg lecithin",
      "lecithin of soya origin",
      "soya origin (ins 322)",
    ],
    eNumbers: ["e322", "322", "ins 322", "ins 322i", "ins 322(i)"],
  },

  mono_and_diglycerides: {
    displayName: "Mono- and Diglycerides",
    shortExplanation: "Texture-stabilizing emulsifier",
    category: "Emulsifier",
    whatItIs: "Glycerol molecules bound with one or two fatty acids, derived from plant or animal fats.",
    whyItIsUsed: "Extends bread freshness, prevents oil separation in peanut butter, and ensures consistent crumb structure.",
    whatToKnow: "Metabolized by the body in the same manner as natural dietary fats.",
    sources: ["EFSA Food Additive Re-evaluation", "FDA 21 CFR 184.1505"],
    aliases: [
      "mono- and diglycerides of fatty acids",
      "monoglycerides",
      "diglycerides",
      "ins 471",
    ],
    eNumbers: ["e471", "471", "ins 471"],
  },

  pgpr: {
    displayName: "PGPR (Polyglycerol Polyricinoleate)",
    shortExplanation: "Flow-improving emulsifier",
    category: "Emulsifier",
    whatItIs: "A synthetic emulsifier made from glycerol and condensed castor oil fatty acids.",
    whyItIsUsed: "Significantly improves the flow characteristics of molten chocolate and prevents air bubbles in molds.",
    whatToKnow: "Authorized globally with safe intake limits; allows chocolate to flow smoothly with reduced fat content.",
    sources: ["EFSA Scientific Opinion on PGPR", "JECFA"],
    aliases: [
      "polyglycerol polyricinoleate",
      "polyglycerol polyricinoleate (e476)",
      "ins 476",
    ],
    eNumbers: ["e476", "476", "ins 476"],
  },

  // ─────────────────────────────────────────────────────────────
  // 4. PRESERVATIVES & ACIDITY REGULATORS
  // ─────────────────────────────────────────────────────────────
  preservative: {
    displayName: "Preservative",
    shortExplanation: "Helps prevent spoilage",
    category: "Food Additive",
    whatItIs: "A compound added to food products to inhibit the growth of bacteria, molds, fungi, or yeasts.",
    whyItIsUsed: "Maintains food safety, prevents rancidity, and prevents foodborne illness over extended shelf life.",
    whatToKnow: "Strictly regulated in permitted concentrations by food authorities to ensure consumer safety.",
    sources: ["Codex Alimentarius", "FDA Food Additives"],
    aliases: ["preservatives", "anti-microbial agent", "antimicrobial"],
    eNumbers: [],
  },

  sodium_benzoate: {
    displayName: "Sodium Benzoate",
    shortExplanation: "Antimicrobial preservative",
    category: "Preservative",
    whatItIs: "The sodium salt of benzoic acid, naturally found in cranberries, prunes, and cinnamon.",
    whyItIsUsed: "Inhibits mold, yeast, and bacterial proliferation in acidic foods, soft drinks, and condiments.",
    whatToKnow: "Authorized safe under defined concentrations. May form trace benzene if combined with ascorbic acid (vitamin C) and stored under heat and light.",
    sources: ["WHO Concise International Assessment", "EFSA Scientific Opinion"],
    aliases: ["benzoate of soda", "sodium benzoic acid", "ins 211"],
    eNumbers: ["e211", "211", "ins 211"],
  },

  potassium_sorbate: {
    displayName: "Potassium Sorbate",
    shortExplanation: "Mold-inhibiting preservative",
    category: "Preservative",
    whatItIs: "The potassium salt of natural sorbic acid, widely synthesized for commercial food safety.",
    whyItIsUsed: "Protects cheese, yogurt, wine, and baked goods from yeast and mold spoilage without altering taste.",
    whatToKnow: "Metabolized in the body into water and carbon dioxide just like a common dietary fatty acid.",
    sources: ["EFSA Re-evaluation of Sorbic Acid", "FDA 21 CFR 182.3640"],
    aliases: ["sorbate", "potassium salt of sorbic acid", "ins 202"],
    eNumbers: ["e202", "202", "ins 202"],
  },

  citric_acid: {
    displayName: "Citric Acid",
    shortExplanation: "Acidity regulator",
    category: "Acidity Regulator / Antioxidant",
    whatItIs: "A natural weak organic acid found in citrus fruits and manufactured via fungal fermentation of carbohydrates.",
    whyItIsUsed: "Provides pleasant sourness, balances flavors, adjusts pH, and acts as an antioxidant synergist.",
    whatToKnow: "A fundamental intermediate in human cellular energy production (Krebs cycle). Fully safe with no established upper intake limit.",
    sources: ["FDA GRAS Notice", "EFSA Food Additive Opinion"],
    aliases: ["anhydrous citric acid", "citric acid monohydrate", "ins 330"],
    eNumbers: ["e330", "330", "ins 330"],
  },

  ascorbic_acid: {
    displayName: "Ascorbic Acid",
    shortExplanation: "Antioxidant (Vitamin C)",
    category: "Antioxidant / Vitamin",
    whatItIs: "The chemical name for water-soluble Vitamin C, an essential micronutrient.",
    whyItIsUsed: "Prevents browning, oxidation of fats, and color fading while enhancing dough elasticity in baking.",
    whatToKnow: "Functions both as an essential dietary vitamin and as a safe natural antioxidant in packaged foods.",
    sources: ["NIH Vitamin C Factsheet", "EFSA Dietary Reference Values"],
    aliases: ["vitamin c", "l-ascorbic acid", "ins 300"],
    eNumbers: ["e300", "300", "ins 300"],
  },

  sodium_bicarbonate: {
    displayName: "Sodium Bicarbonate",
    shortExplanation: "Leavening agent (baking soda)",
    category: "Raising Agent",
    whatItIs: "A crystalline mineral salt commonly known as baking soda.",
    whyItIsUsed: "Reacts with acidic ingredients and heat to release carbon dioxide gas, causing doughs and batters to rise.",
    whatToKnow: "Contributes sodium to the diet. Generally recognized as completely safe in standard culinary amounts.",
    sources: ["FDA GRAS", "Codex Alimentarius"],
    aliases: [
      "baking soda",
      "bicarbonate of soda",
      "sodium hydrogen carbonate",
      "ins 500(ii)",
      "ins 500ii",
    ],
    eNumbers: ["e500", "e500ii", "500", "500ii", "ins 500", "ins 500(ii)"],
  },

  ammonium_bicarbonate: {
    displayName: "Ammonium Bicarbonate",
    shortExplanation: "Traditional leavening agent",
    category: "Raising Agent",
    whatItIs: "A historic mineral leavening agent that releases gas upon heating, often used in crisp biscuits and cookies.",
    whyItIsUsed: "Leaves no alkaline aftertaste and creates exceptionally light, crisp, and snappy textures in dry crackers.",
    whatToKnow: "Dissipates entirely as ammonia and carbon dioxide vapors during high-temperature baking.",
    sources: ["FDA 21 CFR 184.1135", "EFSA"],
    aliases: [
      "baker's ammonia",
      "ammonium hydrogen carbonate",
      "ins 503(ii)",
      "ins 503ii",
    ],
    eNumbers: ["e503", "e503ii", "503", "503ii", "ins 503", "ins 503(ii)"],
  },

  raising_agents: {
    displayName: "Raising Agents",
    shortExplanation: "Dough-rising leavening ingredients",
    category: "Raising Agent",
    whatItIs: "Substances (such as baking powder, sodium bicarbonate, or cream of tartar) that generate gas in doughs.",
    whyItIsUsed: "Lightens texture and creates volume in cakes, biscuits, cookies, and breads.",
    whatToKnow: "Safe culinary leaveners; their sodium content is accounted for on the product's nutrition facts panel.",
    sources: ["Codex Alimentarius", "FDA"],
    aliases: ["raising agent", "leavening agents", "leavening agent", "baking powder"],
    eNumbers: [],
  },

  // ─────────────────────────────────────────────────────────────
  // 5. FLAVOUR ENHANCERS & FLAVOURINGS
  // ─────────────────────────────────────────────────────────────
  msg: {
    displayName: "MSG (Monosodium Glutamate)",
    shortExplanation: "Flavour enhancer",
    category: "Flavour Enhancer",
    whatItIs: "The sodium salt of glutamic acid, an amino acid naturally abundant in tomatoes, cheeses, and mushrooms.",
    whyItIsUsed: "Stimulates savory (umami) taste receptors, intensifying depth of flavor while allowing lower total sodium.",
    whatToKnow: "Extensively evaluated by WHO, US FDA, and EFSA and recognized as safe for the general public.",
    sources: ["US FDA MSG Safety Review", "WHO/JECFA Monosodium Glutamate Assessment"],
    aliases: ["monosodium glutamate", "sodium glutamate", "umami seasoning", "monosodium l-glutamate", "ins 621"],
    eNumbers: ["e621", "621", "ins 621"],
  },

  artificial_flavouring: {
    displayName: "Artificial Flavouring",
    shortExplanation: "Adds artificial flavour",
    category: "Flavouring Substance",
    whatItIs: "Laboratory-synthesized aromatic compounds designed to replicate or enhance desired food flavors.",
    whyItIsUsed: "Provides consistent, stable taste and aroma where natural extracts may be costly or unstable.",
    whatToKnow: "Regulated under positive lists of certified food flavoring substances approved by food safety agencies.",
    sources: ["FDA 21 CFR 101.22", "EFSA Flavourings Database"],
    aliases: [
      "artificial flavouring substances",
      "artificial flavoring",
      "artificial flavours",
      "artificial flavors",
      "artificial flavour",
      "artificial flavor",
    ],
    eNumbers: [],
  },

  natural_flavouring: {
    displayName: "Natural Flavouring",
    shortExplanation: "Adds natural flavour",
    category: "Flavouring Substance",
    whatItIs: "Flavoring components extracted directly from spices, fruits, vegetables, yeasts, herbs, or edible plants.",
    whyItIsUsed: "Imparts authentic aroma and flavor notes derived from natural botanical or animal sources.",
    whatToKnow: "Does not contain added synthetic flavoring agents. Specific constituent recipes are proprietary to manufacturers.",
    sources: ["US FDA 21 CFR 101.22", "Codex Alimentarius Guidelines for Flavourings"],
    aliases: [
      "natural flavourings",
      "natural flavour",
      "natural flavor",
      "natural flavoring substances",
      "natural aroma",
      "natural flavouring substances",
    ],
    eNumbers: [],
  },

  nature_identical_flavouring: {
    displayName: "Nature-Identical Flavouring",
    shortExplanation: "Plant-identical synthetic flavour",
    category: "Flavouring Substance",
    whatItIs: "A compound synthesized chemically whose molecular structure is identical to a flavor found in nature.",
    whyItIsUsed: "Ensures purity and exact flavor consistency identical to natural botanicals.",
    whatToKnow: "Chemically indistinguishable from the molecule as found in nature and approved under food safety standards.",
    sources: ["FEMA GRAS Lists", "Codex Alimentarius"],
    aliases: [
      "nature identical flavouring substances",
      "nature identical flavoring",
      "nature identical flavourings",
      "nature-identical flavorings",
    ],
    eNumbers: [],
  },

  // ─────────────────────────────────────────────────────────────
  // 6. THICKENERS & STABILIZERS
  // ─────────────────────────────────────────────────────────────
  xanthan_gum: {
    displayName: "Xanthan Gum",
    shortExplanation: "Plant-based thickener",
    category: "Thickener & Stabilizer",
    whatItIs: "A soluble polysaccharide fiber produced by the fermentation of glucose or sucrose by the bacterium Xanthomonas campestris.",
    whyItIsUsed: "Increases liquid viscosity, prevents ingredient settling, and gives body to sauces and gluten-free doughs.",
    whatToKnow: "A dietary fiber that is not digested by human enzymes. Safe and well-tolerated in normal food amounts.",
    sources: ["EFSA Re-evaluation of Xanthan Gum", "FDA 21 CFR 172.695"],
    aliases: ["xanthan", "ins 415"],
    eNumbers: ["e415", "415", "ins 415"],
  },

  guar_gum: {
    displayName: "Guar Gum",
    shortExplanation: "Natural seed thickener",
    category: "Thickener & Stabilizer",
    whatItIs: "A natural galactomannan polysaccharide extracted from the seeds of the guar bean plant.",
    whyItIsUsed: "Thickens liquids and stabilizes emulsions in dairy products, dressings, and gluten-free bakery items.",
    whatToKnow: "A natural soluble fiber with prebiotic characteristics. Safe when consumed in regulated food concentrations.",
    sources: ["EFSA Scientific Opinion on Guar Gum", "FDA GRAS"],
    aliases: ["guaran", "ins 412"],
    eNumbers: ["e412", "412", "ins 412"],
  },

  modified_starch: {
    displayName: "Modified Starch",
    shortExplanation: "Texture stabilizer",
    category: "Stabilizer",
    whatItIs: "Plant starch physically, enzymatically, or chemically treated to improve its stability under cooking conditions.",
    whyItIsUsed: "Withstands high temperatures, acid, freezing, and thawing without thinning or weeping liquid.",
    whatToKnow: "Does not mean genetically modified; modification refers to food-processing adjustments for heat and freeze tolerance.",
    sources: ["Codex Standard for Modified Starches", "EFSA Panel on Food Additives"],
    aliases: [
      "modified food starch",
      "modified corn starch",
      "modified tapioca starch",
      "starch derivative",
      "ins 1422",
      "ins 1400",
    ],
    eNumbers: ["e1422", "e1400", "e1442", "ins 1422", "ins 1400"],
  },

  silicon_dioxide: {
    displayName: "Silicon Dioxide",
    shortExplanation: "Anti-caking agent",
    category: "Anti-caking Agent",
    whatItIs: "A natural compound of silicon and oxygen, abundant in the Earth's crust and quartz.",
    whyItIsUsed: "Absorbs ambient moisture to keep dry powders, spices, and soup mixes free-flowing without clumping.",
    whatToKnow: "Passes through the digestive tract largely unabsorbed. Authorized as safe within strict regulatory limits.",
    sources: ["EFSA Re-evaluation of Silicon Dioxide", "US FDA 21 CFR 172.480"],
    aliases: ["silica", "amorphous silica", "ins 551"],
    eNumbers: ["e551", "551", "ins 551"],
  },

  calcium_carbonate: {
    displayName: "Calcium Carbonate",
    shortExplanation: "Calcium source & stabilizer",
    category: "Mineral / Acidity Regulator",
    whatItIs: "A common mineral substance found in rocks, limestone, and marine shells.",
    whyItIsUsed: "Used as a natural white color, acidity neutralizer, dough strengthener, and calcium fortifier.",
    whatToKnow: "Commonly used as an active ingredient in calcium dietary supplements and antacids.",
    sources: ["EFSA Scientific Opinion on Calcium Carbonate", "FDA 21 CFR 184.1191"],
    aliases: ["chalk", "precipitated chalk", "ins 170", "ins 170i"],
    eNumbers: ["e170", "170", "ins 170", "ins 170i"],
  },

  caramel_color: {
    displayName: "Caramel Colour",
    shortExplanation: "Natural-origin food colour",
    category: "Food Colour",
    whatItIs: "One of the oldest food colourings, created by controlled heating of carbohydrates.",
    whyItIsUsed: "Imparts warm amber to deep brown tones in colas, sauces, beers, and baked treats.",
    whatToKnow: "Classified into four distinct classes (I to IV). Class IV (E150d) is evaluated and approved within safe intake guidelines.",
    sources: ["EFSA Scientific Opinion on Caramel Colours", "US FDA"],
    aliases: [
      "caramel",
      "caramel color",
      "caramel e150d",
      "e150d",
      "colour (caramel e150d)",
      "color (caramel)",
      "ins 150d",
    ],
    eNumbers: ["e150", "e150a", "e150b", "e150c", "e150d", "150d", "ins 150d"],
  },

  // ─────────────────────────────────────────────────────────────
  // 7. PROTEINS
  // ─────────────────────────────────────────────────────────────
  whey_protein: {
    displayName: "Whey Protein",
    shortExplanation: "Milk-derived protein",
    category: "Protein",
    whatItIs: "A high-quality protein separated from milk during the cheesemaking process.",
    whyItIsUsed: "Boosts protein content, enhances nutritional value, and supports muscle protein synthesis.",
    whatToKnow: "A complete protein containing all nine essential amino acids and branched-chain amino acids (BCAAs). Contains dairy.",
    sources: ["FAO/WHO Protein Quality Evaluation", "US Dairy Export Council"],
    aliases: [
      "whey",
      "whey protein concentrate",
      "whey protein isolate",
      "demineralized whey",
      "whey powder",
    ],
    eNumbers: [],
  },

  soy_protein_isolate: {
    displayName: "Soy Protein Isolate",
    shortExplanation: "Plant-derived protein",
    category: "Protein",
    whatItIs: "A highly purified protein extracted from defatted soybean flakes, yielding at least 90% protein.",
    whyItIsUsed: "Enhances protein density, binds moisture, and improves texture in protein bars and meat alternatives.",
    whatToKnow: "A plant-based complete protein. Must be declared as a major allergen for people with soy sensitivity.",
    sources: ["US FDA Soybean Protein Health Claim", "WHO/FAO Protein Guidelines"],
    aliases: ["soy protein", "soya protein isolate", "isolated soy protein"],
    eNumbers: [],
  },

  casein: {
    displayName: "Casein",
    shortExplanation: "Slow-digesting milk protein",
    category: "Protein",
    whatItIs: "The primary family of phosphoproteins constituting roughly 80% of total protein in cow milk.",
    whyItIsUsed: "Provides rich dairy texture, acts as a binder, and delivers sustained amino acid release.",
    whatToKnow: "A high-biological-value protein. Contains dairy and is the primary protein involved in milk allergy.",
    sources: ["Codex Standard for Edible Casein Products", "EFSA"],
    aliases: [
      "caseinate",
      "sodium caseinate",
      "calcium caseinate",
      "milk protein concentrate",
      "milk protein",
    ],
    eNumbers: [],
  },

  gelatin: {
    displayName: "Gelatin",
    shortExplanation: "Animal-derived gelling protein",
    category: "Gelling Agent / Protein",
    whatItIs: "A protein obtained by boiling skin, tendons, and ligaments of cows, pigs, or fish.",
    whyItIsUsed: "Creates melt-in-the-mouth jellies, marshmallows, gummy candies, and stabilizes mousses.",
    whatToKnow: "Not suitable for vegetarian, vegan, or certain religious dietary patterns unless kosher/halal certified.",
    sources: ["Codex Alimentarius", "FDA 21 CFR 182.70"],
    aliases: ["gelatine", "ins 441"],
    eNumbers: ["e441", "441", "ins 441"],
  },

  // ─────────────────────────────────────────────────────────────
  // 8. COMMON WHOLE FOODS & PANTRY BASES
  // ─────────────────────────────────────────────────────────────
  wheat_flour: {
    displayName: "Wheat Flour",
    shortExplanation: "Milled cereal grain",
    category: "Cereal / Grain",
    whatItIs: "Powder made from the grinding of wheat grain (Triticum aestivum).",
    whyItIsUsed: "Provides structure, starch, and gluten matrix for bread, cakes, and noodles.",
    whatToKnow: "Contains gluten proteins (gliadin and glutenin). Not suitable for individuals with celiac disease.",
    sources: ["Codex Standard for Wheat Flour", "USDA FoodData"],
    aliases: [
      "refined wheat flour",
      "maida",
      "flour",
      "wheat flour (gluten)",
      "all-purpose flour",
      "wheat",
    ],
    eNumbers: [],
  },

  cocoa_solids: {
    displayName: "Cocoa Solids",
    shortExplanation: "Cacao bean components",
    category: "Chocolate Ingredient",
    whatItIs: "The non-fat component of cacao beans remaining after cocoa butter is extracted.",
    whyItIsUsed: "Provides deep chocolate flavor, dark color, and aromatic notes in confectionery.",
    whatToKnow: "Contains natural theobromine, caffeine, and polyphenol flavonoids.",
    sources: ["Codex Standard for Cocoa Powders", "European Cocoa Association"],
    aliases: [
      "cocoa powder",
      "cocoa mass",
      "cacao",
      "cocoa",
      "defatted cocoa powder",
    ],
    eNumbers: [],
  },

  salt: {
    displayName: "Salt (Sodium Chloride)",
    shortExplanation: "Essential mineral seasoning",
    category: "Mineral / Seasoning",
    whatItIs: "A crystalline mineral composed primarily of sodium chloride (NaCl).",
    whyItIsUsed: "Enhances flavor perception, preserves food by reducing water activity, and regulates fermentation.",
    whatToKnow: "Essential for human nerve transmission and fluid balance. Health bodies advise monitoring daily intake.",
    sources: ["WHO Sodium Intake Guidance", "US Dietary Guidelines"],
    aliases: [
      "iodised salt",
      "iodized salt",
      "table salt",
      "sea salt",
      "sodium chloride",
    ],
    eNumbers: [],
  },

  milk: {
    displayName: "Milk",
    shortExplanation: "Dairy liquid",
    category: "Dairy",
    whatItIs: "A nutrient-rich liquid food produced by the mammary glands of mammals (usually cows).",
    whyItIsUsed: "Adds creaminess, moisture, natural sweetness, and proteins to recipes.",
    whatToKnow: "Contains natural lactose sugar and milk proteins. A declared common food allergen.",
    sources: ["Codex Standard for Milk", "USDA"],
    aliases: [
      "whole milk",
      "skimmed milk",
      "milk solids",
      "condensed milk",
      "cow milk",
      "dairy",
    ],
    eNumbers: [],
  },

  carbonated_water: {
    displayName: "Carbonated Water",
    shortExplanation: "Effervescent water",
    category: "Beverage Base",
    whatItIs: "Water into which carbon dioxide gas has been dissolved under pressure.",
    whyItIsUsed: "Creates fizzy bubbles, refreshing mouthfeel, and serves as the vehicle for soft drinks.",
    whatToKnow: "Hydrating and non-caloric. The dissolved carbonic acid gives it a slightly lower pH than still water.",
    sources: ["FDA 21 CFR 165.110"],
    aliases: ["sparkling water", "soda water", "club soda"],
    eNumbers: [],
  },

  phosphoric_acid: {
    displayName: "Phosphoric Acid",
    shortExplanation: "Tangy acidity regulator",
    category: "Acidity Regulator",
    whatItIs: "A clear mineral acid used specifically in cola beverages.",
    whyItIsUsed: "Imparts a sharp, tangy bite that cuts through sweetness and inhibits bacterial growth.",
    whatToKnow: "Provides phosphorus, an essential mineral. Consumed safely within regulated beverage limits.",
    sources: ["EFSA Scientific Opinion on Phosphates", "US FDA 21 CFR 182.1073"],
    aliases: ["ins 338"],
    eNumbers: ["e338", "338", "ins 338"],
  },

  yeast: {
    displayName: "Yeast",
    shortExplanation: "Natural fermentation culture",
    category: "Leavening Agent",
    whatItIs: "Single-celled microscopic fungi (Saccharomyces cerevisiae) used in baking and brewing.",
    whyItIsUsed: "Ferments sugars into carbon dioxide and alcohol, causing bread dough to rise and developing flavor.",
    whatToKnow: "A natural living organism that is inactivated during baking. Rich in B vitamins.",
    sources: ["Codex Alimentarius", "FDA GRAS"],
    aliases: ["baker's yeast", "active dry yeast", "instant yeast"],
    eNumbers: [],
  },

  oats: {
    displayName: "Oats",
    shortExplanation: "Fiber-rich whole grain",
    category: "Cereal / Grain",
    whatItIs: "A nutrient-dense whole grain cereal (Avena sativa) commonly rolled or steel-cut.",
    whyItIsUsed: "Delivers hearty texture, natural binding, and slow-release complex carbohydrates.",
    whatToKnow: "Naturally high in beta-glucan soluble fiber, which has recognized benefits for cholesterol reduction.",
    sources: ["US FDA Soluble Fiber Health Claim", "EFSA Beta-Glucan Opinion"],
    aliases: ["rolled oats", "oat flakes", "whole grain oats"],
    eNumbers: [],
  },
};
