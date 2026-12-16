-- Keep listings with no current record visible, without assigning a rank or a zero.
CREATE UNIQUE INDEX listing_key ON listings(track_id);
CREATE UNIQUE INDEX daily_key ON observations(day,track_id);

CREATE VIEW rating_report AS
WITH ranks AS (
    SELECT *,
           DENSE_RANK() OVER (PARTITION BY day ORDER BY rating_count DESC) AS volume_rank,
           DENSE_RANK() OVER (PARTITION BY day ORDER BY stars DESC) AS star_rank
    FROM observations
), calendar AS (
    SELECT DISTINCT day FROM observations
)
SELECT c.day, l.platform, l.track_id, l.url, r.checked_utc,
       r.stars, r.rating_count, r.volume_rank, r.star_rank,
       r.rating_count - p.rating_count AS change_count,
       ROUND(r.stars - p.stars,2) AS change_stars
FROM listings AS l CROSS JOIN calendar AS c
LEFT JOIN ranks AS r ON r.track_id=l.track_id AND r.day=c.day
LEFT JOIN observations AS p ON p.track_id=l.track_id AND p.day=date(c.day,'-1 day');
