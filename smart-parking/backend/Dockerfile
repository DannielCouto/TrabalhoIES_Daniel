# Stage 1 — build
FROM maven:3.9-eclipse-temurin-17 AS builder
WORKDIR /build
COPY Spring-boot/pom.xml .
RUN mvn dependency:go-offline -q
COPY Spring-boot/src ./src
RUN mvn package -DskipTests -q

# Stage 2 — runtime (JRE only, no Maven, no JDK)
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
RUN addgroup -S parking && adduser -S parking -G parking
USER parking
COPY --from=builder /build/target/smart-parking-backend-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
