-- A platform with no annual disclosure keeps a NULL measure and stays visible.
CREATE UNIQUE INDEX app_key ON platforms(platform);
CREATE UNIQUE INDEX year_key ON annual(platform, fiscal_end);
CREATE VIEW growth AS
WITH previous AS (
  SELECT *, LAG(orders_m) OVER w AS prior_m, LAG(fiscal_end) OVER w AS prior_end
  FROM annual
  WINDOW w AS (PARTITION BY platform, basis ORDER BY fiscal_end)
)
SELECT platform, fiscal_end, basis, orders_m, avg_monthly_users_m,
       CASE WHEN prior_end=fiscal_end-1 THEN
         ROUND(100.0*(orders_m-prior_m)/NULLIF(prior_m,0),2) END AS yoy_pct,
       source_url
FROM previous;

CREATE VIEW coverage AS
SELECT p.*, COUNT(g.fiscal_end) AS years_available,
       MAX(CASE WHEN g.fiscal_end=2026 THEN g.orders_m END) AS fy26_m
FROM platforms AS p LEFT JOIN growth AS g USING (platform)
GROUP BY p.platform, p.category, p.measure_type, p.reported_measure, p.period, p.source, p.source_url;

