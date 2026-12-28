# syntax=docker/dockerfile:1

FROM eclipse-temurin:25-jdk AS builder
WORKDIR /app

# Cache Maven wrapper and dependencies first
COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN chmod +x mvnw && ./mvnw -B dependency:go-offline

# Build the Spring Boot fat JAR
COPY src src
RUN ./mvnw -B package -DskipTests \
    && JAR=$(find target -maxdepth 1 -type f -name 'backend-*.jar' ! -name '*.original' | head -n 1) \
    && test -n "$JAR" \
    && cp "$JAR" /app/app.jar

FROM eclipse-temurin:25-jre-alpine AS runtime
WORKDIR /app

RUN addgroup -S app && adduser -S app -G app \
    && mkdir -p /app/data/uploads \
    && chown -R app:app /app

COPY --from=builder --chown=app:app /app/app.jar /app/app.jar

USER app
EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=5 \
    CMD wget -qO- http://localhost:8080/actuator/health || exit 1

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/app.jar"]
