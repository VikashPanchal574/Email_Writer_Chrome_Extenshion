package com.email.assistent;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins= "*")
@RequestMapping("/api/email")
public class EmailGeneratorConntroller {

    private final EmailGeeratorService emailGeeratorService;

    public EmailGeneratorConntroller(com.email.assistent.EmailGeeratorService emailGeeratorService) {
        this.emailGeeratorService = emailGeeratorService;
    }

    @PostMapping("/generate")
    public ResponseEntity<String> generateEmail(@RequestBody EmailRequest emailRequest){
        String responnse = emailGeeratorService.generateEmailReply(emailRequest);
        return ResponseEntity.ok(responnse);
    }
   


}
