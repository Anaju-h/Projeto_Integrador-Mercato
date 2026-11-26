package br.senai.fatesg.comercioagil;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class ComercioAgilApplication {
    public static void main(String[] args) {
        SpringApplication.run(ComercioAgilApplication.class, args);
    }
}
