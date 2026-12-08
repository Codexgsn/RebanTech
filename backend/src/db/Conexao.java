package db;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class Conexao {

    public static Connection conectar() throws SQLException {
        String url = pegarUrlDoBanco();
        return DriverManager.getConnection(url);
    }

    private static String pegarUrlDoBanco() {
        // 1. Tenta pegar da variável de ambiente do sistema (se existir)
        String urlEnv = System.getenv("DB_URL");
        if (urlEnv != null && !urlEnv.isBlank()) {
            return urlEnv.trim();
        }

        // 2. Se não tiver, procura o arquivo .env na pasta atual ou em backend/.env
        Path caminho = Files.exists(Path.of(".env"))
                ? Path.of(".env")
                : Path.of("backend", ".env");

        if (!Files.exists(caminho)) {
            throw new RuntimeException("Arquivo .env não encontrado!");
        }

        try {
            for (String linha : Files.readAllLines(caminho)) {
                linha = linha.trim();

                // Ignora linhas vazias e comentários (#)
                if (linha.isEmpty() || linha.startsWith("#")) {
                    continue;
                }

                if (linha.startsWith("DB_URL=")) {
                    String valor = linha.substring("DB_URL=".length()).trim();

                    // Remove aspas caso tenham sido colocadas no .env
                    if (valor.startsWith("\"") && valor.endsWith("\"") && valor.length() >= 2) {
                        valor = valor.substring(1, valor.length() - 1);
                    }
                    return valor;
                }
            }
        } catch (IOException e) {
            throw new RuntimeException("Erro ao ler o arquivo .env: " + e.getMessage(), e);
        }

        throw new RuntimeException("DB_URL não encontrada dentro do arquivo .env!");
    }
}