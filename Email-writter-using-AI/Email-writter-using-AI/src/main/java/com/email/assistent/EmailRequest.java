package com.email.assistent;

import lombok.Data;

// @Getter
// @Setter
// @NoArgsConstructor
// @AllArgsConstructor
@Data
public class EmailRequest {
    private String emailContent;
    private String tone;

}
