package br.senai.fatesg.comercioagil.comum.cripto;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Base64;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * LGPD / FO-307: cifra dados pessoais (ex.: CPF) com AES-256-GCM antes de gravar no banco.
 * Formato gravado: base64(iv[12] + texto cifrado + tag).
 */
@Converter
@Component
public class CriptoConverter implements AttributeConverter<String, String> {

    private static final int IV_BYTES = 12;
    private static final int TAG_BITS = 128;
    private static final SecureRandom RANDOM = new SecureRandom();
    private static SecretKeySpec chave;

    @Value("${app.cripto.chave}")
    void configurarChave(String base64) {
        chave = new SecretKeySpec(Base64.getDecoder().decode(base64), "AES");
    }

    @Override
    public String convertToDatabaseColumn(String valor) {
        if (valor == null || valor.isBlank()) return null;
        try {
            byte[] iv = new byte[IV_BYTES];
            RANDOM.nextBytes(iv);
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE, chave, new GCMParameterSpec(TAG_BITS, iv));
            byte[] cifrado = c.doFinal(valor.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(
                ByteBuffer.allocate(iv.length + cifrado.length).put(iv).put(cifrado).array());
        } catch (Exception e) {
            throw new IllegalStateException("Falha ao cifrar dado pessoal", e);
        }
    }

    @Override
    public String convertToEntityAttribute(String banco) {
        if (banco == null) return null;
        try {
            ByteBuffer buf = ByteBuffer.wrap(Base64.getDecoder().decode(banco));
            byte[] iv = new byte[IV_BYTES];
            buf.get(iv);
            byte[] cifrado = new byte[buf.remaining()];
            buf.get(cifrado);
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, chave, new GCMParameterSpec(TAG_BITS, iv));
            return new String(c.doFinal(cifrado), StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new IllegalStateException("Falha ao decifrar dado pessoal", e);
        }
    }
}
