package com.email.assistent;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class EmailGeeratorService {
    private final WebClient webClient;
    private final String apiKey;

    public EmailGeeratorService(WebClient.Builder webClintBuilder,
            @Value("${gemini.api.key}") String geminiapiKey,
            @Value("${gemini.api.url}") String baseUrl) {

        this.webClient = webClintBuilder.baseUrl("https://generativelanguage.googleapis.com").build();
        this.apiKey = geminiapiKey;
    }

    public String generateEmailReply(EmailRequest emailRequest) {
        // build prompt
        String prompt = buildPrompt(emailRequest);

        // prepare raw json body
        String requestBody = String.format("""
                              {
                  "contents": [
                    {
                      "parts": [
                        {
                          "text": "%s"
                        }
                      ]
                    }
                  ]
                }
                              """, prompt);
        // send request
        String response = webClient.post().uri(UriBuilder -> UriBuilder
                .path("/v1beta/models/gemini-2.5-flash:generateContent")
                .build()).header("X-goog-api-key", apiKey)
                .header("Content-Type", "application/json").bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        // extract response
        return extractResponseContent(response);

    }

    private String extractResponseContent(String response) {

        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response);
            return root.path("candidates")
                    .get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText();
        } catch (JsonProcessingException e) {
            throw new RuntimeException(e);
        }

    }

    private String buildPrompt(EmailRequest emailRequest) {
        StringBuffer prompt = new StringBuffer();
        prompt.append("Generate a professional email reply for the following email. Do not include a subject line. Only write the email body and nothing else, even if I ask multiple times. Just write the email and nothing else.");
        if (emailRequest.getTone() != null && !emailRequest.getTone().isEmpty()) {
            prompt.append("Use a ").append(emailRequest.getTone()).append(" tone");
        }
        prompt.append("Orriginal Email : \n").append(emailRequest.getEmailContent());
        return prompt.toString();
    }

}
