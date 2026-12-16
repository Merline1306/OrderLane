# OrderLane | Food delivery market and pricing analysis

**Merline Princy J** · Python · pandas · SQL · SQLite · Data quality · Business intelligence

## OrderLane in three points

- **Overview and Market** — Built an interactive dashboard for 16 food delivery apps in India using Python, pandas and SQL (SQLite). Compared Zomato and Swiggy’s published FY22–FY26 orders, year-over-year growth, average monthly users and two-app order split.
- **Battle, Reviews, Cities and Prices** — Compared app ratings, analysed sentiment in 150 featured reviews, mapped city rankings and audited 57 checkout bills. Choosing the cheaper app for each of 25 survey baskets would have saved ₹731 (6.22%) versus always using Zomato.
- **Forecast, Monitor and Connect order feed** — Tested linear forecasts against a simple baseline, tracked India App Store ratings and built an optional CSV connection to rank apps by completed orders, items sold or sales across matching cities and dates.

[Read the eight-tab guide](#dashboard-guide) · [Connect order data](#connect-order-feed) · [Use the results](#how-to-use-the-results)

## Run the original dashboard

1. Extract the ZIP and open the folder containing **start.py** in VS Code.
2. Select **Terminal → New Terminal** and run the command below with Python 3 installed.

```powershell
python start.py
```

On Windows you can also use `py start.py`. The dashboard opens in your browser. If the browser stays closed, open the local link printed in the terminal. Keep the terminal open while using the dashboard. Press **Ctrl+C** to stop it. No additional Python packages are needed to launch it.

**Offline option** — Double-click `index.html` in the project root to view the saved data. The files inside `web/` are source templates.

![OrderLane Overview with app rankings, the courier scene and the eight tabs](docs/preview.png)

## Explore OrderLane

- **Overview** opens on **Order reports** with Zomato selected for FY 2025–26. Only Zomato and Swiggy have annual order series here, and their definitions differ. Use **App ratings** for the India App Store view or the sidebar to switch apps. The moon button switches to dark mode.
- **Market**, **Battle**, **Reviews** and **Cities** show the available comparisons and their sources.
- **Prices** includes published comparisons. You can also import your own matching quotes in the browser.
- **Forecast** and **Monitor** show series coverage and the status of local ratings checks.
- The separate [pricing analysis](outputs/price_analysis.html) includes the bill audit, city comparisons and discount sensitivity checks.

## Pricing study

Would a shopper spend less by comparing apps every time? And do public order figures identify a national sales leader?

**Key finding** — Swiggy had the lower bill on 13 of 25 survey baskets. Zomato was ₹14 cheaper when the same 25 baskets were added up. Choosing the lower price on every basket would have saved **₹731 (6.22%)** relative to always using Zomato. This is a historical scenario with perfect price information.

[One-page pricing brief](docs/OrderLane_Case_Study.pdf) · [SQL for prices](sql/analysis.sql) · [SQL for market coverage](sql/market.sql) · [Data dictionary](docs/method.md)

## Results

| Strategy for the 25 survey baskets | Cost | Saving vs Zomato | Saving rate |
| --- | ---: | ---: | ---: |
| Zomato every time | ₹11,745 | ₹0 | 0.00% |
| One lower-cost app in each city | ₹11,212 | ₹533 | 4.54% |
| Lower price for every basket | ₹11,014 | ₹731 | 6.22% |

The city rule captured 72.9% of the potential saving. Checking both apps every time contributed another ₹198 across 25 baskets, or ₹7.92 per basket on average. These strategies use the same prices for both selection and evaluation. A city default should be tested on later quotes before recommending it.

### Why the totals were so close

Swiggy’s food, delivery, other fees and tax were higher in aggregate by ₹100, ₹23, ₹16 and ₹60 respectively. Its additional ₹185 of explicit discounts offset most of the ₹199 difference. The median absolute gap per basket was ₹49. Adding back listed discounts changed the cheaper app in only one pair. Fee waivers and built-in offers remain in the comparison.

### What the 16-app inventory supports

The public-report snapshot contains two annual food-order series spanning FY2022–FY2026. For FY2026, reported orders placed on Zomato grew 14.77% year over year. Completed Swiggy orders grew 13.58%. The definitions differ. Monthly users, city coverage, revenue, daily peaks and cumulative orders stay outside these measures. A national sales rank or market share would require comparable definitions, periods, coverage and a way to avoid double-counting.

## Optional Python and SQL rebuild

These steps rebuild the SQLite database, CSV files, separate pricing report and the same eight-tab `index.html` dashboard.

Use Python 3.11 or 3.12 with the built-in SQLite driver. The tested environment used Python 3.12 and pandas 2.2.3. From the extracted project folder on Windows PowerShell, run the following commands.

```powershell
py -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe run.py
.venv\Scripts\python.exe -m unittest discover -s tests -v
```

On macOS or Linux, use `python3 -m venv .venv` and replace `.venv\Scripts\python.exe` with `.venv/bin/python`. The checked-in HTML, database and CSV outputs can be explored without rebuilding. The PDF and screenshot are presentation snapshots.

### Follow the data

- `data/` holds the original published-price CSV and two structured extracts of public disclosures from the existing OrderLane project.
- `run.py` validates the grain and money fields, loads SQLite, cross-checks derived figures, and generates CSV tables and the additional report from `web/price_analysis.html`.
- `dashboard.py` bundles `web/report.html`, local artwork, fonts, styles, scripts and saved measurements into `index.html`. `start.py` serves the same interface locally.
- `sql/` contains the pricing audit, survey matching, cost decomposition, strategy comparison, fiscal growth and coverage views.
- `outputs/` contains a SQLite database, an audit of every bill, exceptions, matched pairs, city results, strategy costs, annual growth and coverage CSVs, plus one app-day table for ratings.
- `tests/` checks numerical results, invalid inputs, ties, scope, rankings, missing observations and exported data.

## Refresh public ratings

The portfolio includes the India iOS snapshots for **15 and 16 December 2026**. Each has 15 observations for the 16 tracked listings. Zepto Café was unavailable on both days. The reported counts and displayed two-decimal averages were unchanged between the two snapshots. This short history cannot support a growth forecast.

Running `python start.py` checks the public India App Store listings on open and every 15 minutes while the dashboard is visible. Updates are local to this folder and independent of the hosted site. Opening `index.html` directly uses the last saved snapshot. Ratings and rating counts measure App Store activity. They do not measure sales.

Run `run.py` in the analysis environment to include updated readings in the SQLite and CSV outputs. Use `run.py --refresh-ratings` in that environment for a one-time lookup and rebuild.

The refresh replaces that day’s local file after validation. Missing apps stay unranked. Empty or failed lookups preserve the last saved file. The price survey, checkout cases and fiscal disclosures remain historical. Use `run.py` with no flag for a fully offline build.

[Ratings SQL](sql/ratings.sql) · [Public listing links](data/listings.csv) · [Daily results](outputs/ratings.csv)

## Sources and limitations

The checkout dataset contains [JM Financial, Exhibit 9](https://jmflresearch.com/JMnew/JMCRM/analystreports/pdf/JMFL_Zomato_Company_Update_17May2023.pdf#page=6) (25 restaurant comparisons in a May 2023 report) and [MarkSoc DTU](https://marksoc.com/research/toing/) (two 2026 checkout cases). Item details, time and membership were undisclosed for the survey. The two later cases have different promotions. Their prices are kept separate.

Annual figures follow [Exhibit 3.37 in a SEBI-hosted filing](https://www.sebi.gov.in/sebi_data/attachdocs/oct-2026/1791197042793.pdf#page=196). The [coverage inventory](data/platform_coverage.csv) carries individual source links. These inputs are historical extracts. The pipeline does not retrieve live customer transactions. Data quality tests verify consistency within the supplied files. No original publisher endorses this analysis.

## Dashboard guide

OrderLane asks three different questions. Which app reported more orders? Which app earned stronger customer feedback? Which app offered the lower checkout price? Choosing the right measure matters because these questions can have different answers.

**Zomato and Swiggy are the only two apps with five years of published order figures in this project. Neither supplies live transactions to the dashboard by default.** The automatically refreshed data comes from the India App Store. A restaurant or partner can supply its own order data through [Connect order feed](#connect-order-feed).

### What the dashboard covers

| Category | Apps in the sidebar |
| --- | --- |
| Marketplace | Zomato, Swiggy, magicpin, DigiHaat, Toing, Ownly by Rapido |
| Multi-brand | EatSure, EatClub |
| Restaurant | Domino’s India, Pizza Hut India, KFC India, Burger King India, McDelivery |
| Quick food | Zepto Café, Blinkit Bistro, Swish |

| Data | How it updates | What it can tell you |
| --- | --- | --- |
| Published order reports | Five financial years from FY22 through FY26 | How order volumes and average monthly user counts changed for each company |
| India iOS ratings | `python start.py` checks all 16 listings on opening and every 15 minutes while the tab is visible. The standalone HTML uses saved readings. | How many ratings each available listing has received and its average star score |
| Reviews, city rankings and prices | Historical samples with separate sources and dates. Reviews and prices also accept user CSVs. | Which issues appeared in the sample, which cities ranked highly for a service and how specific checkout bills differed |
| Optional order feed | A single CSV import, a watched local file or a periodically checked HTTPS CSV | Which checkout platform led within the records supplied by an authorised user |

**Reading the sidebar.** Choose **Reported orders**, **Number of ratings** or **Average rating**. The ranking changes with the measure. A dash means that a comparable observation is missing. Treating it as zero would incorrectly penalise that app. Use **Sources & method** to check the period and definition before comparing figures.

### 1. Overview

Start with **Order reports → Zomato → FY 2025–26**. The four cards around the rider summarise the selected app and financial year. Select **Swiggy** to see the same measures for the other series.

| Card | How to read it | Zomato FY26 | Swiggy FY26 |
| --- | --- | ---: | ---: |
| Total orders | Food orders reported for the financial year | 97.90 Cr | 71.43 Cr |
| Yearly growth | Change in orders from the previous year divided by the previous year's orders | +14.8% | +13.6% |
| Daily average | Annual orders divided by calendar days in the financial year | 26.82 L | 19.57 L |
| Monthly users | Average number of users who transacted in a month during the year | 2.43 Cr | 1.75 Cr |

**Units.** FY26 means April 2025 through March 2026. One crore (Cr) equals 10 million and one lakh (L) equals 100,000. The daily average spreads the year’s total across its days. It cannot tell you how many deliveries happened today.

#### How to read the three Overview charts

| Chart | What the marks represent | What to look for |
| --- | --- | --- |
| **Order trend** | Each point is one financial year's reported orders in crore. Teal represents Zomato and gold represents Swiggy. | From FY22 to FY26, Zomato rose from 53.52 to 97.90 Cr and Swiggy from 45.41 to 71.43 Cr. Compare the dots to see which year had the larger increase. |
| **Monthly users** | Each bar is the selected app’s average monthly transacting users for a whole financial year. The darker bar marks the selected year. | Zomato rose from 1.47 Cr in FY22 to 2.43 Cr in FY26. An account that places five orders in one month still counts as one transacting user that month. |
| **Order split** | Each doughnut segment equals one app’s reported orders divided by the two reported totals combined. The centre shows the selected app. | In FY26, 97.90 ÷ (97.90 + 71.43) gives **57.8% for Zomato**. Swiggy accounts for **42.2%**. This denominator includes just two series with different counting rules. It cannot establish Indian market share. |

Hover over a point or bar to see its value. Select a year on the line or bar chart to update the cards and split. Select a doughnut segment to change apps. Use the expand icon on a chart for a detailed breakdown. The expanded user table also shows July–September 2026 separately from the full financial years.

These three charts appear together on **Overview → Order reports** for Zomato and Swiggy. For the other 14 apps, the dashboard shows the available public figure, its period, iOS feedback and source context. For example, a city count describes the reach of a service and cannot be converted into annual orders.

Switch to **App ratings** to see average stars, total ratings, overall rank and rank within the app’s category. The category bars compare star scores out of five. The profile card explains the available public figure, and the reported-order bars give context for the two companies with annual data. An app can have a high score from a small group of reviewers.

### 2. Market

Use the **Year** selector to compare the two annual totals and growth rates. The line chart tracks order volume. The horizontal bars show the difference between the companies’ totals each year, with the selected year highlighted. The table lists growth rates and average monthly users in millions.

In FY25 the gap was 85.30 − 62.89 = **22.41 Cr**. In FY26 it was 97.90 − 71.43 = **26.47 Cr**. The gap widened by **4.06 Cr**. Zomato includes cancelled orders in its placed-order count. Swiggy counts completed orders. Compare each company's growth over time and retain those definitions when reporting the gap.

### 3. Battle

Choose a **Platform** and a **Challenger**. Use **Swap** to reverse them. The table compares star scores, rating counts, both ranks, source dates and FY26 orders where available.

The radar chart shows stars, rating volume, volume rank and star rank. Farther from the centre means a higher score on that axis. Volume uses a logarithmic scale so that large listings do not overwhelm smaller ones. First place sits closest to the outer edge on the rank axes. The two ranks come from the same two underlying measures, so adding the four axes would count information twice.

### 4. Reviews

The public sample contains 150 featured India App Store reviews collected on 15 December 2026, ten per available listing. Choose an app to see its sample. The cards show the selected sample size, percentage of reviews with positive language and mean stars. Zepto Café has no featured reviews in this sample.

| View | How to interpret it |
| --- | --- |
| Text sentiment | The coloured strip and bars divide the review text into positive, neutral and negative language using an English word list and simple negation rules. |
| Star distribution | The bars count how many reviewers assigned each score from 5 to 1. Compare this with the text because the two signals can disagree. |
| Topics in negative reviews | Keyword counts flag delays, support, refunds, missing items, food quality, fees and app issues. One review can mention several topics. |
| Sentiment by review month | The table groups reviews by the month they were written. Months without sampled reviews are omitted. |

For example, nine of the ten featured Zomato reviews gave five stars, while the text rules classified five of the ten as negative. Read the source reviews before drawing conclusions. Sarcasm, mixed languages and sampling can distort the result.

To analyse your own authorised reviews, choose **Import reviews** and use the CSV header `date,platform,stars,review`. Enter each date as `YYYY-MM-DD` and each star score as an integer from 1 to 5. **Use public sample** restores the included reviews.

### 5. Cities

The **Dataset** menu offers six service rankings from Swiggy’s 2025 roundup. Choose Bolt deliveries, high-protein orders, 99Store orders, group orders, DeskEats orders or incognito orders. Select a map marker or city name to read its position.

Each public view lists three cities. Marker size represents rank because the source did not report the city volumes. For example, Bengaluru, Hyderabad and Mumbai rank first, second and third for Bolt deliveries. The map cannot tell you how many more deliveries Bengaluru handled.

After connecting an order file, switch to **My order feed** and select one app, date and measure. Marker size now represents the value in your file. Cities without map coordinates still appear in the ranked list.

### 6. Prices

**2026 checkout tests** and **2023 restaurant survey** contain 57 published bills across 27 comparisons. The seven bills from two 2026 checkouts have different offers and membership benefits. The 2023 survey contains 25 restaurant pairs in five cities. Keep the two studies separate.

| Control or chart | What to do |
| --- | --- |
| Basket or restaurant selector | Select a basket in the checkout tests, or filter the survey by city and restaurant. |
| Horizontal price bars | Read the shortest bar as the lowest reported bill. The amount next to another app shows how much more it cost. The saving percentage compares the lowest bill with the highest bill for that basket. |
| Bill breakdown | Add food, delivery, other fees and tax, then subtract the discount. Compare the result with the reported checkout. The audit flags five differences and preserves the original reported amounts for ranking. |
| Survey results | Compare the number of lowest bills, mean bill and combined total. In Chennai, Swiggy was cheaper in all five comparisons, by ₹359 in total. This is a historical sample. |

To compare your own quotes, download **Blank template** and collect prices on at least two apps. Match the IST minute, city, outlet, item, variant and quantity. Keep the delivery address and membership benefits consistent yourself. Enter the subtotal, fees, tax and discount in rupees, using zero for unused charges. Choose **Import prices → Analyse price quotes**. **My prices** shows the lowest checkout, spread, matching apps and component totals. Unmatched baskets are excluded.

**Price CSV** downloads the published study. The blank template is for your quotes. Neither file belongs in **Connect order feed**, which expects completed orders.

### 7. Forecast

Choose **Annual reported orders** to project each company's next financial year from five observations. The solid line connects published totals. The dashed segment is a one-period linear projection. The 95% prediction interval describes the model's uncertainty under its assumptions.

| App | FY27 estimate | 95% prediction interval | Trend error | Last-value error |
| --- | ---: | ---: | ---: | ---: |
| Zomato | 108.15 Cr | 104.87–111.43 Cr | 1.348 Cr | 11.300 Cr |
| Swiggy | 76.81 Cr | 72.52–81.10 Cr | 1.727 Cr | 6.830 Cr |

The two horizontal bars compare **mean absolute error**. For each past test, the model used earlier years to predict the next known year. The baseline simply repeated the previous year's total. A shorter bar means the method was closer on average. The trend had lower error for both companies. Two tests per company give little evidence about future accuracy. Keep FY27 estimates separate from reported results.

Choose **Daily star rating** to forecast the next day's score for one app. The progress bar counts consecutive observations. The model needs at least 14 days ending today or yesterday in India, uses up to 30 days and limits scores to 1–5. The included two-day history is too short. A missing day breaks the sequence.

### 8. Monitor

Use **Refresh** in the running Python dashboard to check the public listings. The status cards show the latest lookup time, coverage out of 16, observations saved today and the number of days available. The history keeps the latest successful daily snapshot for each India date. A failed check preserves the previous data.

| View | What to check |
| --- | --- |
| Source availability | Inspect each app’s stars, rating count, source and matched rank. The supplied 15 and 16 December 2026 snapshots each cover 15 listings. Zepto Café lacked a current observation and stays unranked by default. |
| Daily rank movement | Switch between rating count and star score. The comparison uses only apps seen on both today and yesterday. A positive change means the app moved up. A dash means the comparison is unavailable. |
| Peer insights | With at least six observed listings including the selected app, K-means forms three groups using star scores and log-transformed rating counts. It standardises both measures first. The selected app’s peers share similar feedback patterns. |
| App history and refresh log | The line plots up to seven recent readings of the selected measure. The table lists dates, stars and counts. The log shows the source, time in IST and coverage for saved checks. |

The **Include last known ratings** option in the ratings sidebar can display older scores alongside recent ones. Check dates before comparing. Archived values do not fill gaps in the forecast history.

## Connect order feed

The button at the bottom left opens **Connect order data**. A restaurant, chain or authorised analyst can use it to answer a question such as *Which checkout app generated the most completed orders for our Chennai outlets over the dates we all reported?* The public tabs work without a feed. If you have no authorised export, leave this disconnected.

### Prepare a file

Select **Download CSV template**. Enter one total for each combination of India date, checkout app and city. Combine outlets first if they share that combination. Count an order once under the app where the customer placed the order. Exclude cancellations, customer names, addresses, transaction IDs and payment details.

```csv
date,platform,city,orders,items,sales_inr
```

| Column | Required | Meaning |
| --- | --- | --- |
| `date` | Yes | Calendar date in IST using `YYYY-MM-DD`, no later than today |
| `platform` | Yes | Checkout app name from the 16-app list |
| `city` | Yes | One city per row, with consistent spelling and no national totals |
| `orders` | Yes | Whole number of completed orders, zero or greater |
| `items` | Optional | Whole number of units sold. A checkout with three dishes counts as one order and three items. |
| `sales_inr` | Optional | Sales in rupees, up to two decimal places, without a currency symbol. Apply the same tax, fee and discount rules to every app. |

Use a CSV under 5 MB with no more than 50,000 data rows. Supply each optional measure for every row or leave that entire column empty. Item counts must cover at least one item per order. A recorded zero-order day cannot have positive items or sales. Omit unknown observations instead of inventing zeros.

### Choose a connection

| Option | What the user supplies | Update behaviour |
| --- | --- | --- |
| **Open CSV** | Select an authorised file from the device. | Reads it once. Open a new export when the figures change. |
| **Watch local CSV** | Where supported, grant permission to read a file that your reporting system updates. | Checks the selected file every 15 seconds while connected. If the option is absent, use **Open CSV**. |
| **Live CSV endpoint** | Enter an authorised direct HTTPS URL and select **Connect**. The source must permit cross-origin browser reads (CORS). Use no credentials, tokens, query strings, fragments or redirects. | Checks every 60 seconds. Each successful read replaces the previous snapshot, so the source should return the complete period you want to compare. |

The dashboard only sees changes supplied by the source. Checking an unchanged file every minute cannot produce new orders. Use the local file option for private exports that require a login.

### Read and export the comparison

1. In **Your order comparison**, choose **Orders**, **Items sold** or **Sales (₹)**. The last two appear when the file contains those measures. Filter by city and date.
2. Leave **Compare only dates and cities shared by all apps** checked for a fair comparison. If both apps reported Chennai on Monday but only one reported Tuesday, the matched view uses Monday alone. Unchecking the box includes additional records and may favour the app with more coverage.
3. Read the leader or tie, total, number of days and coverage warning. Bar lengths compare each app with the leader. Percentages use the entire filtered total. If no city and date overlap, check city spellings and reporting periods before comparing.
4. Choose **Export selection** to save the filtered ranking as CSV. Use **Cities → My order feed** for the city breakdown. **Change source** loads another file. **Refresh now** requests a fresh snapshot when watching a source.
5. Choose **Disconnect & clear** to stop checks and remove the imported records. Reloading the tab also clears the feed. If an automatic read fails, the last valid snapshot remains visible with a warning. Check **Last read** before using the result.

Feed comparisons remain separate from the public order reports. Imported records stay in the browser tab during analysis. Downloaded copies remain on your device, and the full Excel export can include local order rows and price quotes. Review exported data before sharing it.

## How to use the results

| Decision | Use these views | What the evidence supports |
| --- | --- | --- |
| Explain platform growth | Overview and Market | Compare published volumes, growth and monthly reach with each company's order definition visible. |
| Investigate a customer experience issue | Battle, Reviews and Monitor | Identify an unusual rating change, check how much feedback supports it and read the relevant complaints. |
| Choose a checkout app | Prices | Compare the final bill for the same basket and conditions, including fees, tax and discounts. |
| Plan restaurant operations | Connect order feed and Cities | Find the leading checkout channel for the same cities and dates, then compare order volume with sales and items sold. |
| Assess a planning estimate | Forecast and Monitor | Check the input history, error against the simple baseline and uncertainty before using an estimate. |

For a presentation, use **Export** for the PDF briefing, Excel workbook or individual CSVs. Use **Sources & method** to explain the period, units and coverage behind a result.

**The key conclusion** is that Zomato reported the larger FY26 order total of the two published series. A restaurant can identify its own leading platform from matched completed orders. Establishing a national sales leader across all 16 apps would require consistent transaction coverage for the same period and a way to remove duplicate orders.
