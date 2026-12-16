-- Internal amounts are paise. Duplicate platform quotes cannot be treated as extra wins.
CREATE UNIQUE INDEX quote_key ON raw(comparison_id, platform);

CREATE VIEW audit AS
WITH bills AS (
  SELECT *, food + delivery + fees + tax - discount AS recomputed,
         MIN(checkout) OVER (PARTITION BY comparison_id) AS lowest,
         DENSE_RANK() OVER (PARTITION BY comparison_id ORDER BY checkout) AS price_rank
  FROM raw
)
SELECT *, checkout - recomputed AS residual, checkout - lowest AS premium,
       checkout <> recomputed AS needs_review
FROM bills;

-- Hold the study, date basis and platform set constant before pairing.
CREATE VIEW pairs AS
WITH eligible AS (
  SELECT comparison_id
  FROM audit
  WHERE source = 'JM Financial Exhibit 9' AND date_basis = 'Report date'
    AND date = '2023-05-18'
  GROUP BY comparison_id
  HAVING COUNT(*) = 2 AND SUM(platform='Swiggy')=1 AND SUM(platform='Zomato')=1
)
SELECT s.comparison_id, s.city, s.outlet, s.checkout AS swiggy, z.checkout AS zomato,
       MIN(s.checkout, z.checkout) AS best,
       s.checkout - z.checkout AS gap,
       s.food - z.food AS delta_food, s.delivery - z.delivery AS delta_delivery,
       s.fees - z.fees AS delta_fees, s.tax - z.tax AS delta_tax,
       z.discount - s.discount AS discount_effect,
       s.residual - z.residual AS delta_residual,
       s.checkout + s.discount AS swiggy_addback,
       z.checkout + z.discount AS zomato_addback
FROM eligible AS e
JOIN audit AS s ON s.comparison_id=e.comparison_id AND s.platform='Swiggy'
JOIN audit AS z ON z.comparison_id=e.comparison_id AND z.platform='Zomato';

-- A single default is chosen for the whole scope. Never sum city-level savings
-- to measure the advantage over using one app across the entire sample.
CREATE VIEW scorecard AS
WITH scoped AS (
  SELECT 'All cities' AS scope, * FROM pairs
  UNION ALL SELECT city AS scope, * FROM pairs
), grouped AS (
  SELECT scope, COUNT(*) AS comparisons,
         SUM(gap < 0) AS swiggy_wins, SUM(gap > 0) AS zomato_wins,
         SUM(gap = 0) AS ties, SUM(swiggy) AS swiggy_total, SUM(zomato) AS zomato_total,
         SUM(best) AS basket_total,
         SUM(gap) AS gap, SUM(delta_food) AS food, SUM(delta_delivery) AS delivery,
         SUM(delta_fees) AS fees, SUM(delta_tax) AS tax, SUM(discount_effect) AS discounts,
         SUM(delta_residual) AS residual,
         SUM((gap < 0 AND swiggy_addback > zomato_addback)
          OR (gap > 0 AND swiggy_addback < zomato_addback)) AS reversals
  FROM scoped GROUP BY scope
), defaults AS (
  SELECT *, MIN(swiggy_total,zomato_total) AS single_total FROM grouped
)
SELECT *, single_total - basket_total AS saving,
       ROUND(100.0*(single_total-basket_total)/NULLIF(single_total,0),2) AS saving_pct
FROM defaults;

-- Backtest three strategies on the same 25 baskets. The city strategy looks
-- at the sampled prices to pick the less expensive platform within each city.
CREATE VIEW strategies AS
WITH totals AS (
  SELECT MAX(CASE WHEN scope='All cities' THEN single_total END) AS one_app,
         SUM(CASE WHEN scope<>'All cities' THEN single_total END) AS city_app,
         MAX(CASE WHEN scope='All cities' THEN basket_total END) AS by_basket
  FROM scorecard
), spend AS (
  SELECT 1 AS position, 'One app overall' AS strategy, one_app AS total FROM totals
  UNION ALL SELECT 2, 'One app per city', city_app FROM totals
  UNION ALL SELECT 3, 'Cheapest per basket', by_basket FROM totals
)
SELECT strategy,total,one_app-total AS saving,
       ROUND(100.0*(one_app-total)/NULLIF(one_app,0),2) AS saving_pct,
       LAG(total) OVER (ORDER BY position) - total AS incremental_saving
FROM spend CROSS JOIN totals ORDER BY position;
