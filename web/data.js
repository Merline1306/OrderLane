const urls = {
  "dominos": "https://www.jubilantfoodworks.com/Uploads/Files/1264foodfile-Q2FY26_EarningsPresentation.pdf#page=15",
  "bk": "https://d1rgpf387mknul.cloudfront.net/1793276486pdfInvestorPresentationpdf#page=13",
  "pizzahut": "https://nsearchives.nseindia.com/corporate/DEVYANI_15052026131402_SEIntimation_Press_Release_15052026sd.pdf#page=2",
  "mcd": "https://nsearchives.nseindia.com/corporate/RadhaWestlife_11052026151625_WFL-_Intimation_od_Earning_Call_Transcript_07052026.pdf#page=6",
  "digi": "https://bwretailworld.com/companies/digihaat-crosses-3-lakh-orders-within-5-months",
  "eds": "https://www.eatsure.com/faq",
  "toing": "https://financialfilings.com/filings/swiggy-limited/interim-quarterly-report/2026/74462321/",
  "cafe": "https://www.business-standard.com/amp/companies/news/zepto-cafe-cuts-footprint-across-cities-scales-back-menu-after-expansion-126092101192_1.html",
  "bistros": "https://www.livemint.com/companies/company-results/blinkit-powers-eternals-q1-growth-as-taxes-investments-weigh-on-profit-quick-commerce-food-delivery-11784715400798.html",
  "swish": "https://www.biifund.com/portfolio-details.php?alias=Swish",
  "eatclub": "https://www.moneycontrol.com/news/business/scaling-biryani-like-scaling-burgers-inside-the-house-of-cloud-kitchen-brands-8215811.html/amp",
  "ownly": "https://www.financialexpress.com/business/news/rapido-ownly-expands-to-hyderabad-its-second-city/4347707/",
  "scmp": "https://www.swiggy.com/corporate/wp-content/uploads/2026/05/Covering-Letter_Letter-to-Shareholders_Signed.pdf#page=19",
  "market": "https://www.sebi.gov.in/sebi_data/attachdocs/oct-2026/1791197042793.pdf#page=196",
  "zom": "https://www.msei.in/SX-Content/Listing/Annual-Reports/2026/ETERNAL-2026.pdf#page=31",
  "magic": "https://www.business-standard.com/companies/news/magicpin-records-15-times-order-growth-on-ondc-network-in-15-months-124100800512_1.html",
  "q2": "https://www.eternal.com/investor-relations/impact/customer-centricity/",
  "swig": "https://www.swiggy.com/corporate/investor-relations/reports-and-publications/",
  "zq": "https://www.hdfcsec.com/hsl.docs/Eternal%20-%20Q2FY27%20-%20HSIE-202610220731011935571.pdf?t=271020261318291829#page=4",
  "swc": "https://www.swiggy.com/corporate/investor-relations/financial-results/"
};
// Annual totals and average monthly transacting accounts in millions, as printed in Exhibit 3.37.
const years = [2022,2023,2024,2025,2026];
const series = [
 {name:'Zomato',color:'#087b72',orders:[535.2,647,753,853,979],users:[14.7,17,18.4,20.6,24.3],basis:'Placed, including cancellations',latest:28},
 {name:'Swiggy',color:'#f5af2f',orders:[454.1,516.9,577.7,628.9,714.3],users:[9.9,11.6,12.7,14.7,17.5],basis:'Completed',latest:19.8}
];
// A public indicator per platform. Context observations are deliberately excluded from the national series.
const profiles = [
 ["Zomato","Marketplace","#e53046","z","97.90 Cr","Orders placed in India","FY 2025–26","Eternal includes cancelled orders in the Indian food delivery total. Blinkit retail orders are excluded.","Eternal annual report","zom"],
 ["Swiggy","Marketplace","#ff7014","S","71.43 Cr","Completed food orders","FY 2025–26","Swiggy counts completed food deliveries. The separate Instamart and dining segments are excluded.","Swiggy reports","swig"],
 ["magicpin","Marketplace","#df245d","m","1.5 lakh","Daily food and logistics orders","Oct 2024","The reported ONDC figure mixes food and logistics. Orders can originate in other buyer apps, so adding them could count a delivery twice.","Business Standard","magic"],
 ["DigiHaat","Marketplace","#057882","D","3 lakh+","Cumulative orders across categories","14 Apr 2025","The milestone covers groceries and other goods alongside meals. It does not isolate food orders for one financial year.","BW Retail World","digi"],
 ["EatSure","Multi-brand","#63319e","ES","35 cities","Service coverage listed in FAQ","Undated FAQ","The FAQ describes EatSure’s footprint. It gives no app-only annual order count and the city list may have changed.","EatSure FAQ","eds"],
 ["Domino’s India","Restaurant","#006eaa","D","1.56 Cr","Monthly active app users","Jul–Sep 2025","Jubilant reports activity in its app. A user may browse without placing an order or order several times. Orders through aggregators can overlap.","Jubilant FoodWorks","dominos"],
 ["Pizza Hut India","Restaurant","#d92632","PH","₹169.2 Cr","Devyani’s India brand revenue","Jan–Mar 2026","The operator reports revenue across sales channels for its own outlets. App-only orders and other franchisees are outside this measure.","Devyani International","pizzahut"],
 ["KFC India","Restaurant","#c3122c","KFC","₹585.5 Cr","Devyani’s India brand revenue","Jan–Mar 2026","This operator reports turnover for its KFC India business across channels. Dine-in and third-party purchases prevent a direct app comparison.","Devyani International","pizzahut"],
 ["Burger King India","Restaurant","#b23d1a","BK","43%","Delivery mix of India revenue","FY 2025–26","Restaurant Brands Asia reports a share of revenue across delivery channels. There is no separate count here for checkouts in the Burger King app.","Restaurant Brands Asia","bk"],
 ["McDelivery","Restaurant","#bd1b20","M","76%","Digital sales at Westlife","May 2026 update","Westlife combines McDelivery, the McDonald’s app and kiosks. This regional operator’s figure cannot represent nationwide app orders.","Westlife Foodworld","mcd"],
 ["Zepto Café","Quick food","#7826a6","Z","1 lakh","Daily orders at a reported peak","Feb 2025","This is an earlier peak, before a reported reduction in café locations. It cannot be multiplied by 365 to get a year’s orders.","Business Standard","cafe"],
 ["Blinkit Bistro","Quick food","#087035","B","1 lakh+","Daily orders at a milestone","Q1 FY27 update","Eternal reported crossing this daily threshold. Full-year Bistro orders cannot be inferred from this milestone or from Blinkit grocery totals.","Mint","bistros"],
 ["Swish","Quick food","#286f32","sw","10 lakh+","Monthly orders","2026 investment update","Bertelsmann reported monthly order volume above a million. A single monthly milestone does not give a fiscal-year total.","Bertelsmann India Investments","swish"],
 ["EatClub","Multi-brand","#24262a","EC","30,000","Approximate daily brand orders","Mar 2022","An older founder interview covers the business across brands. It does not isolate orders placed in EatClub’s app for FY26.","Moneycontrol","eatclub"],
 ["Toing","Marketplace","#9c2d78","T","50+ cities","App availability","Jul–Sep 2026","Swiggy reports expansion of its budget app. Without a separate full-year volume and a breakdown of Swiggy totals, adding Toing could double count orders.","Swiggy shareholder letter","toing"],
 ["Ownly by Rapido","Marketplace","#785300","O","60,000+","Reported daily orders in Bengaluru","Sep 2026","The Financial Express cited sources for one city, just as Hyderabad launched. This figure cannot stand in for a national annual total.","Financial Express","ownly"]
].map(([name,group,brand,mark,value,measure,when,detail,source,key],id)=>({id,name,group,brand,mark,value,measure,when,detail,source,url:urls[key]}));

