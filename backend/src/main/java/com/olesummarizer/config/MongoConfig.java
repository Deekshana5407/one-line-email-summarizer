package com.olesummarizer.config;

import com.olesummarizer.util.TokenCrypto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class MongoConfig {
    @Bean
    public TokenCrypto tokenCrypto(@Value("${app.crypto.token-key}") String key) {
        return new TokenCrypto(key);
    }
}
