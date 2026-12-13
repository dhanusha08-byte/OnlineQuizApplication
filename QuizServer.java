import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;

public class QuizServer {

    static String[] questions = {
        "Which language is used for Android development?",
        "What is the extension of a Java file?",
        "Which keyword creates a class in Java?",
        "Which method is the starting point of Java?",
        "Which symbol ends a Java statement?",
        "Which data type stores whole numbers?",
        "Which keyword creates an object?",
        "Which company developed Java?",
        "Which loop executes at least once?",
        "Which keyword is used to inherit a class?"
    };

    static String[][] options = {
        {"Java", "HTML", "CSS", "PHP"},
        {".html", ".java", ".css", ".js"},
        {"class", "create", "new", "object"},
        {"start()", "main()", "run()", "begin()"},
        {".", ":", ";", ","},
        {"String", "int", "boolean", "char"},
        {"class", "new", "static", "void"},
        {"Microsoft", "Google", "Sun Microsystems", "Apple"},
        {"for", "while", "do-while", "foreach"},
        {"this", "super", "extends", "implements"}
    };

    static int[] answers = {
        0, 1, 0, 1, 2, 1, 1, 2, 2, 2
    };

    // GitHub Pages website address
    static final String ALLOWED_ORIGIN =
        "https://dhanusha08-byte.github.io";

    public static void main(String[] args) throws IOException {

        // Use Render's assigned port, or 8080 locally
        int port = Integer.parseInt(
            System.getenv().getOrDefault("PORT", "8080")
        );

        HttpServer server = HttpServer.create(
            new InetSocketAddress("0.0.0.0", port), 0
        );

        // Send questions to frontend
        server.createContext("/api/questions", exchange -> {

            addCorsHeaders(exchange);

            if (exchange.getRequestMethod().equals("OPTIONS")) {
                exchange.sendResponseHeaders(204, -1);
                exchange.close();
                return;
            }

            if (!exchange.getRequestMethod().equals("GET")) {
                send(exchange, 405,
                    "{\"error\":\"GET required\"}",
                    "application/json");
                return;
            }

            StringBuilder json =
                new StringBuilder("{\"questions\":[");

            for (int i = 0; i < questions.length; i++) {

                if (i > 0) {
                    json.append(",");
                }

                json.append("{\"question\":\"")
                    .append(jsonEscape(questions[i]))
                    .append("\",\"options\":[");

                for (int j = 0; j < options[i].length; j++) {

                    if (j > 0) {
                        json.append(",");
                    }

                    json.append("\"")
                        .append(jsonEscape(options[i][j]))
                        .append("\"");
                }

                json.append("]}");
            }

            json.append("]}");

            send(exchange, 200, json.toString(),
                "application/json");
        });

        // Receive answers and calculate score
        server.createContext("/api/submit", exchange -> {

            addCorsHeaders(exchange);

            if (exchange.getRequestMethod().equals("OPTIONS")) {
                exchange.sendResponseHeaders(204, -1);
                exchange.close();
                return;
            }

            if (!exchange.getRequestMethod().equals("POST")) {
                send(exchange, 405,
                    "{\"error\":\"POST required\"}",
                    "application/json");
                return;
            }

            String body = new String(
                exchange.getRequestBody().readAllBytes(),
                StandardCharsets.UTF_8
            );

            String name = "";
            String answerText = "";

            for (String part : body.split("&")) {

                String[] pair = part.split("=", 2);

                if (pair.length == 2) {

                    String key = URLDecoder.decode(
                        pair[0], StandardCharsets.UTF_8
                    );

                    String value = URLDecoder.decode(
                        pair[1], StandardCharsets.UTF_8
                    );

                    if (key.equals("name")) {
                        name = value;
                    }

                    if (key.equals("answers")) {
                        answerText = value;
                    }
                }
            }

            String[] selected = answerText.split(",", -1);

            int score = 0;

            for (int i = 0;
                 i < answers.length && i < selected.length;
                 i++) {

                try {

                    if (Integer.parseInt(selected[i]) == answers[i]) {
                        score++;
                    }

                } catch (NumberFormatException e) {
                    // Unanswered question
                }
            }

            // Prepare correct answers for answer review
            StringBuilder correctAnswers =
                new StringBuilder("[");

            for (int i = 0; i < answers.length; i++) {

                if (i > 0) {
                    correctAnswers.append(",");
                }

                correctAnswers.append("\"")
                    .append(jsonEscape(options[i][answers[i]]))
                    .append("\"");
            }

            correctAnswers.append("]");

            // Prepare final result
            String result =
                "{\"name\":\"" + jsonEscape(name) +
                "\",\"score\":" + score +
                ",\"total\":" + questions.length +
                ",\"correctAnswers\":" + correctAnswers +
                "}";

            send(exchange, 200, result, "application/json");
        });

        // Simple health check for the hosted service
        server.createContext("/", exchange -> {
            send(exchange, 200,
                "Java Quiz API is running!",
                "text/plain");
        });

        server.start();

        System.out.println("Quiz Server Started!");
        System.out.println("Listening on port: " + port);
    }

    // Allow the GitHub Pages frontend to access this API
    static void addCorsHeaders(HttpExchange exchange) {

        exchange.getResponseHeaders().set(
            "Access-Control-Allow-Origin",
            ALLOWED_ORIGIN
        );

        exchange.getResponseHeaders().set(
            "Access-Control-Allow-Methods",
            "GET, POST, OPTIONS"
        );

        exchange.getResponseHeaders().set(
            "Access-Control-Allow-Headers",
            "Content-Type"
        );
    }

    // Escape special characters for valid JSON
    static String jsonEscape(String value) {

        StringBuilder result = new StringBuilder();

        for (int i = 0; i < value.length(); i++) {

            char c = value.charAt(i);

            switch (c) {

                case '"':
                    result.append("\\\"");
                    break;

                case '\\':
                    result.append("\\\\");
                    break;

                case '\n':
                    result.append("\\n");
                    break;

                case '\r':
                    result.append("\\r");
                    break;

                case '\t':
                    result.append("\\t");
                    break;

                default:
                    if (c < 0x20) {
                        result.append(
                            String.format("\\u%04x", (int) c)
                        );
                    } else {
                        result.append(c);
                    }
            }
        }

        return result.toString();
    }

    // Send HTTP response
    static void send(
        HttpExchange exchange,
        int status,
        String response,
        String contentType
    ) throws IOException {

        byte[] data = response.getBytes(
            StandardCharsets.UTF_8
        );

        exchange.getResponseHeaders().set(
            "Content-Type",
            contentType + "; charset=UTF-8"
        );

        exchange.sendResponseHeaders(status, data.length);

        exchange.getResponseBody().write(data);
        exchange.close();
    }
}
