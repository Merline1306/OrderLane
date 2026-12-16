# Methods and data dictionary

## Input tables

| Input | Row grain | Scope |
| --- | --- | --- |
| OrderLane_Published_Prices.csv | One app per comparison ID | 57 bills, 27 groups, 4 apps, 5 cities |
| platform_coverage.csv | One platform | 16 apps, measure descriptions and source URLs |
| annual_orders.csv | One platform and fiscal end year | 10 rows, two platforms over five years |
| listings.csv | One India iOS listing | 16 lookup IDs and source links |
| ratings/*.csv | One available listing per IST day | Two initial dates with 15 observations each |

The two supplemental CSVs are structured extracts of the public figures recorded in OrderLane. Their source URLs and reporting periods travel with each row. The default build analyses these snapshots offline. The optional ratings refresh contacts Apple only.

## Pricing fields

All input columns ending in `_inr` are decimal rupees. The database stores integer paise to avoid binary currency rounding. Exported money fields use two-decimal INR strings and the `_inr` suffix. Percentages use 0–100 units.

| Database field | Definition |
| --- | --- |
| comparison_id, platform | Unique key for an app’s reported bill in one comparison |
| date, date_basis | Report date for 2023, actual checkout date for 2026 |
| city, outlet, basket | Common attributes checked within an ID. Undisclosed items remain undisclosed |
| distance_km, conditions | Optional distance and original offer conditions. Distances can differ by app |
| food, delivery, fees, tax, discount | Subtotal, delivery, packing and other fees, taxes, positive discount amount |
| checkout | Published final price, used for ranking |
| recomputed | Food + delivery + fees + tax − discount |
| residual, needs_review | Reported minus recomputed, with every nonzero difference flagged |
| lowest, premium, price_rank | Minimum checkout, difference above it and dense rank within an ID. Ties share rank |
| source, source_url | Attribution and source link from the input file |

The supplied calculated, residual and above-lowest fields act as independent consistency checks after SQL recomputation. A discrepancy between the reported and calculated bill is retained. An inconsistency between a derived check column and the calculation stops the build. Two Delhi distance values are missing. The pipeline leaves them null.

## Views and decisions

1. **audit** contains all 57 rows. Five have residuals between ₹0.01 and ₹0.90 in absolute value. Possible rounding cannot be distinguished from an undisclosed charge.
2. **pairs** restricts the benchmark to the 18 May 2023 report, exactly one Swiggy and one Zomato quote per comparison. The original group ID defines a pair. The report does not permit independent item-level matching. A positive gap means Zomato was cheaper.
3. **scorecard** calculates city and complete-sample results independently. The single-app baseline is the smaller of the two total costs in that scope. Basket cost is the sum of the lower checkout price in each pair. Savings equal baseline minus basket cost. Saving rate divides savings by the baseline.
4. **strategies** compares one default across the sample, one default per city and one choice per basket. The city default uses the sum of city minima. The ₹198 sum of city savings measures the extra advantage of basket selection over the city rule. It cannot replace the ₹731 figure for one default across the sample.
5. **growth** uses `LAG` within each platform and order definition. Annual growth is 100 × (orders this fiscal year / orders last fiscal year − 1). A missing prior year yields null. `orders_m` and `avg_monthly_users_m` are in millions. Fiscal years end on 31 March.
6. **coverage** starts with 16 apps and left joins the growth records. `years_available` counts observations. `fy26_m` stays null for apps without a suitable annual figure. A missing value must never be counted as zero sales.

## Queries for reviewing the results

Open `outputs/orderlane.sqlite` in a SQLite client and run these statements individually.

```sql
SELECT strategy, total / 100.0 AS spend_inr, saving / 100.0 AS savings_inr,
       saving_pct FROM strategies;

SELECT comparison_id, outlet, city, gap / 100.0 AS actual_gap_inr,
       (swiggy_addback - zomato_addback) / 100.0 AS addback_gap_inr
FROM pairs
WHERE gap * (swiggy_addback - zomato_addback) < 0;

SELECT platform, fiscal_end, basis, orders_m, yoy_pct
FROM growth WHERE fiscal_end = 2026;

SELECT platform, reported_measure, period
FROM coverage WHERE years_available = 0 ORDER BY platform;
```

## Validation plan for future data

Collect authorised quotes at matched addresses, outlets, item variants, quantities, subscription terms and times. Record both available and unavailable quotes. Select a default app per city on an earlier sample. Evaluate it on later matched baskets and report the median and total savings, coverage, membership costs and the cost of checking another app. A separate national volume study would need order-level data or harmonised disclosures, consistent handling of cancellations and deduplication across channels.

## Daily App Store ratings

The public India software lookup at `https://itunes.apple.com/lookup` uses the 16 track IDs in `data/listings.csv` with `country=in` and `entity=software`. The bundled observations are the public values from OrderLane’s saved snapshots. The local collector needs no Site credentials. Timestamps are stored in UTC, and filenames use the Indian calendar date.

| Field | Definition |
| --- | --- |
| track_id | Apple software listing ID, joined to a single platform |
| rating_count | Positive cumulative count from the India storefront |
| stars | Published mean rating, rounded to two decimals in the snapshot |
| star_rank, volume_rank | Dense ranks within a snapshot. Missing observations are excluded before ranking |
| change_count, change_stars | Difference from the previous calendar day, null when either observation is absent |

The ratings SQL generates a date-by-listing grid, ranks observed listings and left joins these values onto the grid. Availability, counts and stars remain distinct. Identical snapshots can reflect Apple’s reporting cadence. Changes in cumulative counts do not reveal how many orders occurred. Some apps also serve other categories, and a single iOS storefront cannot represent all customers.
