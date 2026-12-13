FROM eclipse-temurin:25-jdk

WORKDIR /app

COPY QuizServer.java .

RUN javac --add-modules jdk.httpserver QuizServer.java

CMD ["sh", "-c", "java --add-modules jdk.httpserver -cp /app QuizServer"]
