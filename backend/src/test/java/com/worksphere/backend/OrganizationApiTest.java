package com.worksphere.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties = {
        "spring.datasource.url=jdbc:h2:mem:worksphere_test;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop"
    }
)
class OrganizationApiTest {

    @LocalServerPort
    private int port;

    @Test
    void shouldCreateAndListOrganizations() throws Exception {

        String url = "http://localhost:" + port + "/api/organizations";

        HttpClient client = HttpClient.newHttpClient();

        HttpRequest create = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(
                        "{\"name\":\"Integration Co\"}"))
                .build();

        HttpResponse<String> created = client.send(
                create, HttpResponse.BodyHandlers.ofString());

        assertEquals(201, created.statusCode());
        assertTrue(created.body().contains("Integration Co"));

        HttpRequest get = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .GET()
                .build();

        HttpResponse<String> listed = client.send(
                get, HttpResponse.BodyHandlers.ofString());

        assertEquals(200, listed.statusCode());
        assertTrue(listed.body().contains("Integration Co"));
    }
}