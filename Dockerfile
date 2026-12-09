FROM eclipse-temurin:21-jdk

WORKDIR /app

# Copia o frontend e o backend do repositório para dentro do container
COPY frontend ./frontend
COPY backend ./backend

WORKDIR /app/backend

# Baixa os dois .jar necessários e compila o projeto
RUN mkdir -p lib out \
    && curl -fsSL -o lib/postgresql.jar https://repo1.maven.org/maven2/org/postgresql/postgresql/42.7.15/postgresql-42.7.15.jar \
    && curl -fsSL -o lib/gson.jar https://repo1.maven.org/maven2/com/google/code/gson/gson/2.15.0/gson-2.15.0.jar \
    && curl -fsSL -o lib/HikariCP.jar https://repo1.maven.org/maven2/com/zaxxer/HikariCP/7.1.0/HikariCP-7.1.0.jar \
    && curl -fsSL -o lib/slf4j-api.jar https://repo1.maven.org/maven2/org/slf4j/slf4j-api/2.0.17/slf4j-api-2.0.17.jar \
    && curl -fsSL -o lib/slf4j-simple.jar https://repo1.maven.org/maven2/org/slf4j/slf4j-simple/2.0.17/slf4j-simple-2.0.17.jar \
    && javac -d out -cp "lib/*" src/db/*.java src/dao/*.java src/api/*.java

# Inicia a API Java (que também entrega o frontend/)
CMD ["java", "-cp", "out:lib/*", "api.Servidor"]