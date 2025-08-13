# backend/tiles/Dockerfile
FROM maptiler/tileserver-gl

WORKDIR /data
COPY map.mbtiles .

EXPOSE 8080
CMD ["tileserver-gl", "map.mbtiles"]
