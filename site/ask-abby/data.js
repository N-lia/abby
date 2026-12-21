/* ABBY sample catalogue. Products, prices, stock and fees are samples for this concept.
   Photos are the product photos from Caleb's own ABBY concept file. */
window.CATS = { kitchen: "Kitchen", laundry: "Laundry", air: "Air and cooling", living: "Living room and care" };

/* fit: "contain" = product shot on white, shown whole on the milk well; "cover" = room photo, fills the frame */
window.PRODUCTS = [
 { id: "fridge-340", n: "Bottom-freezer fridge, 340 litres", c: "kitchen", img: "img/fridge.jpg", fit: "contain", p: 745000, w: 799000, watts: 130, cap: "340 L", warr: 2, inst: 0, big: 1, stock: 6,
   spec: "Frost-free, inverter compressor, holds cold for about 8 hours in an outage",
   box: ["Fridge", "2 egg trays", "Ice tray", "Manual"], gift: ["couple", "parents"], keys: ["fridge", "refrigerator", "freezer", "340"] },
 { id: "washer-8", n: "Front-load washing machine, 8 kg", c: "laundry", img: "img/washer.jpg", fit: "contain", p: 612000, w: 0, watts: 500, cap: "8 kg", warr: 3, inst: 8000, big: 1, stock: 8,
   spec: "1,200 rpm spin, 15 programmes and a quick 30-minute wash",
   box: ["Washer", "Inlet hose", "Drain hose", "Manual"], gift: ["couple", "parents"], keys: ["washer", "washing machine", "laundry", "8kg", "8 kg"] },
 { id: "dryer-8", n: "Heat-pump tumble dryer, 8 kg", c: "laundry", img: "img/dryer.jpg", fit: "contain", p: 698000, w: 0, watts: 800, cap: "8 kg", warr: 2, inst: 8000, big: 1, stock: 3,
   spec: "Dries a full load in the rainy season without a line outside",
   box: ["Dryer", "Condenser tray", "Manual"], gift: ["couple"], keys: ["dryer", "tumble"] },
 { id: "iron-steam", n: "Steam iron, 2,400 W", c: "laundry", img: "img/iron.jpg", fit: "contain", p: 29500, w: 0, watts: 2400, cap: "300 ml tank", warr: 1, inst: 0, big: 0, stock: 40,
   spec: "Ceramic soleplate and a strong burst for starched native wear",
   box: ["Iron", "Measuring cup"], gift: ["student", "dad", "friend"], keys: ["iron", "pressing iron", "steam iron"] },
 { id: "ac-15", n: "Inverter split air conditioner, 1.5 HP", c: "air", img: "img/ac.jpg", fit: "contain", p: 598000, w: 650000, watts: 780, cap: "1.5 HP", warr: 3, inst: 25000, big: 1, stock: 11, area: 20,
   spec: "Cools a room up to about 20 m² and slows down once the room is cool",
   box: ["Indoor unit", "Outdoor unit", "Remote", "Wall bracket"], gift: ["parents", "couple"], keys: ["ac", "air conditioner", "air con", "1.5hp", "1.5 hp", "split"] },
 { id: "fan-tower", n: "Tower fan with remote", c: "air", img: "img/fan.jpg", fit: "contain", p: 68500, w: 0, watts: 45, cap: "105 cm", warr: 1, inst: 0, big: 0, stock: 25,
   spec: "Three speeds, a timer and a slim base that fits beside a bed",
   box: ["Fan", "Base", "Remote"], gift: ["mum", "student", "friend", "colleague"], keys: ["fan", "tower fan", "standing fan"] },
 { id: "heater-ceramic", n: "Ceramic fan heater", c: "air", img: "img/heater.jpg", fit: "contain", p: 54000, w: 0, watts: 1500, cap: "1,500 W", warr: 1, inst: 0, big: 0, stock: 14,
   spec: "Warms a bedroom on cold harmattan mornings and tips off if knocked over",
   box: ["Heater", "Manual"], gift: ["mum", "dad", "parents"], keys: ["heater", "harmattan", "warm"] },
 { id: "tv-55", n: "55-inch 4K smart TV", c: "living", img: "img/tv.jpg", fit: "cover", p: 585000, w: 640000, watts: 110, cap: "55 in", warr: 2, inst: 12000, big: 1, stock: 9,
   spec: "4K picture, built-in apps, voice remote and three HDMI ports",
   box: ["TV", "Stand", "Voice remote", "Wall bracket"], gift: ["dad", "parents", "couple"], keys: ["tv", "television", "55", "4k", "smart tv"] },
 { id: "lamp-table", n: "Table lamp with fabric shade", c: "living", img: "img/lamp.jpg", fit: "cover", p: 38000, w: 0, watts: 9, cap: "62 cm tall", warr: 1, inst: 0, big: 0, stock: 30,
   spec: "Brass-tone stand and a warm 9 W LED bulb, easy on an inverter",
   box: ["Lamp", "Shade", "LED bulb"], gift: ["mum", "wife", "friend", "colleague", "couple"], keys: ["lamp", "light", "bedside"] },
 { id: "vacuum-robot", n: "Robot vacuum cleaner", c: "living", img: "img/vacuum.jpg", fit: "contain", p: 265000, w: 289000, watts: 30, cap: "90 min battery", warr: 1, inst: 0, big: 0, stock: 7,
   spec: "Sweeps tiles and rugs on a schedule and docks itself to charge",
   box: ["Vacuum", "Charging dock", "Side brushes", "Remote"], gift: ["wife", "husband", "couple", "parents"], keys: ["vacuum", "robot", "cleaner", "sweep"] },
 { id: "microwave-25", n: "Microwave with grill, 25 litres", c: "kitchen", img: "img/microwave.jpg", fit: "contain", p: 112000, w: 0, watts: 900, cap: "25 L", warr: 1, inst: 0, big: 0, stock: 19,
   spec: "Reheats a plate of jollof in two minutes and defrosts chicken evenly",
   box: ["Microwave", "Turntable", "Grill rack"], gift: ["student", "couple", "mum"], keys: ["microwave", "25l", "grill"] },
 { id: "oven-65", n: "Built-in electric oven, 65 litres", c: "kitchen", img: "img/oven.jpg", fit: "contain", p: 465000, w: 0, watts: 2400, cap: "65 L", warr: 2, inst: 15000, big: 1, stock: 4,
   spec: "Fan oven for cakes, chicken and small-chops orders",
   box: ["Oven", "2 trays", "Wire rack", "Manual"], gift: ["wife", "mum"], keys: ["oven", "bake", "baking", "cake"] },
 { id: "airfryer-55", n: "Digital air fryer, 5.5 litres", c: "kitchen", img: "img/airfryer.jpg", fit: "cover", p: 89000, w: 98000, watts: 1500, cap: "5.5 L", warr: 1, inst: 0, big: 0, stock: 22,
   spec: "Dodo, chicken and chips with a spoon of oil, eight presets",
   box: ["Air fryer", "Basket", "Recipe card"], gift: ["mum", "wife", "friend", "colleague", "couple"], keys: ["air fryer", "airfryer", "fryer", "dodo"] },
 { id: "blender-2", n: "High-speed blender, 2 litres", c: "kitchen", img: "img/blender.jpg", fit: "contain", p: 74500, w: 0, watts: 1200, cap: "2 L", warr: 2, inst: 0, big: 0, stock: 28,
   spec: "Grinds pepper, egusi and beans for moin moin, crushes ice",
   box: ["Base", "Jug", "Tamper"], gift: ["mum", "wife", "couple", "friend"], keys: ["blender", "grinder", "pepper", "smoothie"] },
 { id: "kettle-18", n: "Steel electric kettle, 1.8 litres", c: "kitchen", img: "img/kettle.jpg", fit: "contain", p: 21500, w: 0, watts: 1800, cap: "1.8 L", warr: 1, inst: 0, big: 0, stock: 50,
   spec: "Boils a full jug in about four minutes, switches off by itself",
   box: ["Kettle", "Base"], gift: ["student", "colleague", "friend", "dad"], keys: ["kettle", "tea", "boil"] },
 { id: "toaster-2", n: "Two-slice toaster in sage", c: "kitchen", img: "img/toaster.jpg", fit: "contain", p: 32000, w: 0, watts: 850, cap: "2 slices", warr: 1, inst: 0, big: 0, stock: 18,
   spec: "Six browning levels and a crumb tray that slides out",
   box: ["Toaster", "Crumb tray"], gift: ["friend", "colleague", "student", "couple"], keys: ["toaster", "bread", "toast"] },
 { id: "coffee-btc", n: "Bean-to-cup coffee machine", c: "kitchen", img: "img/coffee.jpg", fit: "contain", p: 980000, w: 0, watts: 1450, cap: "1.7 L tank", warr: 2, inst: 0, big: 0, stock: 2,
   spec: "Grinds beans fresh and makes cappuccino at a touch",
   box: ["Machine", "Milk jug", "Cleaning kit"], gift: ["dad", "husband", "boss", "couple"], keys: ["coffee", "espresso", "cappuccino"] }
];

window.AREAS = {
  "Minna, Tunga": { d: [0, 1], fee: 3000 }, "Minna, Bosso": { d: [0, 1], fee: 3000 }, "Minna, Chanchaga": { d: [0, 1], fee: 3000 },
  "Minna, Maitumbi": { d: [1, 1], fee: 3500 }, "Minna, Kpakungu": { d: [1, 1], fee: 3500 }, "Minna, Dutse Kura": { d: [1, 2], fee: 4000 },
  "Suleja": { d: [1, 2], fee: 9000 }, "Bida": { d: [2, 3], fee: 11000 }, "Abuja": { d: [2, 3], fee: 12000 }, "Kontagora": { d: [3, 4], fee: 15000 }
};
window.FREE_OVER = 250000; /* free delivery inside Minna on orders over this, sample */
