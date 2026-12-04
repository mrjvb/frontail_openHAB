FROM node:24-slim

WORKDIR /frontail
ADD . .
RUN npm ci --omit=dev

ENTRYPOINT ["/frontail/docker-entrypoint.sh"]
EXPOSE 9001
CMD ["--help"]
